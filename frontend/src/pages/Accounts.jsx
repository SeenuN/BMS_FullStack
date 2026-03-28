import Layout from "../components/Layout";

function Accounts() {
  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Accounts</h1>

      <div className="bg-white p-6 rounded-xl shadow">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th>Account No</th>
              <th>Type</th>
              <th>Balance</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>1234567890</td>
              <td>Savings</td>
              <td>₹50,000</td>
              <td className="text-green-600">Active</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

export default Accounts;