import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../services/userService";

function Users() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const size = 10;

  // Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Applied (only on Search click)
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedRole, setAppliedRole] = useState("All");
  const [appliedStatus, setAppliedStatus] = useState("All");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    roleId: 2,
    status: "Active",
  });
  const [editingId, setEditingId] = useState(null);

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

  const handleSubmit = async () => {
    if (!form.name || !form.email) {
      alert("Name and Email are required.");
      return;
    }
    try {
      if (editingId) {
        await updateUser(editingId, form);
      } else {
        await createUser(form);
      }
      setForm({ name: "", email: "", phone: "", password: "", roleId: 2, status: "Active" });
      setEditingId(null);
      fetchUsers();
    } catch (err) {
      alert("Error saving user.");
      console.error(err);
    }
  };

  const handleEdit = (user) => {
    setForm(user);
    setEditingId(user.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete user "${name}"?\n\nThis will also delete all their accounts and transactions permanently.`
    );
    if (!confirmed) return;
    try {
      await deleteUser(id);
      fetchUsers();
    } catch (err) {
      alert("Error deleting user.");
      console.error(err);
    }
  };

  const handleSearch = () => {
    setAppliedSearch(searchTerm);
    setAppliedRole(roleFilter);
    setAppliedStatus(statusFilter);
    setPage(1);
  };

  const handleClear = () => {
    setSearchTerm("");
    setRoleFilter("All");
    setStatusFilter("All");
    setAppliedSearch("");
    setAppliedRole("All");
    setAppliedStatus("All");
    setPage(1);
  };

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      appliedSearch === "" ||
      u.name?.toLowerCase().includes(appliedSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(appliedSearch.toLowerCase()) ||
      u.phone?.toLowerCase().includes(appliedSearch.toLowerCase());

    const matchRole =
      appliedRole === "All" ||
      (appliedRole === "ADMIN" && u.roleId === 1) ||
      (appliedRole === "USER" && u.roleId !== 1);

    const matchStatus =
      appliedStatus === "All" ||
      u.status?.toLowerCase() === appliedStatus.toLowerCase();

    return matchSearch && matchRole && matchStatus;
  });

  const totalPages = Math.ceil(filteredUsers.length / size) || 1;
  const currentUsers = filteredUsers.slice((page - 1) * size, page * size);

  const getPaginationGroup = () => {
    let p = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) p.push(i);
    } else {
      if (page <= 3) p = [1, 2, 3, 4, "...", totalPages];
      else if (page >= totalPages - 2) p = [1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
      else p = [1, "...", page - 1, page, page + 1, "...", totalPages];
    }
    return p;
  };

  const handleExportCSV = () => {
    if (filteredUsers.length === 0) {
      alert("No data to export.");
      return;
    }
    const headers = ["User ID", "Name", "Email", "Phone", "Role", "Status", "Created Date"];
    const rows = filteredUsers.map((u) => [
      `U${String(u.id).padStart(3, "0")}`,
      u.name || "-",
      u.email || "-",
      u.phone || "-",
      u.roleId === 1 ? "ADMIN" : "USER",
      u.status || "-",
      u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN") : "-",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `users_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const inputClass = "bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700/50 p-2.5 rounded focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors text-gray-800 dark:text-gray-200";

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Users</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Manage system users and roles</p>
      </div>

      {/* 📝 Form */}
      <div className="bg-white dark:bg-[#182235] p-6 rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 mb-6 transition-colors">
        <h2 className="mb-4 font-semibold text-gray-700 dark:text-gray-300 text-sm">
          {editingId ? "✏️ Edit User" : "➕ Add New User"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass}
          />
          <input
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={inputClass}
          />
          <input
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className={inputClass}
          />

          <div className="flex gap-3">
            <div className={`flex items-center gap-2 ${inputClass} flex-1`}>
              <span className="text-gray-500 dark:text-gray-400 shrink-0">Status</span>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="bg-transparent outline-none w-full text-gray-700 dark:text-gray-300"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {!editingId && (
              <input
                placeholder="Password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className={`${inputClass} flex-1`}
              />
            )}

            <div className={`flex items-center gap-2 ${inputClass} flex-1`}>
              <span className="text-gray-500 dark:text-gray-400 shrink-0">Role</span>
              <select
                value={form.roleId === 1 ? "ADMIN" : "USER"}
                onChange={(e) => setForm({ ...form, roleId: e.target.value === "ADMIN" ? 1 : 2 })}
                className="bg-transparent outline-none w-full text-gray-700 dark:text-gray-300"
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-4">
          {editingId && (
            <button
              onClick={() => { setForm({ name: "", email: "", phone: "", password: "", roleId: 2, status: "Active" }); setEditingId(null); }}
              className="border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 font-medium px-4 py-2 rounded transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 text-sm"
            >
              Cancel
            </button>
          )}
          <button
            onClick={handleSubmit}
            className="bg-teal-600 dark:bg-[#19a572] hover:bg-teal-700 dark:hover:bg-emerald-600 text-white font-medium px-6 py-2 rounded transition-colors text-sm"
          >
            {editingId ? "Update User" : "Create User"}
          </button>
        </div>
      </div>

      {/* 🔍 Filters */}
      <div className="bg-white dark:bg-[#182235] p-4 rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 mb-6 flex flex-wrap items-end gap-3 text-sm transition-colors">
        {/* Search */}
        <div className="flex-1 min-w-[200px] relative">
          <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">Search</label>
          <span className="absolute left-3 bottom-[9px] text-gray-400">🔍</span>
          <input
            type="text"
            placeholder="Search by name/email/phone"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="w-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 pl-9 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors text-gray-700 dark:text-gray-300"
          />
        </div>

        {/* Role */}
        <div>
          <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">Role</label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded px-3 py-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors min-w-[100px]"
          >
            <option value="All">All Roles</option>
            <option value="ADMIN">ADMIN</option>
            <option value="USER">USER</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="block text-xs mb-1 text-gray-500 dark:text-gray-400">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded px-3 py-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors min-w-[100px]"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="flex items-end gap-2">
          <button
            onClick={handleSearch}
            className="bg-teal-600 dark:bg-[#19a572] text-white rounded px-4 py-2 hover:bg-teal-700 dark:hover:bg-emerald-600 transition-colors font-medium"
          >
            Search
          </button>
          <button
            onClick={handleClear}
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
        </div>
      </div>

      {/* 📊 Table */}
      <div className="bg-white dark:bg-[#182235] rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 overflow-hidden transition-colors">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-[#f8fafc] dark:bg-[#0f172a]/50 text-gray-600 dark:text-gray-400 font-semibold border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="py-4 px-4">User ID</th>
              <th className="py-4 px-4">Name</th>
              <th className="py-4 px-4">Email</th>
              <th className="py-4 px-4">Phone</th>
              <th className="py-4 px-4">Role</th>
              <th className="py-4 px-4">Status</th>
              <th className="py-4 px-4">Created Date</th>
              <th className="py-4 px-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-gray-700 dark:text-gray-300">
            {currentUsers.length > 0 ? (
              currentUsers.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-[#1e293b] transition-colors">
                  <td className="py-3 px-4">{`U${String(u.id).padStart(3, "0")}`}</td>
                  <td className="py-3 px-4 font-medium">{u.name}</td>
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{u.email}</td>
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{u.phone}</td>
                  <td className="py-3 px-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${u.roleId === 1 ? "bg-emerald-100 text-teal-700 dark:bg-green-500/20 dark:text-[#19a572]" : "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400"}`}>
                      {u.roleId === 1 ? "ADMIN" : "USER"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${u.status?.toLowerCase() === "active" ? "bg-emerald-500 dark:bg-[#19a572] text-white" : "bg-gray-400 text-white"}`}>
                      {u.status || "ACTIVE"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-400">{u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN") : "-"}</td>
                  <td className="py-3 px-4 text-center text-xs">
                    <button
                      onClick={() => handleEdit(u)}
                      className="text-teal-600 dark:text-[#19a572] hover:text-emerald-500 transition-colors px-1"
                    >
                      Edit
                    </button>
                    <span className="mx-1 text-gray-300 dark:text-gray-600">|</span>
                    <button
                      onClick={() => handleDelete(u.id, u.name)}
                      className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors px-1"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="py-8 text-center text-gray-500 dark:text-gray-400">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex justify-end items-center p-4 text-xs font-medium text-gray-500 dark:text-gray-400 gap-1 border-t border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-transparent transition-colors">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 transition-colors"
          >
            Previous
          </button>

          {getPaginationGroup().map((p, index) =>
            p === "..." ? (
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
          )}

          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 transition-colors ml-2"
          >
            Next
          </button>
        </div>
      </div>
    </Layout>
  );
}

export default Users;