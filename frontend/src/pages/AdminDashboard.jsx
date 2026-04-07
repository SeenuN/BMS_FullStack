import { useEffect, useState } from "react";
import { getUsers } from "../services/userService";
import { getAllAccounts } from "../services/accountService";
import { getTransactions } from "../services/transactionService";

function AdminDashboard() {
  const [stats, setStats] = useState({
    customers: 0,
    accounts: 0,
    balance: 0,
    transactions: 0
  });
  
  const [recentTxns, setRecentTxns] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [typeDistribution, setTypeDistribution] = useState({ dep: 33, wit: 33, trans: 34 });
  const [trendData, setTrendData] = useState([10, 20, 15, 30, 20, 40, 25]);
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
           getTransactions({ page: 0, size: 50 }, "ADMIN").catch(() => ({}))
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
          else if (type.includes('WITHDRAWAL')) wit++;
          else trans++;
        });
        const total = Math.max(1, dep + wit + trans);
        setTypeDistribution({
          dep: Math.round((dep/total)*100),
          wit: Math.round((wit/total)*100),
          trans: Math.round((trans/total)*100)
        });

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
        const maxTrend = Math.max(...trend, 1);
        setTrendData(trend.map(v => Math.max(10, Math.round((v / maxTrend) * 100))));
        
      } catch (err) {
        console.error("Dashboard KPI Error:", err);
      }
    };
    fetchKPIs();
  }, []);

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
          {/* Placeholder for chart */}
          <div className="h-48 w-full border-b-2 border-l-2 border-gray-200 dark:border-gray-600 flex items-end relative overflow-hidden">
            <div className="absolute bottom-0 left-0 w-full h-full opacity-10 dark:opacity-20 bg-gradient-to-t from-teal-500 dark:from-[#19a572] to-transparent"></div>
            {trendData.map((val, idx) => (
              <div key={idx} style={{ height: `${val}%` }} className="w-1/6 bg-teal-500 hover:bg-teal-400 dark:bg-[#19a572] dark:hover:bg-emerald-400 mx-1 rounded-t-sm transition-all duration-300"></div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
        </div>

        {/* Transaction Types */}
        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <h2 className="text-sm text-gray-600 dark:text-gray-300 mb-4 font-medium">Transaction Types Distribution</h2>
          <div className="flex items-center justify-center h-40">
            <div className="w-32 h-32 rounded-full shadow-inner"
                 style={{
                   background: `conic-gradient(
                     #19a572 0% ${typeDistribution.dep}%, 
                     #ef4444 ${typeDistribution.dep}% ${typeDistribution.dep + typeDistribution.wit}%, 
                     #3b82f6 ${typeDistribution.dep + typeDistribution.wit}% 100%
                   )`
                 }}>
            </div>
          </div>
          <div className="flex justify-center gap-4 mt-2 text-xs font-medium text-gray-600 dark:text-gray-300">
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#19a572]"></span> Deposits ({typeDistribution.dep}%)</div>
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Withdrawals ({typeDistribution.wit}%)</div>
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Transfers ({typeDistribution.trans}%)</div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <h2 className="text-sm text-gray-600 dark:text-gray-300 mb-4 font-medium">Quick Links</h2>
          <ul className="space-y-4 text-sm">
            <li className="flex items-center gap-2 cursor-pointer hover:text-teal-600 dark:hover:text-white text-gray-600 dark:text-gray-400 transition-colors">
              <span className="text-teal-500 dark:text-[#19a572]">➕</span> Add Customer
            </li>
            <li className="flex items-center gap-2 cursor-pointer hover:text-teal-600 dark:hover:text-white text-gray-600 dark:text-gray-400 transition-colors">
              <span className="text-blue-500">✅</span> Approve Loan
            </li>
            <li className="flex items-center gap-2 cursor-pointer hover:text-teal-600 dark:hover:text-white text-gray-600 dark:text-gray-400 transition-colors">
              <span className="text-gray-400 dark:text-gray-300">📄</span> Generate Report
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
      
      
      {/* Dynamic pie inline styles are computed directly in component above */}
    </div>
  );
}

export default AdminDashboard;