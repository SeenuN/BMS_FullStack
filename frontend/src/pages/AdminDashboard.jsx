import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { getUsers } from "../services/userService";
import { getAllAccounts } from "../services/accountService";
import { getTransactions } from "../services/transactionService";

function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    customers: 0,
    accounts: 0,
    balance: 0,
    transactions: 0
  });
  
  const [recentTxns, setRecentTxns] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [typeDistribution, setTypeDistribution] = useState([
    { name: 'Deposits', value: 33 },
    { name: 'Withdrawals', value: 33 },
    { name: 'Transfers', value: 34 }
  ]);
  const [trendData, setTrendData] = useState([]);
  const [fraudAlerts, setFraudAlerts] = useState([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [recentTxnsPage, setRecentTxnsPage] = useState(1);
  const recentTxnsSize = 5;
  const recentTxnsTotalPages = Math.ceil(recentTxns.length / recentTxnsSize) || 1;
  const currentRecentTxns = recentTxns.slice((recentTxnsPage - 1) * recentTxnsSize, recentTxnsPage * recentTxnsSize);

  const getRecentTxnsPaginationGroup = () => {
    let p = [];
    if (recentTxnsTotalPages <= 5) {
      for (let i = 1; i <= recentTxnsTotalPages; i++) {
        p.push(i);
      }
    } else {
      if (recentTxnsPage <= 3) {
        p = [1, 2, 3, 4, '...', recentTxnsTotalPages];
      } else if (recentTxnsPage >= recentTxnsTotalPages - 2) {
        p = [1, '...', recentTxnsTotalPages - 3, recentTxnsTotalPages - 2, recentTxnsTotalPages - 1, recentTxnsTotalPages];
      } else {
        p = [1, '...', recentTxnsPage - 1, recentTxnsPage, recentTxnsPage + 1, '...', recentTxnsTotalPages];
      }
    }
    return p;
  };

  useEffect(() => {
    const fetchKPIs = async () => {
      try {
        const [usersData, accountsData, txnsData] = await Promise.all([
           getUsers().catch(() => []),
           getAllAccounts().catch(() => []),
           getTransactions({ page: 0, size: 1000 }, "ADMIN").catch(() => ({}))
        ]);

        const uArr = Array.isArray(usersData) ? usersData : (usersData?.content || []);
        const aArr = Array.isArray(accountsData) ? accountsData : (accountsData?.content || []);
        const tArr = Array.isArray(txnsData) ? txnsData : (txnsData?.content || []);
        
        const totalBal = aArr.reduce((sum, a) => sum + (a.balance || 0), 0);
        const tCount = txnsData?.totalElements || tArr.length;

        setStats({
          customers: usersData?.totalElements || uArr.length,
          accounts: accountsData?.totalElements || aArr.length,
          balance: totalBal,
          transactions: txnsData?.totalElements || tArr.length
        });

        setRecentTxns(tArr);
        setRecentUsers(uArr.slice(-3).reverse());  

        let dep = 0, wit = 0, trans = 0;
        tArr.forEach(tx => {
          const type = (tx.transactionType || "").toUpperCase();
          if (type.includes('DEPOSIT')) dep++;
          else if (type.includes('WITHDRAW')) wit++;
          else trans++;
        });
        
        setTypeDistribution([
          { name: 'Deposits', value: dep },
          { name: 'Withdrawals', value: wit },
          { name: 'Transfers', value: trans }
        ]);

        const trend = Array(7).fill(0);
        const now = new Date();
        tArr.forEach(tx => {
           if (tx.createdAt) {
             const diffDays = Math.floor((now - new Date(tx.createdAt)) / (1000 * 60 * 60 * 24));
             if (diffDays >= 0 && diffDays < 7) {
               trend[6 - diffDays]++;
             }
           }
        });
        
        const days = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date(now);
          d.setDate(now.getDate() - i);
          days.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
        }
        
        const formattedTrend = trend.map((v, i) => ({
          name: days[i],
          transactions: v
        }));
        setTrendData(formattedTrend);
        
      } catch (err) {
        console.error("Dashboard KPI Error:", err);
      }
    };
    fetchKPIs();

    // Fetch fraud alerts
    const fetchAlerts = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("/api/fraud-alerts/pending", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFraudAlerts(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        console.error("Failed to load fraud alerts", e);
      } finally {
        setAlertsLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  const updateAlertStatus = async (id, status) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`/api/fraud-alerts/${id}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setFraudAlerts(prev => prev.filter(a => a.id !== id));
    } catch (e) {
      console.error("Failed to update alert", e);
    }
  };

  const alertBadgeStyle = (type) => {
    const map = {
      HIGH_AMOUNT:        { bg: "#fef2f2", color: "#b91c1c", darkBg: "rgba(239,68,68,0.15)",  darkColor: "#f87171" },
      RAPID_TRANSACTIONS: { bg: "#fff7ed", color: "#c2410c", darkBg: "rgba(249,115,22,0.15)", darkColor: "#fb923c" },
      ODD_HOUR:           { bg: "#eff6ff", color: "#1d4ed8", darkBg: "rgba(59,130,246,0.15)", darkColor: "#60a5fa" },
    };
    return map[type] || { bg: "#f3f4f6", color: "#374151", darkBg: "rgba(156,163,175,0.15)", darkColor: "#9ca3af" };
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Welcome back, Admin</p>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between transition-colors duration-200">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-teal-600 dark:text-[#19a572]">👥</span> Total Customers
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.customers}</h2>
        </div>

        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between transition-colors duration-200">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-teal-600 dark:text-[#19a572]">👛</span> Total Accounts
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.accounts}</h2>
        </div>

        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-teal-500 dark:border-[#19a572] flex flex-col justify-between transition-colors duration-200">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-teal-600 dark:text-[#19a572]">💵</span> Total Balance
          </div>
          <h2 className="text-2xl font-bold text-teal-600 dark:text-[#19a572]">₹ {stats.balance.toLocaleString('en-IN')}</h2>
        </div>

        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between transition-colors duration-200">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-teal-600 dark:text-[#19a572]">🔄</span> Total Transactions Today
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.transactions}</h2>
        </div>
      </div>

      {/* Middle Row (Charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        {/* Transaction Trend */}
        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-200 dark:border-gray-700 lg:col-span-2 transition-colors duration-200">
          <h2 className="text-sm text-gray-600 dark:text-gray-300 mb-4 font-medium">Transaction Trend (Last 7 Days)</h2>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="transactions" fill="#19a572" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transaction Types */}
        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <h2 className="text-sm text-gray-600 dark:text-gray-300 mb-4 font-medium">Transaction Types Distribution</h2>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {typeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#19a572', '#ef4444', '#3b82f6'][index % 3]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2 text-xs font-medium text-gray-600 dark:text-gray-300">
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#19a572]"></span> Deposits</div>
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Withdrawals</div>
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Transfers</div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <h2 className="text-sm text-gray-600 dark:text-gray-300 mb-4 font-medium">Quick Links</h2>
          <ul className="space-y-4 text-sm">
            <li onClick={() => navigate('/users')} className="flex items-center gap-2 cursor-pointer hover:text-teal-600 dark:hover:text-white text-gray-600 dark:text-gray-400 transition-colors">
              <span className="text-teal-500 dark:text-[#19a572]">➕</span> Manage Customers
            </li>
            <li onClick={() => navigate('/accounts')} className="flex items-center gap-2 cursor-pointer hover:text-teal-600 dark:hover:text-white text-gray-600 dark:text-gray-400 transition-colors">
              <span className="text-blue-500">👛</span> View Accounts
            </li>
            <li onClick={() => navigate('/audit-logs')} className="flex items-center gap-2 cursor-pointer hover:text-teal-600 dark:hover:text-white text-gray-600 dark:text-gray-400 transition-colors">
              <span className="text-gray-400 dark:text-gray-300">📄</span> View Audit Logs
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Recent Transactions Table */}
        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none rounded-xl border border-gray-200 dark:border-gray-700 lg:col-span-3 transition-colors duration-200 overflow-hidden">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#0f172a]/50">
                <th className="py-3 px-4 font-medium">Date</th>
                <th className="py-3 px-4 font-medium">Recent Transactions</th>
                <th className="py-3 px-4 text-center font-medium">Type</th>
                <th className="py-3 px-4 text-right font-medium">Amount</th>
                <th className="py-3 px-4 text-center font-medium">Status</th>
                <th className="py-3 px-4 text-center font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="text-gray-700 dark:text-gray-300">
              {currentRecentTxns.length > 0 ? currentRecentTxns.map((tx) => {
                const type = (tx.transactionType || "").toUpperCase();
                const isCredit = type.includes('CREDIT') || type.includes('DEPOSIT');
                return (
                  <tr key={tx.id} className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-[#1e293b] transition-colors">
                    <td className="py-3 px-4">{tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : "-"}</td>
                    <td className="py-3 px-4">TRX-{tx.id}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${
                        isCredit ? "bg-emerald-100 text-emerald-700 dark:bg-green-500/20 dark:text-green-500" : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-500"
                      }`}>
                        {tx.transactionType || "UNKNOWN"}
                      </span>
                    </td>
                    <td className={`py-3 px-4 text-right font-medium ${isCredit ? "text-emerald-600 dark:text-green-500" : "text-red-600 dark:text-red-500"}`}>
                      {isCredit ? '+' : ''}₹{Math.abs(tx.amount || 0)}
                    </td>
                    <td className="py-3 px-4 text-center"><span className="bg-emerald-100 text-emerald-700 dark:bg-green-500/20 dark:text-green-500 px-3 py-1 rounded-full text-xs font-medium">Completed</span></td>
                    <td className="py-3 px-4 text-center">
                      <button className="border border-gray-300 dark:border-gray-600 rounded px-3 py-1 text-xs hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">View</button>
                    </td>
                  </tr>
                );
              }) : (
                <tr><td colSpan="6" className="py-8 text-center text-gray-400">No recent transactions.</td></tr>
              )}
            </tbody>
          </table>
          
          <div className="flex justify-end items-center p-4 text-xs font-medium text-gray-500 dark:text-gray-400 gap-1 bg-gray-50 dark:bg-transparent border-t border-gray-100 dark:border-gray-700/50 transition-colors">
            <button 
              disabled={recentTxnsPage === 1}
              onClick={() => setRecentTxnsPage(p => Math.max(1, p - 1))}
              className="px-3 py-1.5 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 transition-colors border border-transparent"
            >
              Previous
            </button> 
            
            {getRecentTxnsPaginationGroup().map((p, index) => (
              p === '...' ? (
                <span key={`ellipsis-${index}`} className="px-2 py-1">...</span>
              ) : (
                <button 
                  key={p}
                  onClick={() => setRecentTxnsPage(p)}
                  className={`px-3 py-1.5 rounded transition-colors ${
                    recentTxnsPage === p 
                      ? "bg-teal-50 dark:bg-gray-800 text-teal-600 dark:text-white border border-teal-200 dark:border-gray-600" 
                      : "hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 border border-transparent"
                  }`}
                >
                  {p}
                </button>
              )
            ))}
            
            <button 
              disabled={recentTxnsPage === recentTxnsTotalPages}
              onClick={() => setRecentTxnsPage(p => Math.min(recentTxnsTotalPages, p + 1))}
              className="px-3 py-1.5 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 transition-colors border border-transparent"
            >
              Next
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <h2 className="text-sm text-gray-600 dark:text-gray-300 mb-4 font-medium">Recent Activity</h2>
          <div className="space-y-4">
            {recentUsers.length > 0 ? recentUsers.map(user => (
              <div key={user.id} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 shrink-0 flex items-center justify-center text-xs font-bold uppercase">
                  {user.name ? user.name.substring(0, 2) : "U"}
                </div>
                <div>
                  <p className="text-sm text-gray-800 dark:text-gray-200">New User Registered: <span className="font-medium">{user.name}</span></p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">{user.createdAt ? new Date(user.createdAt).toLocaleString() : "Recently"}</p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-gray-400">No recent activity.</p>
            )}
          </div>
        </div>
      </div>

      {/* ── Fraud Alerts Panel ─────────────────────────────────────────── */}
      <div className="mt-6 bg-white dark:bg-[#182235] shadow-sm dark:shadow-none rounded-xl border border-gray-200 dark:border-gray-700 transition-colors duration-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <span className="text-red-500 text-lg">🚨</span>
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Fraud Alerts</h2>
            {fraudAlerts.length > 0 && (
              <span className="ml-1 bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 text-xs font-bold px-2 py-0.5 rounded-full">
                {fraudAlerts.length} Pending
              </span>
            )}
          </div>
        </div>

        {alertsLoading ? (
          <div className="py-10 text-center text-sm text-gray-400">Loading alerts…</div>
        ) : fraudAlerts.length === 0 ? (
          <div className="py-10 text-center">
            <div className="text-3xl mb-2">✅</div>
            <p className="text-sm text-gray-400 dark:text-gray-500">No pending fraud alerts. All clear!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {fraudAlerts.map(alert => {
              const badge = alertBadgeStyle(alert.alertType);
              return (
                <div key={alert.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-gray-50 dark:hover:bg-[#1e293b] transition-colors">
                  <div className="flex items-start gap-3">
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-bold tracking-wide shrink-0 mt-0.5"
                      style={{ background: badge.darkBg, color: badge.darkColor }}
                    >
                      {alert.alertType?.replace(/_/g, " ")}
                    </span>
                    <div>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{alert.description}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                        Account #{alert.accountId} &nbsp;·&nbsp;
                        {alert.transactionAmount ? `₹${Number(alert.transactionAmount).toLocaleString("en-IN")}` : ""}
                        &nbsp;·&nbsp;
                        {alert.createdAt ? new Date(alert.createdAt).toLocaleString() : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => updateAlertStatus(alert.id, "REVIEWED")}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-teal-400 text-teal-600 dark:text-[#19a572] hover:bg-teal-50 dark:hover:bg-teal-500/10 transition-colors"
                    >
                      ✔ Reviewed
                    </button>
                    <button
                      onClick={() => updateAlertStatus(alert.id, "DISMISSED")}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      ✕ Dismiss
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;