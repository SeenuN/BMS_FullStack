import Layout from "../components/Layout";

function Users() {
  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Users</h1>

      <div className="bg-white p-6 rounded-xl shadow">

        <button className="mb-4 bg-green-500 text-white px-4 py-2 rounded">
          Add User
        </button>

        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>Seenu</td>
              <td>admin@gmail.com</td>
              <td>ADMIN</td>
              <td className="text-green-600">Active</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

export default Users;