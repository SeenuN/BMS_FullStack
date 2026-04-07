import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { getAllAccounts } from "../services/accountService";

function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [page, setPage] = useState(1);
  const size = 10;

  const totalAccounts = accounts.length;
  const activeAccounts = accounts.filter(a => a.status === 'ACTIVE' || a.status === 'Active').length;
  const inactiveAccounts = totalAccounts - activeAccounts;
  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);
  
  const totalPages = Math.ceil(accounts.length / size) || 1;
  const currentAccounts = accounts.slice((page - 1) * size, page * size);

  const getPaginationGroup = () => {
    let p = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        p.push(i);
      }
    } else {
      if (page <= 3) {
        p = [1, 2, 3, 4, '...', totalPages];
      } else if (page >= totalPages - 2) {
        p = [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
      } else {
        p = [1, '...', page - 1, page, page + 1, '...', totalPages];
      }
    }
    return p;
  };

  useEffect(() => {
    fetchAccounts();
  }, [page]);

  const fetchAccounts = async () => {
    try {
      const data = await getAllAccounts();
      console.log("ACCOUNTS:", data);
      const accountsArray = Array.isArray(data) ? data : (data?.content || []);
      setAccounts(accountsArray);
    } catch (error) {
      console.error("Error fetching accounts:", error);
    }
  };
  
  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Accounts</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Manage all customer accounts</p>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between transition-colors">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-teal-600 dark:text-[#19a572]">👥</span> Total Accounts
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{totalAccounts}</h2>
        </div>

        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between transition-colors">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-teal-600 dark:text-[#19a572]">👛</span> Active Accounts
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{activeAccounts}</h2>
        </div>

        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-teal-500 dark:border-[#19a572] flex flex-col justify-between transition-colors">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-teal-600 dark:text-[#19a572]">💵</span> Total Balance
          </div>
          <h2 className="text-2xl font-bold text-teal-600 dark:text-[#19a572]">₹ {totalBalance.toLocaleString('en-IN')}</h2>
        </div>

        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between transition-colors">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-teal-600 dark:text-[#19a572]">⇄</span> Inactive/Dormant Accounts
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{inactiveAccounts}</h2>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-[#182235] p-4 rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 mb-6 flex flex-wrap items-center gap-4 text-sm text-gray-700 dark:text-gray-300 transition-colors">
        <div className="flex-1 min-w-[200px] relative">
          <span className="absolute left-3 top-[60%] -translate-y-[60%] text-gray-500 dark:text-gray-400">🔍</span>
          <input 
            type="text" 
            placeholder="Search by Account Number or Customer Name" 
            className="w-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 pl-9 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
          />
        </div>
        
        <div>
          <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">Account Type</label>
          <select className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] min-w-[120px] transition-colors">
            <option>All</option>
            <option>Savings</option>
            <option>Current</option>
          </select>
        </div>
        <div>
          <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">Status</label>
          <select className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] min-w-[120px] transition-colors">
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>
        <div>
          <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">Branch</label>
          <select className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] min-w-[120px] transition-colors">
            <option>All Branches</option>
          </select>
        </div>
        <div className="flex items-end gap-2 mt-4 ml-auto">
          <button className="border border-gray-200 dark:border-gray-600 rounded px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors">Search</button>
          <button className="border border-gray-200 dark:border-gray-600 rounded px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors">Export CSV</button>
          <button className="bg-teal-600 dark:bg-[#19a572] border border-teal-600 dark:border-[#19a572] rounded px-4 py-2 text-white hover:bg-teal-700 dark:hover:bg-emerald-600 transition-colors">Add New Account</button>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white dark:bg-[#182235] rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 overflow-hidden transition-colors">
        <table className="w-full text-left text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">
          <thead className="bg-[#f8fafc] dark:bg-[#0f172a]/50 text-gray-600 dark:text-gray-400 font-semibold border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="py-3 px-4">Account No</th>
              <th className="py-3 px-4">Account Holder Name</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Branch</th>
              <th className="py-3 px-4">Opening Date</th>
              <th className="py-3 px-4">Current Balance</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {currentAccounts.length > 0 ? (
              currentAccounts.map((acc) => (
                <tr key={acc.id} className="hover:bg-gray-50 dark:hover:bg-[#1e293b] transition-colors">
                  <td className="py-3 px-4">{acc.accountNumber}</td>
                  <td className="py-3 px-4">{acc.userName || "-"}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold tracking-wider text-white ${acc.accountType?.toUpperCase() === 'SAVINGS' ? 'bg-[#a855f7] dark:bg-purple-500/80' : acc.accountType?.toUpperCase() === 'CURRENT' ? 'bg-blue-500' : 'bg-orange-500'}`}>
                      {acc.accountType && acc.accountType.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-light text-gray-600 dark:text-gray-400">{acc.branch || "Main Branch"}</td>
                  <td className="py-3 px-4 font-light text-gray-600 dark:text-gray-400">{acc.createdAt ? new Date(acc.createdAt).toLocaleDateString('en-IN') : "-"}</td>
                  <td className="py-3 px-4 text-[#19a572] font-medium">+ ₹{acc.balance}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold text-white ${acc.status === "ACTIVE" ? "bg-[#19a572]" : "bg-red-500"}`}>
                      {acc.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center text-xs text-gray-400">
                    <button className="text-gray-500 hover:text-teal-600 dark:hover:text-[#19a572] transition-colors px-1">View</button> |
                    <button className="text-gray-500 hover:text-teal-600 dark:hover:text-[#19a572] transition-colors px-1">Edit</button> |
                    <button className="text-gray-500 hover:text-teal-600 dark:hover:text-[#19a572] transition-colors px-1">Freeze</button> |
                    <button className="text-gray-500 hover:text-red-500 transition-colors px-1">Close</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="py-8 text-center text-gray-500 dark:text-gray-400">
                  No accounts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        
        {/* Interactive Clickable Pagination */}
        <div className="flex justify-end items-center p-4 text-xs font-medium text-gray-500 dark:text-gray-400 gap-1 border-t border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-transparent transition-colors">
          <button 
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="px-3 py-1 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 transition-colors"
          >
            Previous
          </button> 
          
          {getPaginationGroup().map((p, index) => (
            p === '...' ? (
              <span key={`ellipsis-${index}`} className="px-2 py-1">...</span>
            ) : (
              <button 
                key={p}
                onClick={() => setPage(p)}
                className={`px-3 py-1.5 rounded transition-colors ${
                  page === p 
                    ? "bg-teal-50 dark:bg-gray-800 text-teal-600 dark:text-white border border-teal-200 dark:border-gray-600" 
                    : "hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 border border-transparent"
                }`}
              >
                {p}
              </button>
            )
          ))}
          
          <button 
            disabled={page === totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            className="px-3 py-1 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 transition-colors ml-2"
          >
            Next
          </button>
        </div>
      </div>
    </Layout>
  );
}

export default Accounts;