import Layout from "../components/Layout";

function Transfer() {
  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Transfer Money</h1>

      <div className="bg-white p-6 rounded-xl shadow max-w-md">

        <input
          type="text"
          placeholder="Account Number"
          className="w-full border p-3 mb-3 rounded"
        />

        <input
          type="number"
          placeholder="Amount"
          className="w-full border p-3 mb-3 rounded"
        />

        <input
          type="text"
          placeholder="Description"
          className="w-full border p-3 mb-3 rounded"
        />

        <button className="w-full bg-blue-500 text-white py-3 rounded">
          Transfer
        </button>
      </div>
    </Layout>
  );
}

export default Transfer;