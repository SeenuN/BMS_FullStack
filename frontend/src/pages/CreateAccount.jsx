import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createAccount } from "../services/accountService";
import { getUsers } from "../services/userService";
import Layout from "../components/Layout";

const CreateAccount = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearchQuery, setAppliedSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const [form, setForm] = useState({
    accountType: "SAVINGS",
    balance: "",
    branch: "Main Branch",
    status: "ACTIVE"
  });

  useEffect(() => {
    fetchUsers();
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
    } catch (err) {
      console.error(err);
      alert("Error creating account ❌");
    }
  };

  return (
    <Layout>
      <div className="p-6 text-white bg-transparent rounded-xl">

      {/* 🔥 HEADER */}
      <h1 className="text-2xl font-semibold mb-6">Create New Account</h1>

      {/* 🔍 USER SEARCH */}
      <div className="bg-[#0f172a] border border-gray-700 rounded-xl p-4 mb-6">
        <h2 className="mb-3 text-lg font-medium">Search & Select User</h2>

        <div className="flex gap-3 mb-4">
          <input
            type="text"
            placeholder="Search by Name, Email, Phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1 p-2 rounded bg-gray-800 border border-gray-600 focus:outline-none focus:border-teal-500 transition-colors text-white"
          />
          <button onClick={handleSearch} className="bg-teal-600 hover:bg-teal-500 text-white px-6 py-2 rounded transition-colors font-medium">Search</button>
        </div>

        {/* USER TABLE */}
        {filteredUsers.length > 0 ? (
          <div className="max-h-[220px] overflow-y-auto pr-2 border border-gray-700/50 rounded-lg bg-[#0f172a]">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-[#0f172a] shadow-sm z-10 border-b border-gray-700">
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="py-2">User ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} className="text-center border-b border-gray-800">
                  <td className="py-2">USR{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td>{u.roleId === 1 ? 'ADMIN' : 'USER'}</td>
                  <td>
                    <button
                      onClick={() => handleSelectUser(u)}
                      className="bg-green-500 px-3 py-1 rounded"
                    >
                      Select
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-6 text-gray-400 font-medium">
            <p className="mb-4">No users found matching your search.</p>
            <button 
              onClick={() => navigate("/users")} 
              className="bg-teal-600 text-white px-4 py-2 rounded shadow hover:bg-teal-500"
            >
              Create New User
            </button>
          </div>
        )}
      </div>

      {/* 🧾 FORM */}
      <div className="grid grid-cols-2 gap-4 bg-[#0f172a] p-4 rounded-xl border border-gray-700">

        <input
          value={selectedUser?.name || ""}
          placeholder="Name"
          disabled
          className="p-2 bg-gray-800 rounded border border-gray-600"
        />

        <input
          value={selectedUser?.email || ""}
          placeholder="Email"
          disabled
          className="p-2 bg-gray-800 rounded border border-gray-600"
        />

        <input
          value={selectedUser?.phone || ""}
          placeholder="Phone"
          disabled
          className="p-2 bg-gray-800 rounded border border-gray-600"
        />

        <select
          name="accountType"
          value={form.accountType}
          onChange={handleChange}
          className="p-2 bg-gray-800 rounded border border-gray-600"
        >
          <option value="SAVINGS">Savings</option>
          <option value="CURRENT">Current</option>
        </select>

        <input
          type="number"
          name="balance"
          placeholder="Initial Balance"
          value={form.balance}
          onChange={handleChange}
          className="p-2 bg-gray-800 rounded border border-gray-600"
        />

        <select
          name="branch"
          value={form.branch}
          onChange={handleChange}
          className="p-2 bg-gray-800 rounded border border-gray-600"
        >
          <option>Main Branch</option>
          <option>Mumbai Central</option>
          <option>Delhi Connaught</option>
        </select>

        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className="p-2 bg-gray-800 rounded border border-gray-600"
        >
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {/* 🚀 BUTTON */}
      <button
        onClick={handleSubmit}
        className="mt-6 bg-teal-500 px-6 py-3 rounded-lg text-lg"
      >
        Create Account
      </button>
    </div>
    </Layout>
  );
};

export default CreateAccount;