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
  
  const totalPages = Math.ceil(users.length / size) || 1;
  const currentUsers = users.slice((page - 1) * size, page * size);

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
  }, [page]); // Add page dependency, even if API doesn't support it yet.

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
    if (editingId) {
      await updateUser(editingId, form);
    } else {
      await createUser(form);
    }

    setForm({ name: "", email: "", phone: "", password: "", roleId: 2, status: "Active" });
    setEditingId(null);
    fetchUsers();
  };

  const handleEdit = (user) => {
    setForm(user);
    setEditingId(user.id);
  };

  const handleDelete = async (id) => {
    await deleteUser(id);
    fetchUsers();
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Users</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Manage system users and roles</p>
      </div>

      {/* 📝 Form */}
      <div className="bg-white dark:bg-[#182235] p-6 rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 mb-6 transition-colors">
        <h2 className="mb-4 font-semibold text-gray-700 dark:text-gray-300 text-sm">
          {editingId ? "Edit User" : "Add New User"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700 dark:text-gray-300">
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700/50 p-2.5 rounded focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
          />

          <input
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700/50 p-2.5 rounded focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
          />

          <input
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700/50 p-2.5 rounded focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
          />

          <div className="flex gap-4">
            <div className="flex items-center gap-2 bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700/50 p-2.5 rounded flex-1 transition-colors">
              <span className="text-gray-500 shrink-0">Status</span>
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
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                className="bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700/50 p-2.5 rounded flex-1 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
              />
            )}
            
            <div className="flex items-center gap-2 bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700/50 p-2.5 rounded flex-1 transition-colors">
              <span className="text-gray-500 shrink-0">Role</span>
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

        <div className="flex justify-end mt-4">
          <button
            onClick={handleSubmit}
            className="bg-teal-600 dark:bg-[#19a572] hover:bg-teal-700 dark:hover:bg-emerald-600 text-white font-medium px-6 py-2 rounded transition-colors text-sm"
          >
            {editingId ? "Update User" : "Create User"}
          </button>
        </div>
      </div>

      {/* 🔍 Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 text-sm mt-8">
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">🔍</span>
            <input 
              type="text" 
              placeholder="Search by name/email/phone" 
              className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 rounded pl-8 pr-3 py-2 w-full focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
            />
          </div>
          <select className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 rounded px-3 py-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors">
            <option>Role</option>
            <option>ADMIN</option>
            <option>USER</option>
          </select>
          <select className="bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 rounded px-3 py-2 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors">
            <option>Status</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>
        <button className="border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded px-4 py-2 text-gray-600 dark:text-gray-300 font-medium transition-colors bg-white dark:bg-transparent shadow-sm dark:shadow-none">
          Export CSV
        </button>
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
                  <td className="py-3 px-4">{`U${String(u.id).padStart(3, '0')}`}</td>
                  <td className="py-3 px-4 font-medium">{u.name}</td>
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{u.email}</td>
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{u.phone}</td>
                  <td className="py-3 px-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${u.roleId === 1 ? "bg-emerald-100 text-teal-700 dark:bg-green-500/20 dark:text-[#19a572]" : "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400"}`}>
                      {u.roleId === 1 ? "ADMIN" : "USER"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="bg-emerald-500 dark:bg-[#19a572] text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      {u.status || "ACTIVE"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-400">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}</td>
                  <td className="py-3 px-4 text-center text-teal-600 dark:text-[#19a572] text-xs">
                    <span className="hover:text-emerald-500 dark:hover:text-emerald-400 cursor-pointer" onClick={() => handleEdit(u)}>Edit</span>
                    <span className="mx-2 text-gray-300 dark:text-gray-600">|</span>
                    <span className="hover:text-red-500 dark:hover:text-red-400 cursor-pointer text-gray-400" onClick={() => handleDelete(u.id)}>Delete</span>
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

export default Users;