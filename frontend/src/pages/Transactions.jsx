import Layout from "../components/Layout";

function Transactions() {
  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Transactions</h1>

      <div className="bg-white p-6 rounded-xl shadow">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th>Date</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Balance</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>2026-03-28</td>
              <td className="text-green-600">Deposit</td>
              <td>₹5000</td>
              <td>₹50,000</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

export default Transactions;