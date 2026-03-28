function UserDashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">User Dashboard 👤</h1>

      {/* 📊 User Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">

        <div className="bg-blue-500 text-white p-5 rounded-xl shadow">
          <h2>Balance</h2>
          <p className="text-2xl font-bold mt-2">₹50,000</p>
        </div>

        <div className="bg-green-500 text-white p-5 rounded-xl shadow">
          <h2>Accounts</h2>
          <p className="text-2xl font-bold mt-2">2</p>
        </div>

        <div className="bg-purple-500 text-white p-5 rounded-xl shadow">
          <h2>Beneficiaries</h2>
          <p className="text-2xl font-bold mt-2">5</p>
        </div>
      </div>

      {/* 📜 Recent Transactions */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">My Transactions</h2>

        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="py-2">Type</th>
              <th>Amount</th>
              <th>Balance</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            <tr className="border-b">
              <td className="text-green-600">Deposit</td>
              <td>₹5000</td>
              <td>₹50,000</td>
              <td>2026-03-28</td>
            </tr>

            <tr>
              <td className="text-red-600">Withdraw</td>
              <td>₹2000</td>
              <td>₹48,000</td>
              <td>2026-03-27</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UserDashboard;