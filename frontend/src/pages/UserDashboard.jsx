import { useEffect, useState } from "react";
import { getAllAccounts } from "../services/accountService";
import { getTransactions } from "../services/transactionService";
import API from "../services/api";

function UserDashboard() {
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loans, setLoans] = useState([]);
  const [stats, setStats] = useState({ deposits: 0, withdrawals: 0 });

  const userStr = localStorage.getItem("user") || sessionStorage.getItem("user");
  let storedUser = null;
  try { storedUser = userStr ? JSON.parse(userStr) : null; } catch (e) {}

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      // Accounts
      const accounts = await getAllAccounts();
      const arr = Array.isArray(accounts) ? accounts : (accounts?.content || []);
      if (arr.length > 0) setAccount(arr[0]);

      // Transactions
      if (arr.length > 0) {
        const txData = await getTransactions(
          { page: 0, size: 10, accountNumber: arr[0].accountNumber },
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
    } catch (err) {
      console.error("UserDashboard fetch error:", err);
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

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back{storedUser?.name ? `, ${storedUser.name}` : ""} 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Here's your account overview</p>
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

      {/* Middle Row */}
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

        {/* Notifications */}
        <div className="bg-white dark:bg-[#182235] rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm dark:shadow-none overflow-hidden transition-colors">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700/50">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Notifications 🔔</h2>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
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

      {/* Loans Section */}
      <div className="bg-white dark:bg-[#182235] rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm dark:shadow-none overflow-hidden transition-colors">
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
    </div>
  );
}

export default UserDashboard;
