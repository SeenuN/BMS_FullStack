import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import API from "../services/api";

function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const size = 20;

  useEffect(() => {
    fetchLogs();
  }, [page, search]);

  const fetchLogs = async () => {
    try {
      const res = await API.get("/audit-logs", {
        params: { page: page - 1, size, search: search || undefined },
      });
      const data = res.data;
      if (data?.content) {
        setLogs(data.content);
        setTotalPages(data.totalPages || 1);
      } else if (Array.isArray(data)) {
        setLogs(data);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Audit log fetch error:", err);
    }
  };

  const handleSearch = () => {
    setSearch(searchInput);
    setPage(1);
  };

  const actionColor = (action = "") => {
    if (action.includes("LOGIN")) return "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400";
    if (action.includes("LOGOUT")) return "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400";
    if (action.includes("DEPOSIT") || action.includes("CREDIT") || action.includes("APPROVE"))
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400";
    if (action.includes("TRANSFER") || action.includes("WITHDRAW"))
      return "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400";
    if (action.includes("FREEZE") || action.includes("CLOSE") || action.includes("REJECT") || action.includes("DELETE"))
      return "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400";
    return "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400";
  };

  const statusColor = (status = "") =>
    status === "SUCCESS"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400"
      : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400";

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Audit Logs</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Full activity trail — every action recorded</p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#182235] p-4 rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 mb-5 flex flex-wrap items-center gap-3 transition-colors">
        <div className="flex-1 min-w-[200px] relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          <input
            type="text"
            placeholder="Search by username..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="w-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded p-2 pl-9 text-sm focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors text-gray-700 dark:text-gray-300"
          />
        </div>
        <button
          onClick={handleSearch}
          className="bg-teal-600 dark:bg-[#19a572] hover:bg-teal-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors"
        >
          Search
        </button>
        {search && (
          <button
            onClick={() => { setSearch(""); setSearchInput(""); setPage(1); }}
            className="border border-gray-200 dark:border-gray-600 px-4 py-2 rounded text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#182235] rounded-xl shadow-sm dark:shadow-none border border-gray-100 dark:border-gray-700/50 overflow-hidden transition-colors">
        <table className="w-full text-left text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">
          <thead className="bg-[#f8fafc] dark:bg-[#0f172a]/50 text-gray-600 dark:text-gray-400 font-semibold border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Username</th>
              <th className="py-3 px-4 text-center">Action</th>
              <th className="py-3 px-4">Entity</th>
              <th className="py-3 px-4">Description</th>
              <th className="py-3 px-4">IP Address</th>
              <th className="py-3 px-4 text-center">Status</th>
              <th className="py-3 px-4">Date & Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {logs.length > 0 ? (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-[#1e293b] transition-colors">
                  <td className="py-3 px-4 text-gray-400 text-xs">#{log.id}</td>
                  <td className="py-3 px-4 font-medium">{log.username}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold tracking-wider ${actionColor(log.action)}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400">
                    {log.entityType}{log.entityId ? ` #${log.entityId}` : ""}
                  </td>
                  <td className="py-3 px-4 truncate max-w-[200px] text-gray-500 dark:text-gray-400">
                    {log.description}
                  </td>
                  <td className="py-3 px-4 text-gray-400 font-mono text-xs">
                    {log.ipAddress || "—"}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${statusColor(log.status)}`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-400">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString("en-IN") : "—"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="py-12 text-center text-gray-400">
                  {search ? "No logs found for that search." : "No audit logs yet."}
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

          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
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
          ))}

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

export default AuditLogs;
