import Layout from "../components/Layout";

function Beneficiaries() {
  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Beneficiaries</h1>

      <div className="bg-white p-6 rounded-xl shadow">

        <button className="mb-4 bg-blue-500 text-white px-4 py-2 rounded">
          Add Beneficiary
        </button>

        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th>Name</th>
              <th>Account</th>
              <th>Bank</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>Aravind</td>
              <td>9876543210</td>
              <td>SBI</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

export default Beneficiaries;