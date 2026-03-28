function AdminDashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard 👨‍💼</h1>

      {/* 📊 Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">

        <div className="bg-blue-500 text-white p-5 rounded-xl shadow">
          <h2>Total Users</h2>
          <p className="text-2xl font-bold mt-2">120</p>
        </div>

        <div className="bg-green-500 text-white p-5 rounded-xl shadow">
          <h2>Total Accounts</h2>
          <p className="text-2xl font-bold mt-2">85</p>
        </div>

        <div className="bg-yellow-500 text-white p-5 rounded-xl shadow">
          <h2>Total Transactions</h2>
          <p className="text-2xl font-bold mt-2">560</p>
        </div>

        <div className="bg-red-500 text-white p-5 rounded-xl shadow">
          <h2>Active Users</h2>
          <p className="text-2xl font-bold mt-2">100</p>
        </div>
      </div>

      {/* 📜 Recent Activity */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">Recent Transactions</h2>

        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="py-2">User</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            <tr className="border-b">
              <td className="py-2">Seenu</td>
              <td className="text-green-600">Deposit</td>
              <td>₹5000</td>
              <td>2026-03-28</td>
            </tr>

            <tr className="border-b">
              <td className="py-2">Aravind</td>
              <td className="text-red-600">Withdraw</td>
              <td>₹2000</td>
              <td>2026-03-27</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminDashboard;