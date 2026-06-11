import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { getBeneficiariesByUser, addBeneficiary, updateBeneficiary, deleteBeneficiary } from "../services/beneficiaryService";

// Backend-driven Beneficiaries


function Beneficiaries() {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [storedUser, setStoredUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    name: "",
    accountNumber: "",
    bankName: "",
    ifscCode: "",
    nickname: "",
  });
  const [successMsg, setSuccessMsg] = useState("");

  const fetchBeneficiaries = async (uId) => {
    try {
      if (!uId) return;
      const data = await getBeneficiariesByUser(uId);
      setBeneficiaries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load beneficiaries", err);
    }
  };

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    let currentUser = null;
    try { currentUser = userStr ? JSON.parse(userStr) : null; } catch(e) {}
    setStoredUser(currentUser);

    if (currentUser?.id) {
        fetchBeneficiaries(currentUser.id);
    }
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    if (!form.name || !form.accountNumber || !form.bankName) {
      alert("Name, Account Number and Bank Name are required.");
      return;
    }

    try {
      if (editId !== null) {
        await updateBeneficiary(editId, form);
        setSuccessMsg("Beneficiary updated successfully!");
      } else {
        const payload = { ...form, userId: storedUser?.id };
        await addBeneficiary(payload);
        setSuccessMsg("Beneficiary added successfully!");
      }

      await fetchBeneficiaries(storedUser?.id);
      
      setForm({ name: "", accountNumber: "", bankName: "", ifscCode: "", nickname: "" });
      setEditId(null);
      setShowForm(false);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
      alert("Error saving beneficiary.");
    }
  };

  const handleEdit = (b) => {
    setForm(b);
    setEditId(b.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this beneficiary?")) return;
    try {
      await deleteBeneficiary(id);
      await fetchBeneficiaries(storedUser?.id);
    } catch (err) {
      console.error(err);
      alert("Error deleting beneficiary.");
    }
  };

  const filtered = beneficiaries.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.accountNumber.includes(search) ||
      b.bankName.toLowerCase().includes(search.toLowerCase())
  );

  const initials = (name) =>
    name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const bankColor = (bank = "") => {
    const b = bank.toLowerCase();
    if (b.includes("sbi")) return "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400";
    if (b.includes("hdfc")) return "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400";
    if (b.includes("icici")) return "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400";
    if (b.includes("axis")) return "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400";
    return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Beneficiaries</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Manage your saved payees</p>
      </div>

      {/* Success */}
      {successMsg && (
        <div className="mb-4 flex items-center gap-2 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 rounded-xl p-3 text-sm">
          ✅ {successMsg}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          <input
            type="text"
            placeholder="Search by name, account, bank..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded-lg p-2 pl-9 text-sm focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors text-gray-700 dark:text-gray-300"
          />
        </div>
        <button
          onClick={() => { setShowForm(true); setEditId(null); setForm({ name: "", accountNumber: "", bankName: "", ifscCode: "", nickname: "" }); }}
          className="bg-teal-600 dark:bg-[#19a572] hover:bg-teal-700 dark:hover:bg-emerald-600 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors"
        >
          + Add Beneficiary
        </button>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="bg-white dark:bg-[#182235] rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm dark:shadow-none p-6 mb-6">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
            {editId ? "Edit Beneficiary" : "Add New Beneficiary"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { name: "name", placeholder: "Full Name *" },
              { name: "accountNumber", placeholder: "Account Number *" },
              { name: "bankName", placeholder: "Bank Name *" },
              { name: "ifscCode", placeholder: "IFSC Code" },
              { name: "nickname", placeholder: "Nickname (optional)" },
            ].map((f) => (
              <input
                key={f.name}
                name={f.name}
                placeholder={f.placeholder}
                value={form[f.name]}
                onChange={handleChange}
                className="bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
              />
            ))}
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button
              onClick={() => { setShowForm(false); setEditId(null); }}
              className="border border-gray-200 dark:border-gray-600 px-4 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="bg-teal-600 dark:bg-[#19a572] hover:bg-teal-700 dark:hover:bg-emerald-600 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              {editId ? "Update" : "Save Beneficiary"}
            </button>
          </div>
        </div>
      )}

      {/* Cards Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="bg-white dark:bg-[#182235] rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm dark:shadow-none p-5 flex flex-col gap-3 transition-colors hover:border-teal-200 dark:hover:border-[#19a572]/40"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-teal-100 dark:bg-[#19a572]/15 text-teal-700 dark:text-[#19a572] flex items-center justify-center font-bold text-sm shrink-0">
                  {initials(b.name)}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                    {b.name}
                    {b.nickname && (
                      <span className="ml-1.5 text-xs font-normal text-gray-400">({b.nickname})</span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{b.accountNumber}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className={`px-2 py-1 rounded-full font-semibold ${bankColor(b.bankName)}`}>
                  {b.bankName}
                </span>
                {b.ifscCode && (
                  <span className="text-gray-400 font-mono">{b.ifscCode}</span>
                )}
              </div>

              <div className="flex gap-2 pt-1 border-t border-gray-100 dark:border-gray-700/50">
                <a
                  href={`/transfer?to=${b.accountNumber}`}
                  className="flex-1 text-center text-xs font-medium bg-teal-50 dark:bg-[#19a572]/10 text-teal-700 dark:text-[#19a572] hover:bg-teal-100 dark:hover:bg-[#19a572]/20 py-1.5 rounded-lg transition-colors"
                >
                  Send Money
                </a>
                <button
                  onClick={() => handleEdit(b)}
                  className="flex-1 text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50 py-1.5 rounded-lg transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(b.id)}
                  className="flex-1 text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 py-1.5 rounded-lg transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#182235] rounded-xl border border-gray-100 dark:border-gray-700/50 py-16 text-center transition-colors">
          <p className="text-4xl mb-3">👥</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {search ? "No beneficiaries found." : "No beneficiaries added yet."}
          </p>
          {!search && (
            <button
              onClick={() => setShowForm(true)}
              className="mt-3 text-sm text-teal-600 dark:text-[#19a572] hover:underline"
            >
              Add your first beneficiary
            </button>
          )}
        </div>
      )}
    </Layout>
  );
}

export default Beneficiaries;
