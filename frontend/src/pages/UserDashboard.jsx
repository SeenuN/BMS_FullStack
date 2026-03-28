function UserDashboard() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">User Dashboard 💰</h1>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-blue-500 text-white p-5 rounded-lg">
          Balance: ₹50,000
        </div>

        <div className="bg-green-500 text-white p-5 rounded-lg">
          Transfer Money
        </div>

        <div className="bg-purple-500 text-white p-5 rounded-lg">
          Transactions
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;