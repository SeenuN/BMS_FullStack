import Layout from "../components/Layout";

function AuditLogs() {
  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Audit Logs</h1>

      <div className="bg-white p-6 rounded-xl shadow">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th>User</th>
              <th>Action</th>
              <th>IP</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>Seenu</td>
              <td>Login</td>
              <td>127.0.0.1</td>
              <td>2026-03-28</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

export default AuditLogs;