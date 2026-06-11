import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { getAllAccounts, freezeAccount, unfreezeAccount, closeAccount, updateAccount } from "../services/accountService";
import { deposit, withdraw } from "../services/transactionService";
import { getAllBranches } from "../services/branchService";
import { useNavigate } from "react-router-dom";

const STATUS_OPTIONS = ["ACTIVE", "INACTIVE", "FROZEN", "DORMANT", "CLOSED"];
const ACCOUNT_TYPES = ["SAVINGS", "CURRENT", "FIXED_DEPOSIT", "RECURRING"];

function Accounts() {
  const navigate = useNavigate();
  const userRole = localStorage.getItem("role") || sessionStorage.getItem("role");
  const isAdmin = userRole === "ADMIN";

  const [accounts, setAccounts] = useState([]);
  const [branches, setBranches] = useState([]); // fetched from DB
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [accountTypeFilter, setAccountTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [branchFilter, setBranchFilter] = useState("All Branches");

  const [appliedSearchTerm, setAppliedSearchTerm] = useState("");
  const [appliedAccountTypeFilter, setAppliedAccountTypeFilter] = useState("All");
  const [appliedStatusFilter, setAppliedStatusFilter] = useState("All");
  const [appliedBranchFilter, setAppliedBranchFilter] = useState("All Branches");
  const size = 10;

  const [selectedAccount, setSelectedAccount] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [transactionProcessing, setTransactionProcessing] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: "", amount: "" });

  // Edit form state
  const [editForm, setEditForm] = useState({
    holderName: "",
    accountType: "",
    branch: "",
    status: "",
  });
  const [editSaving, setEditSaving] = useState(false);
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);
  const [isFilterBranchOpen, setIsFilterBranchOpen] = useState(false);

  const initiateTransaction = (type) => {
    if (!amount || isNaN(amount) || amount <= 0) return alert("Enter a valid amount");
    setConfirmModal({ isOpen: true, type, amount });
  };

  const executeTransaction = async () => {
    const { type, amount: transactionAmount } = confirmModal;
    setTransactionProcessing(true);
    try {
      let message;
      if (type === 'deposit') {
        message = await deposit(selectedAccount.accountNumber, transactionAmount);
      } else {
        message = await withdraw(selectedAccount.accountNumber, transactionAmount);
      }
      alert(message);
      setAmount("");
      setConfirmModal({ isOpen: false, type: "", amount: "" });
      setIsViewModalOpen(false);
      fetchAccounts();
    } catch (err) {
      alert(`Error processing ${type === 'deposit' ? 'deposit' : 'withdrawal'}`);
      console.error(err);
    } finally {
      setTransactionProcessing(false);
    }
  };

  const handleFreeze = async (acc) => {
    const isActive = acc.status === "ACTIVE" || acc.status === "Active";
    if (window.confirm(`Are you sure you want to ${isActive ? "freeze" : "unfreeze"} this account?`)) {
      try {
        if (isActive) await freezeAccount(acc.accountNumber);
        else await unfreezeAccount(acc.accountNumber);
        fetchAccounts();
      } catch (err) {
        alert("Error changing status");
      }
    }
  };

  const handleClose = async (acc) => {
    if (window.confirm("Are you sure you want to close this account permanently?")) {
      try {
        await closeAccount(acc.accountNumber);
        fetchAccounts();
      } catch (err) {
        alert("Error closing account");
      }
    }
  };

  const openEditModal = (acc) => {
    setSelectedAccount(acc);
    setEditForm({
      holderName: acc.userName || "",
      accountType: acc.accountType?.toUpperCase() || "",
      branch: acc.branch || "Main Branch",
      status: acc.status || "ACTIVE",
    });
    setIsEditModalOpen(true);
  };

  const handleEditSave = async () => {
    setEditSaving(true);
    try {
      await updateAccount(selectedAccount.accountNumber, {
        accountType: editForm.accountType,
        branch: editForm.branch,
        status: editForm.status,
      });
      alert("Account updated successfully!");
      setIsEditModalOpen(false);
      fetchAccounts();
    } catch (err) {
      alert("Error updating account");
      console.error(err);
    } finally {
      setEditSaving(false);
    }
  };

  const handleSearch = () => {
    setAppliedSearchTerm(searchTerm);
    setAppliedAccountTypeFilter(accountTypeFilter);
    setAppliedStatusFilter(statusFilter);
    setAppliedBranchFilter(branchFilter);
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setAccountTypeFilter("All");
    setStatusFilter("All");
    setBranchFilter("All Branches");
    setAppliedSearchTerm("");
    setAppliedAccountTypeFilter("All");
    setAppliedStatusFilter("All");
    setAppliedBranchFilter("All Branches");
    setPage(1);
  };

  const handleExportCSV = () => {
    if (filteredAccounts.length === 0) {
      alert("No data to export.");
      return;
    }
    const headers = ["Account No", "Account Holder Name", "Type", "Branch", "Opening Date", "Current Balance", "Status"];
    const rows = filteredAccounts.map((acc) => [
      acc.accountNumber,
      acc.userName || "-",
      acc.accountType || "-",
      acc.branch || "Main Branch",
      acc.createdAt ? new Date(acc.createdAt).toLocaleDateString("en-IN") : "-",
      acc.balance ?? 0,
      acc.status,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `accounts_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredAccounts = accounts.filter((acc) => {
    const accNumberMatch = acc.accountNumber?.toString().includes(appliedSearchTerm);
    const nameMatch = acc.userName?.toLowerCase().includes(appliedSearchTerm.toLowerCase());
    const matchSearch = appliedSearchTerm === "" || accNumberMatch || nameMatch;
    const matchType = appliedAccountTypeFilter === "All" || acc.accountType?.toUpperCase() === appliedAccountTypeFilter.toUpperCase();
    const matchBranch = appliedBranchFilter === "All Branches" || acc.branch === appliedBranchFilter;

    let matchStatus = true;
    if (appliedStatusFilter !== "All") {
      matchStatus = acc.status?.toUpperCase() === appliedStatusFilter.toUpperCase();
    }

    return matchSearch && matchType && matchBranch && matchStatus;
  });

  const totalAccounts = accounts.length;
  const activeAccounts = accounts.filter((a) => a.status === "ACTIVE" || a.status === "Active").length;
  const inactiveAccounts = totalAccounts - activeAccounts;
  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);

  const totalPages = Math.ceil(filteredAccounts.length / size) || 1;
  const currentAccounts = filteredAccounts.slice((page - 1) * size, page * size);

  const getPaginationGroup = () => {
    let p = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) p.push(i);
    } else {
      if (page <= 3) {
        p = [1, 2, 3, 4, "...", totalPages];
      } else if (page >= totalPages - 2) {
        p = [1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
      } else {
        p = [1, "...", page - 1, page, page + 1, "...", totalPages];
      }
    }
    return p;
  };

  useEffect(() => {
    fetchAccounts();
    fetchBranches();
  }, []);

  const fetchAccounts = async () => {
    try {
      const data = await getAllAccounts();
      let accountsArray = Array.isArray(data) ? data : data?.content || [];
      
      const role = localStorage.getItem("role") || sessionStorage.getItem("role");
      const userStr = localStorage.getItem("user") || sessionStorage.getItem("user");
      let storedUser = null;
      try { storedUser = userStr ? JSON.parse(userStr) : null; } catch (e) {}

      if (role === "USER" && storedUser?.name) {
          accountsArray = accountsArray.filter(a => a.userName === storedUser.name);
      }
      
      setAccounts(accountsArray);
    } catch (error) {
      console.error("Error fetching accounts:", error);
    }
  };

  const fetchBranches = async () => {
    try {
      const data = await getAllBranches();
      setBranches(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching branches:", error);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case "ACTIVE": return "bg-[#19a572]";
      case "FROZEN": return "bg-blue-500";
      case "DORMANT": return "bg-yellow-500";
      case "CLOSED": return "bg-gray-500";
      case "INACTIVE": return "bg-red-500";
      default: return "bg-gray-400";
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
          <h2 className="text-2xl font-bold text-teal-600 dark:text-[#19a572]">₹ {totalBalance.toLocaleString("en-IN")}</h2>
        </div>

        <div className="bg-white dark:bg-[#182235] shadow-sm dark:shadow-none p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-between transition-colors">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400 text-sm">
            <span className="text-teal-600 dark:text-[#19a572]">⇄</span> Inactive/Dormant Accounts
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{inactiveAccounts}</h2>
        </div>
      </div>

      {/* Filters Bar */}
      {isAdmin && (
        <div className="bg-white dark:bg-[#182235] p-4 rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 mb-6 flex flex-wrap items-end gap-4 text-sm text-gray-700 dark:text-gray-300 transition-colors">
          <div className="flex-1 min-w-[200px] relative">
            <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">Search</label>
            <span className="absolute left-3 bottom-[9px] text-gray-400">🔍</span>
            <input
              type="text"
              placeholder="Account Number or Customer Name"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="w-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 pl-9 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">Account Type</label>
            <select value={accountTypeFilter} onChange={(e) => setAccountTypeFilter(e.target.value)} className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] min-w-[120px] transition-colors">
              <option>All</option>
              <option value="SAVINGS">Savings</option>
              <option value="CURRENT">Current</option>
              <option value="FIXED_DEPOSIT">Fixed Deposit</option>
              <option value="RECURRING">Recurring</option>
            </select>
          </div>

          <div>
            <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">Status</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] min-w-[120px] transition-colors">
              <option>All</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="FROZEN">Frozen</option>
              <option value="DORMANT">Dormant</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>

          <div className="relative">
            <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">Branch</label>
            <div
              className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 focus:outline-none min-w-[130px] transition-colors cursor-pointer flex justify-between items-center gap-4 text-sm"
              onClick={() => setIsFilterBranchOpen(!isFilterBranchOpen)}
            >
              <span className="truncate max-w-[110px]">{branchFilter}</span>
              <span className="text-gray-400 text-[10px]">▼</span>
            </div>

            {isFilterBranchOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsFilterBranchOpen(false)}></div>
                <div className="absolute z-50 w-56 mt-1 bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl max-h-48 overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:bg-gray-600 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
                  <div
                    className={`px-3 py-2 text-sm cursor-pointer transition-colors border-b border-gray-50 dark:border-gray-700/50 ${
                      branchFilter === "All Branches" ? "bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400 font-medium" : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-white"
                    }`}
                    onClick={() => { setBranchFilter("All Branches"); setIsFilterBranchOpen(false); }}
                  >
                    All Branches
                  </div>
                  {branches.map((b) => (
                    <div
                      key={b.id}
                      className={`px-3 py-2 text-sm cursor-pointer transition-colors border-b border-gray-50 dark:border-gray-700/50 last:border-0 ${
                        branchFilter === b.branchName ? "bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400 font-medium" : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-white"
                      }`}
                      onClick={() => { setBranchFilter(b.branchName); setIsFilterBranchOpen(false); }}
                    >
                      {b.branchName}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={handleSearch}
              className="bg-teal-600 dark:bg-[#19a572] text-white rounded px-4 py-2 hover:bg-teal-700 dark:hover:bg-emerald-600 transition-colors font-medium"
            >
              Search
            </button>
            <button
              onClick={handleClearFilters}
              className="border border-gray-300 dark:border-gray-600 rounded px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
            >
              Clear
            </button>
            <button
              onClick={handleExportCSV}
              className="border border-gray-300 dark:border-gray-600 rounded px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
            >
              Export CSV
            </button>
            <button
              onClick={() => navigate("/create-account")}
              className="bg-teal-600 dark:bg-[#19a572] border border-teal-600 dark:border-[#19a572] rounded px-4 py-2 text-white hover:bg-teal-700 dark:hover:bg-emerald-600 transition-colors whitespace-nowrap"
            >
              Add New Account
            </button>
          </div>
        </div>
      )}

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
                <tr key={acc.id || acc.accountNumber} className="hover:bg-gray-50 dark:hover:bg-[#1e293b] transition-colors">
                  <td className="py-3 px-4">{acc.accountNumber}</td>
                  <td className="py-3 px-4">{acc.userName || "-"}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold tracking-wider text-white ${acc.accountType?.toUpperCase() === "SAVINGS" ? "bg-[#a855f7] dark:bg-purple-500/80" : acc.accountType?.toUpperCase() === "CURRENT" ? "bg-blue-500" : acc.accountType?.toUpperCase() === "FIXED_DEPOSIT" ? "bg-orange-500" : "bg-teal-500"}`}>
                      {acc.accountType?.toUpperCase().replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-light text-gray-600 dark:text-gray-400">{acc.branch || "Main Branch"}</td>
                  <td className="py-3 px-4 font-light text-gray-600 dark:text-gray-400">{acc.createdAt ? new Date(acc.createdAt).toLocaleDateString("en-IN") : "-"}</td>
                  <td className="py-3 px-4 text-[#19a572] font-medium">+ ₹{acc.balance}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold text-white ${getStatusColor(acc.status)}`}>
                      {acc.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center text-xs text-gray-400">
                    {isAdmin && (
                      <span className="flex items-center justify-center gap-2">
                        <button onClick={() => { setSelectedAccount(acc); setIsViewModalOpen(true); }} className="text-gray-500 hover:text-teal-600 dark:hover:text-[#19a572] transition-colors px-1">View</button> |
                        <button onClick={() => openEditModal(acc)} className="text-gray-500 hover:text-teal-600 dark:hover:text-[#19a572] transition-colors px-1">Edit</button> |
                        <button onClick={() => handleFreeze(acc)} className="text-gray-500 hover:text-teal-600 dark:hover:text-[#19a572] transition-colors px-1">{acc.status === "ACTIVE" || acc.status === "Active" ? "Freeze" : "Unfreeze"}</button> |
                        <button onClick={() => handleClose(acc)} className="text-gray-500 hover:text-red-500 transition-colors px-1">Close</button>
                      </span>
                    )}
                    {!isAdmin && (
                      <button onClick={() => openEditModal(acc)} className="text-teal-600 dark:text-[#19a572] hover:text-teal-700 transition-colors px-2 py-1 border border-teal-600 dark:border-[#19a572] rounded">Edit</button>
                    )}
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

        {/* Pagination */}
        <div className="flex justify-end items-center p-4 text-xs font-medium text-gray-500 dark:text-gray-400 gap-1 border-t border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-transparent transition-colors">
          <button disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 transition-colors">
            Previous
          </button>
          {getPaginationGroup().map((p, index) =>
            p === "..." ? (
              <span key={`ellipsis-${index}`} className="px-2 py-1">...</span>
            ) : (
              <button key={p} onClick={() => setPage(p)} className={`px-3 py-1.5 rounded transition-colors ${page === p ? "bg-teal-50 dark:bg-gray-800 text-teal-600 dark:text-white border border-teal-200 dark:border-gray-600" : "hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 border border-transparent"}`}>
                {p}
              </button>
            )
          )}
          <button disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 transition-colors ml-2">
            Next
          </button>
        </div>
      </div>

      {/* ─── View / Deposit-Withdraw Modal ─── */}
      {isViewModalOpen && selectedAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-[#182235] rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-gray-700/50 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Account Actions</h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl leading-none">✕</button>
            </div>
            <div className="p-5">
              <div className="mb-4 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg text-sm text-gray-700 dark:text-gray-300 space-y-2">
                <div className="flex justify-between items-center">
                  <p><span className="font-semibold text-gray-900 dark:text-white">Account No:</span> {selectedAccount.accountNumber}</p>
                  <button 
                    onClick={() => { navigator.clipboard.writeText(selectedAccount.accountNumber); alert('Account Number Copied!'); }}
                    className="text-teal-600 dark:text-[#19a572] hover:text-teal-700 text-xs flex items-center gap-1 bg-teal-50 dark:bg-teal-900/20 px-2 py-1 rounded transition-colors"
                  >
                    <span>📋</span> Copy
                  </button>
                </div>
                <p><span className="font-semibold text-gray-900 dark:text-white">Holder:</span> {selectedAccount.userName}</p>
                <p><span className="font-semibold text-gray-900 dark:text-white">Current Balance:</span> <span className="text-[#19a572] font-bold text-lg ml-1">₹{selectedAccount.balance?.toLocaleString("en-IN") || 0}</span></p>
                <p><span className="font-semibold text-gray-900 dark:text-white">Status:</span> <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${getStatusColor(selectedAccount.status)}`}>{selectedAccount.status}</span></p>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-end">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Enter Amount (₹)</label>
                  <button onClick={() => setAmount("")} className="text-xs text-red-500 hover:text-red-600 transition-colors">Clear</button>
                </div>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0f172a] rounded p-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] text-gray-700 dark:text-white text-lg font-medium tracking-wide"
                  placeholder="e.g. 5000"
                />
                
                {/* Quick Amount Buttons */}
                <div className="flex gap-2 mt-1">
                  {[500, 1000, 5000, 10000].map(val => (
                    <button 
                      key={val} 
                      onClick={() => setAmount(val.toString())}
                      className="flex-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 py-1.5 rounded text-xs font-medium transition-colors border border-transparent hover:border-gray-300 dark:hover:border-gray-600"
                    >
                      +₹{val.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>

                <div className="flex gap-3 mt-4">
                  <button onClick={() => initiateTransaction('deposit')} disabled={transactionProcessing} className="flex-1 bg-teal-600 dark:bg-[#19a572] text-white py-2 rounded hover:bg-teal-700 transition-colors disabled:opacity-50">
                    Deposit
                  </button>
                  <button onClick={() => initiateTransaction('withdraw')} disabled={transactionProcessing} className="flex-1 border border-red-500 text-red-500 py-2 rounded hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors disabled:opacity-50">
                    Withdraw
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── Confirmation Modal ─── */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-[#182235] rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-gray-700/50 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Confirm Transaction</h3>
              <button onClick={() => setConfirmModal({ isOpen: false, type: "", amount: "" })} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl leading-none">✕</button>
            </div>
            <div className="p-5">
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Are you sure you want to {confirmModal.type} <strong>₹{confirmModal.amount}</strong> {confirmModal.type === 'deposit' ? 'to' : 'from'} account <strong>{selectedAccount?.accountNumber}</strong>?
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={executeTransaction} 
                  disabled={transactionProcessing} 
                  className={`flex-1 text-white py-2 rounded transition-colors disabled:opacity-50 font-medium ${
                    confirmModal.type === 'deposit' 
                      ? 'bg-teal-600 dark:bg-[#19a572] hover:bg-teal-700' 
                      : 'bg-red-500 hover:bg-red-600'
                  }`}
                >
                  {transactionProcessing ? "Processing..." : "Confirm"}
                </button>
                <button 
                  onClick={() => setConfirmModal({ isOpen: false, type: "", amount: "" })} 
                  disabled={transactionProcessing}
                  className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 py-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── Edit Account Modal ─── */}
      {isEditModalOpen && selectedAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-[#182235] rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 w-full max-w-md overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-gray-100 dark:border-gray-700/50 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Edit Account</h3>
                <p className="text-xs text-gray-400 mt-0.5">{selectedAccount.accountNumber}</p>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl leading-none">✕</button>
            </div>

            {/* Body */}
            <div className="p-5 flex flex-col gap-4">
              {/* Account Holder Name — read-only info */}
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Account Holder Name</label>
                <input
                  type="text"
                  value={editForm.holderName}
                  readOnly
                  className="w-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-[#0f172a]/60 rounded p-2 text-gray-500 dark:text-gray-400 cursor-not-allowed text-sm"
                  title="Holder name is managed via the Users module"
                />
                <p className="text-[10px] text-gray-400 mt-1">* To rename, update the user record from the Users page.</p>
              </div>

              {/* Account Type */}
              {isAdmin && (
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Account Type</label>
                <select
                  value={editForm.accountType}
                  onChange={(e) => setEditForm((f) => ({ ...f, accountType: e.target.value }))}
                  className="w-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0f172a] rounded p-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] text-gray-700 dark:text-white text-sm transition-colors"
                >
                  {ACCOUNT_TYPES.map((t) => (
                    <option key={t} value={t}>{t.replace("_", " ")}</option>
                  ))}
                </select>
              </div>
              )}

              {/* Branch */}
              <div className="relative">
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Branch</label>
                
                <div 
                  className="w-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0f172a] rounded p-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] text-gray-700 dark:text-white text-sm transition-colors cursor-pointer flex justify-between items-center"
                  onClick={() => setIsBranchDropdownOpen(!isBranchDropdownOpen)}
                >
                  <span>{editForm.branch || "Select Branch"}</span>
                  <span className="text-gray-400 text-[10px]">▼</span>
                </div>

                {isBranchDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsBranchDropdownOpen(false)}></div>
                    <div className="absolute z-50 w-full mt-1 bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-600 rounded-lg shadow-xl max-h-48 overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:bg-gray-600 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
                      {branches.length === 0 ? (
                        <div className="p-3 text-sm text-gray-500">Loading branches…</div>
                      ) : (
                        branches.map((b) => (
                          <div 
                            key={b.id} 
                            className="px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer text-gray-700 dark:text-white transition-colors border-b border-gray-50 dark:border-gray-700/50 last:border-0"
                            onClick={() => {
                              setEditForm((f) => ({ ...f, branch: b.branchName }));
                              setIsBranchDropdownOpen(false);
                            }}
                          >
                            {b.branchName}
                          </div>
                        ))
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Status */}
              {isAdmin && (
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Status</label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0f172a] rounded p-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] text-gray-700 dark:text-white text-sm transition-colors"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
                  ))}
                </select>
              </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-5 pt-0 flex gap-3">
              <button
                onClick={handleEditSave}
                disabled={editSaving}
                className="flex-1 bg-teal-600 dark:bg-[#19a572] text-white py-2 rounded hover:bg-teal-700 dark:hover:bg-emerald-600 transition-colors font-medium disabled:opacity-50"
              >
                {editSaving ? "Saving…" : "Save Changes"}
              </button>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 py-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default Accounts;