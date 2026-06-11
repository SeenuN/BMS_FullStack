import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { getTransactions } from "../services/transactionService";
import { getAllAccounts } from "../services/accountService";

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [stats, setStats] = useState({ deposits: 0, withdrawals: 0, net: 0 });
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [appliedSearchTerm, setAppliedSearchTerm] = useState("");
  const [appliedTypeFilter, setAppliedTypeFilter] = useState("All Types");
  const [appliedStatusFilter, setAppliedStatusFilter] = useState("All Status");
  const [appliedStartDate, setAppliedStartDate] = useState("");
  const [appliedEndDate, setAppliedEndDate] = useState("");
  const size = 10;
  
  const [selectedTxn, setSelectedTxn] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const [userAccounts, setUserAccounts] = useState([]);
  const [selectedUserAccount, setSelectedUserAccount] = useState("");
  
  const role = localStorage.getItem("role") || sessionStorage.getItem("role");

  const handleSearch = () => {
    setAppliedSearchTerm(searchTerm);
    setAppliedTypeFilter(typeFilter);
    setAppliedStatusFilter(statusFilter);
    setAppliedStartDate(startDate);
    setAppliedEndDate(endDate);
    setPage(1);
  };

  const applyQuickFilter = (days) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    
    const formatDate = (date) => {
      const d = new Date(date);
      let month = '' + (d.getMonth() + 1);
      let day = '' + d.getDate();
      const year = d.getFullYear();
      if (month.length < 2) month = '0' + month;
      if (day.length < 2) day = '0' + day;
      return [year, month, day].join('-');
    };
    
    setStartDate(formatDate(start));
    setEndDate(formatDate(end));
  };
  
  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) {
      alert("No data to export.");
      return;
    }
    const headers = ["Transaction ID", "Account No", "Date & Time", "Type", "Amount", "Status", "Description"];
    const rows = filteredTransactions.map((txn) => {
      const type = (txn.transactionType || "").toUpperCase();
      const isCredit = type.includes('CREDIT') || type.includes('DEPOSIT');
      return [
        `TRX-${txn.id}`,
        txn.accountId ? `ACC-${txn.accountId}` : txn.accountNumber || "ACC-UNKNOWN",
        txn.createdAt ? new Date(txn.createdAt).toLocaleString() : "-",
        txn.transactionType || "UNKNOWN",
        `${isCredit ? '+' : '-'}₹${Math.abs(txn.amount)}`,
        "Completed",
        txn.description || "System transaction"
      ];
    });

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `transactions_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (role !== "ADMIN") {
      fetchUserAccounts();
    }
  }, []);

  useEffect(() => {
    if (role === "ADMIN") {
      fetchTransactions(page);
    } else if (selectedUserAccount) {
      fetchTransactions(page, selectedUserAccount);
    }
  }, [page, selectedUserAccount]);

  const fetchUserAccounts = async () => {
    const userStr = localStorage.getItem("user") || sessionStorage.getItem("user");
    let storedUser = null;
    try { storedUser = JSON.parse(userStr); } catch (e) {}

    if (storedUser?.name) {
      try {
        const accountsList = await getAllAccounts();
        const arr = Array.isArray(accountsList) ? accountsList : (accountsList?.content || []);
        const filtered = arr.filter(a => a.userName === storedUser.name);
        setUserAccounts(filtered);
        
        const savingsAcc = filtered.find(a => a.accountType === "SAVINGS") || filtered[0];
        if (savingsAcc) {
           setSelectedUserAccount(savingsAcc.accountNumber);
        }
      } catch (err) {
        console.error("Failed to fetch user accounts", err);
      }
    }
  };

  const fetchTransactions = async (page, accNum = null) => {
    try {
      const userStr = localStorage.getItem("user") || sessionStorage.getItem("user");
      let storedUser = null;
      if (userStr) {
        try { storedUser = JSON.parse(userStr); } catch (e) {}
      }

      const params = { page: page - 1, size };
      
      if (role === "ADMIN") {
        const data = await getTransactions(params, role);
        if (data && data.content) {
          setTransactions(data.content);
          setTotalPages(data.totalPages);
          setTotalElements(data.totalElements);
          calculateStats(data.content);
        } else if (Array.isArray(data)) {
          setTransactions(data);
          setTotalPages(Math.ceil(data.length / size) || 1);
          setTotalElements(data.length);
          calculateStats(data);
        }
      } else if (accNum || (storedUser && storedUser.accountNumber)) {
        params.accountNumber = accNum || storedUser.accountNumber;

        const data = await getTransactions(params, role);

        const txArray = Array.isArray(data)
          ? data
          : data?.content || [];

        setTransactions(txArray);
        setTotalPages(data?.totalPages || 1);
        setTotalElements(data?.totalElements || txArray.length);
        calculateStats(txArray);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const calculateStats = (txns) => {
    let dep = 0;
    let wit = 0;
    txns.forEach(tx => {
       const type = (tx.transactionType || "").toUpperCase();
       const isCredit = type.includes('CREDIT') || type.includes('DEPOSIT');
       if (isCredit) dep += Math.abs(tx.amount || 0);
       else wit += Math.abs(tx.amount || 0);
    });
    setStats({ deposits: dep, withdrawals: wit, net: dep - wit });
  };

  const filteredTransactions = transactions.filter(txn => {
    const matchSearch = appliedSearchTerm === "" || 
      `TRX-${txn.id}`.toLowerCase().includes(appliedSearchTerm.toLowerCase()) || 
      (txn.accountId && `ACC-${txn.accountId}`.toLowerCase().includes(appliedSearchTerm.toLowerCase())) ||
      (txn.accountNumber && txn.accountNumber.toLowerCase().includes(appliedSearchTerm.toLowerCase()));
      
    const type = (txn.transactionType || "").toUpperCase();
    let matchType = true;
    if (appliedTypeFilter !== "All Types") {
      if (appliedTypeFilter === "Deposit") matchType = type.includes("DEPOSIT") || type.includes("CREDIT");
      else if (appliedTypeFilter === "Withdrawal") matchType = type.includes("WITHDRAW");
      else if (appliedTypeFilter === "Transfer") matchType = type.includes("TRANSFER");
    }

    let matchStatus = true;
    if (appliedStatusFilter !== "All Status") {
      matchStatus = appliedStatusFilter === "Completed";
    }

    let matchDate = true;
    if (appliedStartDate || appliedEndDate) {
      const txnDate = txn.createdAt ? new Date(txn.createdAt) : null;
      if (txnDate) {
        if (appliedStartDate) {
          matchDate = matchDate && txnDate >= new Date(appliedStartDate);
        }
        if (appliedEndDate) {
          const end = new Date(appliedEndDate);
          end.setHours(23, 59, 59, 999);
          matchDate = matchDate && txnDate <= end;
        }
      }
    }
    
    return matchSearch && matchType && matchStatus && matchDate;
  });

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
  return (
    <Layout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transactions</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Monitor all account activities</p>
        </div>

        {role !== "ADMIN" && userAccounts.length > 0 && (
          <div className="flex items-center gap-3 bg-white dark:bg-[#182235] p-2 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400 whitespace-nowrap pl-2">Select Account:</label>
            <select 
              className="bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800 rounded-md py-1.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 font-semibold transition-colors cursor-pointer"
              value={selectedUserAccount}
              onChange={(e) => {
                setSelectedUserAccount(e.target.value);
                setPage(1);
              }}
            >
              {userAccounts.map(acc => (
                <option key={acc.accountNumber} value={acc.accountNumber} className="bg-white dark:bg-[#0f172a] text-gray-900 dark:text-white font-medium">
                  {acc.accountType} - {acc.accountNumber} (₹{acc.balance})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between transition-colors">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-blue-600 dark:text-blue-400">📊</span> Total Transactions
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{totalElements} <span className="text-xs font-normal text-gray-400">(All Time)</span></h2>
        </div>

        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-emerald-500 dark:border-[#19a572] flex flex-col justify-between transition-colors">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-emerald-600 dark:text-[#19a572]">⬇️</span> Page Deposits
          </div>
          <h2 className="text-2xl font-bold text-emerald-600 dark:text-[#19a572]">₹ {stats.deposits.toLocaleString('en-IN')}</h2>
        </div>

        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-red-500 dark:border-red-500/50 flex flex-col justify-between transition-colors">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-red-500">⬆️</span> Page Withdrawals
          </div>
          <h2 className="text-2xl font-bold text-red-500">₹ {stats.withdrawals.toLocaleString('en-IN')}</h2>
        </div>

        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between transition-colors">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-teal-600 dark:text-[#19a572]">📈</span> Page Net Flow
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.net >= 0 ? '+' : '-'} ₹ {Math.abs(stats.net).toLocaleString('en-IN')}</h2>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-[#182235] p-4 rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 mb-6 flex flex-wrap items-center gap-4 text-sm text-gray-700 dark:text-gray-300 transition-colors">
        <div className="flex-1 min-w-[200px] relative">
          <span className="absolute left-3 top-[60%] -translate-y-[60%] text-gray-500 dark:text-gray-400">🔍</span>
          <input 
            type="text" 
            placeholder="Search by Transaction ID or Account" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 pl-9 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
          />
        </div>
        
        <div>
          <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">Transaction Type</label>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] min-w-[120px] transition-colors">
            <option>All Types</option>
            <option>Deposit</option>
            <option>Withdrawal</option>
            <option>Transfer</option>
          </select>
        </div>
        <div>
          <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">Status</label>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] min-w-[120px] transition-colors">
            <option>All Status</option>
            <option>Completed</option>
            <option>Pending</option>
            <option>Failed</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex gap-2 items-end">
            <div className="relative">
              <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">From Date</label>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">📅</span>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 pl-8 w-[130px] focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors" />
              </div>
            </div>
            <div className="relative">
              <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">To Date</label>
              <div className="relative">
                 <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">📅</span>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 pl-8 w-[130px] focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors" />
              </div>
            </div>
          </div>
          <div className="flex gap-1 mt-1">
             <button onClick={() => applyQuickFilter(0)} className="text-[10px] px-2 py-0.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400 transition-colors">Today</button>
             <button onClick={() => applyQuickFilter(7)} className="text-[10px] px-2 py-0.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400 transition-colors">Last 7 Days</button>
             <button onClick={() => applyQuickFilter(30)} className="text-[10px] px-2 py-0.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400 transition-colors">This Month</button>
             <button onClick={() => {setStartDate(""); setEndDate("");}} className="text-[10px] px-2 py-0.5 hover:text-red-500 text-gray-400 transition-colors">Clear</button>
          </div>
        </div>
        <div className="flex items-end gap-2 mt-4 ml-auto">
          <button onClick={handleSearch} className="bg-teal-600 dark:bg-[#19a572] border border-teal-600 dark:border-[#19a572] rounded px-4 py-2 text-white hover:bg-teal-700 dark:hover:bg-emerald-600 transition-colors">Search</button>
          <button onClick={handleExportCSV} className="border border-gray-200 dark:border-gray-600 rounded px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors flex items-center gap-2"><span>⬇️</span> Export CSV</button>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white dark:bg-[#182235] rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 overflow-hidden transition-colors">
        <table className="w-full text-left text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">
          <thead className="bg-[#f8fafc] dark:bg-[#0f172a]/50 text-gray-600 dark:text-gray-400 font-semibold border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="py-3 px-4">Transaction ID</th>
              <th className="py-3 px-4">Account No</th>
              <th className="py-3 px-4 text-center">Date & Time</th>
              <th className="py-3 px-4 text-center">Type</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4 text-center">Status</th>
              <th className="py-3 px-4">Description</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((txn) => {
                const type = (txn.transactionType || "").toUpperCase();
                const isCredit = type.includes('CREDIT') || type.includes('DEPOSIT');
                
                return (
                <tr key={txn.id} className="hover:bg-gray-50 dark:hover:bg-[#1e293b] transition-colors">
                  <td className="py-3 px-4">TRX-{txn.id}</td>
                  <td className="py-3 px-4">{txn.accountId ? `ACC-${txn.accountId}` : txn.accountNumber || "ACC-UNKNOWN"}</td>
                  <td className="py-3 px-4 text-center">{txn.createdAt ? new Date(txn.createdAt).toLocaleString() : "-"}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold tracking-wider ${
                      isCredit ? 'bg-emerald-100 text-emerald-700 dark:bg-green-500/20 dark:text-green-500' : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-500'
                    }`}>
                      {txn.transactionType || "UNKNOWN"}
                    </span>
                  </td>
                  <td className={`py-3 px-4 text-right font-medium ${isCredit ? 'text-emerald-600 dark:text-green-500' : 'text-red-600 dark:text-red-500'}`}>
                    {isCredit ? '+' : ''}₹{Math.abs(txn.amount)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="bg-emerald-100 text-emerald-700 dark:bg-green-500/20 dark:text-green-500 px-3 py-1 rounded-full text-xs font-medium">Completed</span>
                  </td>
                  <td className="py-3 px-4 truncate max-w-[200px]">{txn.description || "System transaction"}</td>
                  <td className="py-3 px-4 text-center">
                     <button onClick={() => { setSelectedTxn(txn); setIsViewModalOpen(true); }} className="border border-gray-300 dark:border-gray-600 rounded px-3 py-1 text-xs hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">View</button>
                  </td>
                </tr>
              )})
            ) : (
              <tr>
                <td colSpan="8" className="py-8 text-center text-gray-500 dark:text-gray-400">
                  No transactions found.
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

      {/* ─── View Transaction Modal ─── */}
      {isViewModalOpen && selectedTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-[#182235] rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-gray-700/50 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Transaction Receipt</h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl leading-none">✕</button>
            </div>
            <div className="p-6">
              <div className="flex flex-col items-center justify-center mb-6">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${
                  ((selectedTxn.transactionType || "").toUpperCase().includes('CREDIT') || (selectedTxn.transactionType || "").toUpperCase().includes('DEPOSIT')) 
                  ? 'bg-emerald-100 text-emerald-600 dark:bg-green-500/20 dark:text-green-500' 
                  : 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-500'
                }`}>
                  <span className="text-2xl font-bold">
                     {((selectedTxn.transactionType || "").toUpperCase().includes('CREDIT') || (selectedTxn.transactionType || "").toUpperCase().includes('DEPOSIT')) ? '↓' : '↑'}
                  </span>
                </div>
                <h2 className={`text-3xl font-bold ${
                  ((selectedTxn.transactionType || "").toUpperCase().includes('CREDIT') || (selectedTxn.transactionType || "").toUpperCase().includes('DEPOSIT')) 
                  ? 'text-emerald-600 dark:text-green-500' 
                  : 'text-red-600 dark:text-red-500'
                }`}>
                  {((selectedTxn.transactionType || "").toUpperCase().includes('CREDIT') || (selectedTxn.transactionType || "").toUpperCase().includes('DEPOSIT')) ? '+' : '-'}₹{Math.abs(selectedTxn.amount || 0).toLocaleString('en-IN')}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-wider font-medium">{selectedTxn.transactionType || "UNKNOWN"}</p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-700/50 pb-2">
                  <span className="text-gray-500 dark:text-gray-400">Transaction ID</span>
                  <span className="font-medium text-gray-900 dark:text-white">TRX-{selectedTxn.id}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-700/50 pb-2">
                  <span className="text-gray-500 dark:text-gray-400">Account No</span>
                  <span className="font-medium text-gray-900 dark:text-white">{selectedTxn.accountId ? `ACC-${selectedTxn.accountId}` : selectedTxn.accountNumber || "ACC-UNKNOWN"}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-700/50 pb-2">
                  <span className="text-gray-500 dark:text-gray-400">Date & Time</span>
                  <span className="font-medium text-gray-900 dark:text-white">{selectedTxn.createdAt ? new Date(selectedTxn.createdAt).toLocaleString() : "-"}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-700/50 pb-2">
                  <span className="text-gray-500 dark:text-gray-400">Status</span>
                  <span className="font-medium text-emerald-600 dark:text-green-500">Completed</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-gray-500 dark:text-gray-400">Description</span>
                  <span className="font-medium text-gray-900 dark:text-white text-right max-w-[200px]">{selectedTxn.description || "System transaction"}</span>
                </div>
              </div>
            </div>
            <div className="p-5 border-t border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-gray-800/50 flex gap-3">
              <button onClick={() => window.print()} className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 py-2 rounded hover:bg-white dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2">
                <span>🖨️</span> Print
              </button>
              <button onClick={() => setIsViewModalOpen(false)} className="flex-1 bg-teal-600 dark:bg-[#19a572] text-white py-2 rounded hover:bg-teal-700 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default Transactions;