import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createAccount } from "../services/accountService";
import { getUsers } from "../services/userService";
import { getAllBranches } from "../services/branchService";
import Layout from "../components/Layout";

const CreateAccount = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearchQuery, setAppliedSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);

  const [form, setForm] = useState({
    accountType: "SAVINGS",
    balance: "",
    branch: "",
    status: "ACTIVE"
  });

  useEffect(() => {
    fetchUsers();
    fetchBranches();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await getUsers();
      if (data) {
        const usersArray = Array.isArray(data) ? data : (data.content || []);
        setUsers(usersArray);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBranches = async () => {
    try {
      const data = await getAllBranches();
      const branchArr = Array.isArray(data) ? data : [];
      setBranches(branchArr);
      if (branchArr.length > 0) {
        setForm((f) => ({ ...f, branch: branchArr[0].branchName }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredUsers = users.filter((u) =>
    u.name?.toLowerCase().includes(appliedSearchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(appliedSearchQuery.toLowerCase()) ||
    u.phone?.toLowerCase().includes(appliedSearchQuery.toLowerCase())
  );

  const handleSearch = () => {
    setAppliedSearchQuery(searchQuery);
  };

  const handleSelectUser = (user) => {
    setSelectedUser(user);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!selectedUser) {
      alert("Please select a user");
      return;
    }

    try {
      await createAccount(
        selectedUser.id,
        form.accountType,
        form.branch,
        Number(form.balance)
      );
      alert("Account Created Successfully ✅");
      navigate("/accounts");
    } catch (err) {
      console.error(err);
      alert("Error creating account ❌");
    }
  };

  const labelClass = "block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1";
  const inputClass = "w-full p-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0f172a] text-gray-800 dark:text-white focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors text-sm";
  const selectClass = "w-full p-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0f172a] text-gray-800 dark:text-white focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors text-sm";

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create New Account</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Fill in details to open a new bank account</p>
      </div>

      {/* USER SEARCH */}
      <div className="bg-white dark:bg-[#182235] border border-gray-100 dark:border-gray-700/50 rounded-xl p-5 mb-6 shadow-sm dark:shadow-none transition-colors">
        <h2 className="mb-4 text-base font-semibold text-gray-800 dark:text-white">Search &amp; Select User</h2>

        <div className="flex gap-3 mb-4">
          <input
            type="text"
            placeholder="Search by Name, Email, Phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className={inputClass + " flex-1"}
          />
          <button onClick={handleSearch} className="bg-teal-600 dark:bg-[#19a572] hover:bg-teal-700 dark:hover:bg-emerald-600 text-white px-6 py-2 rounded-lg transition-colors font-medium text-sm">
            Search
          </button>
        </div>

        {/* USER TABLE */}
        {filteredUsers.length > 0 ? (
          <div className="max-h-[220px] overflow-y-auto rounded-lg border border-gray-100 dark:border-gray-700/50">
            <table className="w-full text-sm text-gray-700 dark:text-gray-300">
              <thead className="sticky top-0 bg-gray-50 dark:bg-[#0f172a]/80 border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 font-semibold">
                <tr>
                  <th className="py-2 px-3 text-left">User ID</th>
                  <th className="py-2 px-3 text-left">Name</th>
                  <th className="py-2 px-3 text-left">Email</th>
                  <th className="py-2 px-3 text-left">Phone</th>
                  <th className="py-2 px-3 text-left">Role</th>
                  <th className="py-2 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
                {filteredUsers.map((u) => (
                  <tr
                    key={u.id}
                    className={`hover:bg-gray-50 dark:hover:bg-[#1e293b] transition-colors ${selectedUser?.id === u.id ? "bg-teal-50 dark:bg-teal-900/20" : ""}`}
                  >
                    <td className="py-2 px-3">USR{u.id}</td>
                    <td className="py-2 px-3 font-medium">{u.name}</td>
                    <td className="py-2 px-3">{u.email}</td>
                    <td className="py-2 px-3">{u.phone}</td>
                    <td className="py-2 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${u.roleId === 1 ? "bg-purple-500" : "bg-blue-500"}`}>
                        {u.roleId === 1 ? 'ADMIN' : 'USER'}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        onClick={() => handleSelectUser(u)}
                        className={`px-3 py-1 rounded text-xs font-medium transition-colors ${selectedUser?.id === u.id ? "bg-teal-600 dark:bg-[#19a572] text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:text-teal-600 dark:hover:text-teal-400"}`}
                      >
                        {selectedUser?.id === u.id ? "✓ Selected" : "Select"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400 dark:text-gray-500">
            <p className="mb-4 text-sm">No users found matching your search.</p>
            <button
              onClick={() => navigate("/users")}
              className="bg-teal-600 dark:bg-[#19a572] text-white px-4 py-2 rounded-lg shadow hover:bg-teal-700 dark:hover:bg-emerald-600 transition-colors text-sm"
            >
              Create New User
            </button>
          </div>
        )}
      </div>

      {/* FORM */}
      <div className="bg-white dark:bg-[#182235] border border-gray-100 dark:border-gray-700/50 rounded-xl p-5 shadow-sm dark:shadow-none transition-colors">
        <h2 className="mb-4 text-base font-semibold text-gray-800 dark:text-white">Account Details</h2>

        <div className="grid grid-cols-2 gap-4">

          {/* Name */}
          <div>
            <label className={labelClass}>Account Holder Name</label>
            <input
              value={selectedUser?.name || ""}
              placeholder="Select a user above"
              disabled
              className={inputClass + " opacity-60 cursor-not-allowed"}
            />
          </div>

          {/* Email */}
          <div>
            <label className={labelClass}>Email</label>
            <input
              value={selectedUser?.email || ""}
              placeholder="—"
              disabled
              className={inputClass + " opacity-60 cursor-not-allowed"}
            />
          </div>

          {/* Phone */}
          <div>
            <label className={labelClass}>Phone</label>
            <input
              value={selectedUser?.phone || ""}
              placeholder="—"
              disabled
              className={inputClass + " opacity-60 cursor-not-allowed"}
            />
          </div>

          {/* Account Type */}
          <div>
            <label className={labelClass}>Account Type</label>
            <select name="accountType" value={form.accountType} onChange={handleChange} className={selectClass}>
              <option value="SAVINGS">Savings</option>
              <option value="CURRENT">Current</option>
              <option value="FIXED_DEPOSIT">Fixed Deposit</option>
              <option value="RECURRING">Recurring</option>
            </select>
          </div>

          {/* Initial Balance */}
          <div>
            <label className={labelClass}>Initial Balance (₹)</label>
            <input
              type="number"
              name="balance"
              placeholder="e.g. 5000"
              value={form.balance}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* Branch — custom dropdown from DB */}
          <div className="relative">
            <label className={labelClass}>Branch</label>
            <div
              className="w-full p-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0f172a] text-gray-800 dark:text-white text-sm cursor-pointer flex justify-between items-center transition-colors"
              onClick={() => setIsBranchDropdownOpen(!isBranchDropdownOpen)}
            >
              <span>{form.branch || "Select Branch"}</span>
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
                        className={`px-3 py-2 text-sm cursor-pointer transition-colors border-b border-gray-50 dark:border-gray-700/50 last:border-0 ${
                          form.branch === b.branchName
                            ? "bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400 font-medium"
                            : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-white"
                        }`}
                        onClick={() => {
                          setForm((f) => ({ ...f, branch: b.branchName }));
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
          <div>
            <label className={labelClass}>Status</label>
            <select name="status" value={form.status} onChange={handleChange} className={selectClass}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

        </div>
      </div>

      {/* BUTTONS */}
      <div className="flex gap-3 mt-6">
        <button
          onClick={handleSubmit}
          className="bg-teal-600 dark:bg-[#19a572] text-white px-8 py-2.5 rounded-lg font-medium hover:bg-teal-700 dark:hover:bg-emerald-600 transition-colors"
        >
          Create Account
        </button>
        <button
          onClick={() => navigate("/accounts")}
          className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-6 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          Cancel
        </button>
      </div>
    </Layout>
  );
};

export default CreateAccount;