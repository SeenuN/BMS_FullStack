function AdminDashboard() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard 👨‍💼</h1>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-red-500 text-white p-5 rounded-lg">
          Manage Users
        </div>

        <div className="bg-yellow-500 text-white p-5 rounded-lg">
          View Transactions
        </div>

        <div className="bg-gray-700 text-white p-5 rounded-lg">
          System Settings
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;