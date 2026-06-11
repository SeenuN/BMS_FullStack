import { useEffect, useState } from "react";
import { getAllAccounts } from "../services/accountService";
import { getTransactions, getSpendingInsights } from "../services/transactionService";
import API from "../services/api";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

function UserDashboard() {
  const [accounts, setAccounts] = useState([]);
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loans, setLoans] = useState([]);
  const [stats, setStats] = useState({ deposits: 0, withdrawals: 0 });
  const [spendingInsights, setSpendingInsights] = useState({
    categories: [],
    currentMonthTotal: 0,
    previousMonthTotal: 0,
    variancePercentage: 0.0
  });

  const userStr = localStorage.getItem("user") || sessionStorage.getItem("user");
  let storedUser = null;
  try { storedUser = userStr ? JSON.parse(userStr) : null; } catch (e) {}

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      // Accounts
      const accountsList = await getAllAccounts();
      const arr = Array.isArray(accountsList) ? accountsList : (accountsList?.content || []);
      const userAccounts = storedUser?.name ? arr.filter(a => a.userName === storedUser.name) : arr;
      
      setAccounts(userAccounts);

      if (userAccounts.length > 0) {
        const savingsAcc = userAccounts.find(a => a.accountType === "SAVINGS") || userAccounts[0];
        setAccount(savingsAcc);
      } else {
        setAccount(null);
      }

      // Notifications
      if (storedUser?.id) {
        const notifRes = await API.get(`/notifications/user/${storedUser.id}`);
        setNotifications(notifRes.data?.slice(0, 5) || []);
      }

      // Loans
      if (storedUser?.id) {
        const loanRes = await API.get(`/loans/user/${storedUser.id}`);
        setLoans(loanRes.data || []);
      }

      // Spending Insights
      try {
        const insights = await getSpendingInsights();
        setSpendingInsights(insights);
      } catch (err) {
        console.error("Error fetching spending insights:", err);
      }
    } catch (err) {
      console.error("UserDashboard fetch error:", err);
    }
  };

  useEffect(() => {
    if (account) {
      fetchAccountData(account);
    }
  }, [account]);

  const fetchAccountData = async (acc) => {
    try {
      const txData = await getTransactions(
        { page: 0, size: 10, accountNumber: acc.accountNumber },
        "USER"
      );
      const txArr = Array.isArray(txData) ? txData : (txData?.content || txData || []);
      setTransactions(txArr.slice(0, 6));

      let dep = 0, wit = 0;
      txArr.forEach(tx => {
        const isCredit = tx.transactionType?.includes("CREDIT") || tx.transactionType?.includes("DEPOSIT");
        if (isCredit) dep += Math.abs(tx.amount || 0);
        else wit += Math.abs(tx.amount || 0);
      });
      setStats({ deposits: dep, withdrawals: wit });
    } catch (err) {
      console.error("Error fetching account data:", err);
    }
  };

  const notifTypeColor = (type) => {
    if (type === "TRANSACTION") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400";
    if (type === "LOAN") return "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400";
    if (type === "SECURITY") return "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400";
    return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
  };

  const loanStatusColor = (status) => {
    if (status === "ACTIVE") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400";
    if (status === "PENDING") return "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400";
    if (status === "REJECTED") return "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400";
    return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
  };

  const CATEGORY_COLORS = {
    FOOD_DINING: "#6366f1",      // Indigo
    ENTERTAINMENT: "#a855f7",    // Purple
    SHOPPING: "#ec4899",         // Pink
    TRAVEL_TRANSPORT: "#06b6d4",  // Cyan
    UTILITIES_BILLS: "#f59e0b",   // Amber
    OTHERS: "#64748b"            // Slate
  };

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back{storedUser?.name ? `, ${storedUser.name}` : ""} 👋
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Here's your account overview</p>
        </div>
        
        {accounts.length > 0 && (
          <div className="flex items-center gap-3 bg-white dark:bg-[#182235] p-2 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400 whitespace-nowrap pl-2">Select Account:</label>
            <select 
              className="bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-600 rounded-md py-1.5 px-3 text-sm focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] font-semibold text-gray-900 dark:text-white transition-colors cursor-pointer"
              value={account?.accountNumber || ""}
              onChange={(e) => {
                const selected = accounts.find(a => a.accountNumber === e.target.value);
                if (selected) setAccount(selected);
              }}
            >
              {accounts.map(acc => (
                <option key={acc.accountNumber} value={acc.accountNumber}>
                  {acc.accountType} - {acc.accountNumber}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-[#182235] p-5 rounded-xl border border-teal-500 dark:border-[#19a572] shadow-sm dark:shadow-none transition-colors">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
            <span className="text-teal-500">💰</span> Current Balance
          </div>
          <h2 className="text-2xl font-bold text-teal-600 dark:text-[#19a572]">
            ₹ {account ? Number(account.balance).toLocaleString("en-IN") : "—"}
          </h2>
          <p className="text-xs text-gray-400 mt-1">{account?.accountNumber || "No account"}</p>
        </div>

        <div className="bg-white dark:bg-[#182235] p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm dark:shadow-none transition-colors">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
            <span className="text-blue-500">🏦</span> Account Type
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
            {account?.accountType || "—"}
          </h2>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${account?.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400" : "bg-red-100 text-red-600"}`}>
            {account?.status || ""}
          </span>
        </div>

        <div className="bg-white dark:bg-[#182235] p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm dark:shadow-none transition-colors">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
            <span className="text-emerald-500">⬇️</span> Page Credits
          </div>
          <h2 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            + ₹ {stats.deposits.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="bg-white dark:bg-[#182235] p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm dark:shadow-none transition-colors">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
            <span className="text-red-500">⬆️</span> Page Debits
          </div>
          <h2 className="text-2xl font-bold text-red-500">
            - ₹ {stats.withdrawals.toLocaleString("en-IN")}
          </h2>
        </div>
      </div>

      {/* Middle Row (Recent Transactions & Spending Insights) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">

        {/* Recent Transactions */}
        <div className="bg-white dark:bg-[#182235] rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm dark:shadow-none lg:col-span-2 overflow-hidden transition-colors">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700/50">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Recent Transactions</h2>
            <a href="/transactions" className="text-xs text-teal-600 dark:text-[#19a572] hover:underline">View all</a>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-[#0f172a]/40">
              <tr>
                <th className="px-5 py-2.5 font-medium">Date</th>
                <th className="px-5 py-2.5 font-medium">Description</th>
                <th className="px-5 py-2.5 font-medium text-right">Amount</th>
                <th className="px-5 py-2.5 font-medium text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-gray-700 dark:text-gray-300">
              {transactions.length > 0 ? (
                transactions.map((tx) => {
                  const isCredit = tx.transactionType?.includes("CREDIT") || tx.transactionType?.includes("DEPOSIT");
                  return (
                    <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-[#1e293b] transition-colors">
                      <td className="px-5 py-3 text-xs text-gray-400 whitespace-nowrap">
                        {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString("en-IN") : "-"}
                      </td>
                      <td className="px-5 py-3 truncate max-w-[160px]">{tx.description || "Transaction"}</td>
                      <td className={`px-5 py-3 text-right font-medium ${isCredit ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
                        {isCredit ? "+" : "−"}₹{Math.abs(tx.amount || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="px-5 py-3 text-right text-gray-500 dark:text-gray-400">
                        ₹{Number(tx.balanceAfter || 0).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr><td colSpan="4" className="px-5 py-8 text-center text-gray-400">No transactions yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Spending Insights Donut Panel */}
        <div className="bg-white dark:bg-[#182235] rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm dark:shadow-none overflow-hidden transition-colors flex flex-col justify-between">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700/50 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Spending Insights 📊</h2>
            <span className="text-[10px] text-gray-400 font-medium">This Month</span>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-center items-center">
            {spendingInsights.categories && spendingInsights.categories.length > 0 ? (
              <div className="w-full">
                <div className="relative flex justify-center mb-2">
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={spendingInsights.categories}
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {spendingInsights.categories.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.key] || "#64748b"} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: "rgba(15, 23, 42, 0.95)",
                          border: "1px solid rgba(255, 255, 255, 0.08)",
                          borderRadius: "12px",
                          color: "#cbd5e1"
                        }}
                        formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Spent"]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                    <span className="text-[9px] text-gray-400 block uppercase tracking-wider">Total spent</span>
                    <span className="text-sm font-bold text-gray-800 dark:text-white">
                      ₹{Number(spendingInsights.currentMonthTotal).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* Category Legends */}
                <div className="grid grid-cols-2 gap-2 mt-4 text-[11px]">
                  {spendingInsights.categories.slice(0, 4).map((entry, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: CATEGORY_COLORS[entry.key] || "#64748b" }}
                      />
                      <span className="text-gray-500 dark:text-gray-400 truncate">{entry.name}</span>
                      <span className="font-semibold text-gray-700 dark:text-gray-300 ml-auto">
                        ₹{Number(entry.value).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-10">
                <span className="text-3xl block mb-2">📊</span>
                <p className="text-xs text-gray-400">No expenses recorded this month.</p>
              </div>
            )}
          </div>

          <div className="px-5 py-3.5 bg-gray-50 dark:bg-[#0f172a]/20 border-t border-gray-100 dark:border-gray-700/50 flex items-center justify-between text-xs">
            <span className="text-gray-500 dark:text-gray-400">MoM Variance:</span>
            {spendingInsights.variancePercentage !== 0 ? (
              <span className={`font-bold flex items-center ${spendingInsights.variancePercentage > 0 ? "text-red-500" : "text-emerald-500"}`}>
                {spendingInsights.variancePercentage > 0 ? "📈 +" : "📉 "}
                {spendingInsights.variancePercentage.toFixed(1)}%
              </span>
            ) : (
              <span className="text-gray-400 font-semibold">—</span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row (My Loans & Notifications) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Loans Section */}
        <div className="bg-white dark:bg-[#182235] rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm dark:shadow-none lg:col-span-2 overflow-hidden transition-colors">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700/50">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">My Loans</h2>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-[#0f172a]/40">
              <tr>
                <th className="px-5 py-2.5 font-medium">Loan ID</th>
                <th className="px-5 py-2.5 font-medium">Amount</th>
                <th className="px-5 py-2.5 font-medium">EMI</th>
                <th className="px-5 py-2.5 font-medium">Tenure</th>
                <th className="px-5 py-2.5 font-medium">Outstanding</th>
                <th className="px-5 py-2.5 font-medium">Purpose</th>
                <th className="px-5 py-2.5 font-medium text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-gray-700 dark:text-gray-300">
              {loans.length > 0 ? (
                loans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-gray-50 dark:hover:bg-[#1e293b] transition-colors">
                    <td className="px-5 py-3">LN-{loan.id}</td>
                    <td className="px-5 py-3 font-medium">₹{Number(loan.amount).toLocaleString("en-IN")}</td>
                    <td className="px-5 py-3 text-teal-600 dark:text-[#19a572]">₹{Number(loan.emi).toLocaleString("en-IN")}/mo</td>
                    <td className="px-5 py-3">{loan.tenureMonths} months</td>
                    <td className="px-5 py-3">₹{Number(loan.outstandingBalance).toLocaleString("en-IN")}</td>
                    <td className="px-5 py-3 text-gray-500 dark:text-gray-400">{loan.purpose}</td>
                    <td className="px-5 py-3 text-center">
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${loanStatusColor(loan.status)}`}>
                        {loan.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="7" className="px-5 py-8 text-center text-gray-400">No loans found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Notifications Section */}
        <div className="bg-white dark:bg-[#182235] rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm dark:shadow-none overflow-hidden transition-colors flex flex-col">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700/50">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Notifications 🔔</h2>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-700/50 flex-1 overflow-y-auto max-h-[280px]">
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <div key={n.id} className={`px-5 py-3.5 transition-colors ${n.isRead ? "" : "bg-teal-50/30 dark:bg-teal-900/10"}`}>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">{n.title}</p>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${notifTypeColor(n.type)}`}>{n.type}</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{n.message}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{n.createdAt ? new Date(n.createdAt).toLocaleString("en-IN") : ""}</p>
                </div>
              ))
            ) : (
              <div className="px-5 py-8 text-center text-sm text-gray-400">No notifications.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;
