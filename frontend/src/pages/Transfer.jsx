import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import API from "../services/api";
import { v4 as uuidv4 } from "uuid";
import { getAllAccounts } from "../services/accountService";
import { getBeneficiariesByUser } from "../services/beneficiaryService";

function Transfer() {
  const [form, setForm] = useState({
    fromAccountNumber: "",
    toAccountNumber: "",
    amount: "",
    description: "",
  });
  const [status, setStatus] = useState(null); // null | "loading" | "success" | "error"
  const [message, setMessage] = useState("");
  const [userAccounts, setUserAccounts] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const role = localStorage.getItem("role") || sessionStorage.getItem("role");
        const userStr = localStorage.getItem("user") || sessionStorage.getItem("user");
        let storedUser = null;
        try { storedUser = userStr ? JSON.parse(userStr) : null; } catch (e) {}

        if (role === "USER" && storedUser?.name) {
          const accountsData = await getAllAccounts();
          let arr = Array.isArray(accountsData) ? accountsData : accountsData?.content || [];
          arr = arr.filter(a => a.userName === storedUser.name);
          setUserAccounts(arr);

          if (arr.length > 0) {
            setForm(f => ({ ...f, fromAccountNumber: arr[0].accountNumber }));
          }

          if (storedUser.id) {
            try {
              const bData = await getBeneficiariesByUser(storedUser.id);
              setBeneficiaries(Array.isArray(bData) ? bData : []);
            } catch(e) {
              console.error("Error loading beneficiaries from API", e);
            }
          }
        }
      } catch (err) {
        console.error("Error loading transfer data", err);
      }
    };
    loadData();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleTransfer = async () => {
    if (!form.fromAccountNumber || !form.toAccountNumber || !form.amount) {
      setStatus("error");
      setMessage("Please fill all required fields.");
      return;
    }
    if (parseFloat(form.amount) <= 0) {
      setStatus("error");
      setMessage("Amount must be greater than 0.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const idempotencyKey = uuidv4();
      const res = await API.post(
        "/transactions/transfer",
        null,
        {
          params: {
            fromAccountNumber: form.fromAccountNumber,
            toAccountNumber: form.toAccountNumber,
            amount: form.amount,
          },
          headers: { "Idempotency-Key": idempotencyKey },
        }
      );
      setStatus("success");
      setMessage(res.data || "Transfer successful!");
      setForm({ fromAccountNumber: "", toAccountNumber: "", amount: "", description: "" });
    } catch (err) {
      setStatus("error");
      setMessage(err.response?.data || "Transfer failed. Please try again.");
    }
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transfer Money</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Send funds between accounts securely</p>
      </div>

      <div className="max-w-xl">
        {/* Status Alert */}
        {status === "success" && (
          <div className="mb-4 flex items-center gap-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 rounded-xl p-4 text-sm">
            <span className="text-xl">✅</span>
            <span>{message}</span>
          </div>
        )}
        {status === "error" && (
          <div className="mb-4 flex items-center gap-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400 rounded-xl p-4 text-sm">
            <span className="text-xl">❌</span>
            <span>{message}</span>
          </div>
        )}

        <div className="bg-white dark:bg-[#182235] rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm dark:shadow-none p-6 space-y-4">

          {/* From */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">
              From Account Number
            </label>
            {userAccounts.length > 0 ? (
               <select
                 name="fromAccountNumber"
                 value={form.fromAccountNumber}
                 onChange={handleChange}
                 className="w-full bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
               >
                 {userAccounts.map(a => (
                   <option key={a.accountNumber} value={a.accountNumber}>
                     {a.accountNumber} (Balance: ₹{a.balance})
                   </option>
                 ))}
               </select>
            ) : (
               <input
                 name="fromAccountNumber"
                 value={form.fromAccountNumber}
                 onChange={handleChange}
                 placeholder="e.g. a1b2c3d4e5f6"
                 className="w-full bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
               />
            )}
          </div>

          {/* Arrow divider */}
          <div className="flex items-center justify-center">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
            <div className="mx-4 w-9 h-9 rounded-full bg-teal-50 dark:bg-[#19a572]/10 border border-teal-200 dark:border-[#19a572]/30 flex items-center justify-center text-teal-600 dark:text-[#19a572] text-lg">
              ↓
            </div>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
          </div>

          {/* To */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">
              To Account Number
            </label>
            {beneficiaries.length > 0 ? (
               <select
                 name="toAccountNumber"
                 value={form.toAccountNumber}
                 onChange={handleChange}
                 className="w-full bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
               >
                 <option value="" disabled>Select a Beneficiary...</option>
                 {beneficiaries.map(b => (
                   <option key={b.id} value={b.accountNumber}>
                     {b.name} ({b.accountNumber}) - {b.bankName}
                   </option>
                 ))}
               </select>
            ) : (
               <input
                 name="toAccountNumber"
                 value={form.toAccountNumber}
                 onChange={handleChange}
                 placeholder="e.g. f6e5d4c3b2a1"
                 className="w-full bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
               />
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">
              Amount (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 font-medium">₹</span>
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                placeholder="0.00"
                min="1"
                className="w-full bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded-lg p-3 pl-7 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
              />
            </div>
          </div>

          {/* Description (optional) */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">
              Description <span className="font-normal normal-case">(optional)</span>
            </label>
            <input
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="e.g. Rent payment"
              className="w-full bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-teal-500 dark:focus:border-[#19a572] transition-colors"
            />
          </div>

          {/* Limits info */}
          <div className="bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 rounded-lg p-3 text-xs text-amber-700 dark:text-amber-400 space-y-1">
            <div className="font-semibold mb-1">Transfer Limits</div>
            <div className="flex justify-between"><span>Per transaction</span><span className="font-medium">₹50,000</span></div>
            <div className="flex justify-between"><span>Daily limit</span><span className="font-medium">₹2,00,000</span></div>
            <div className="flex justify-between"><span>Rate limit</span><span className="font-medium">5 transfers / minute</span></div>
          </div>

          <button
            onClick={handleTransfer}
            disabled={status === "loading"}
            className="w-full bg-teal-600 dark:bg-[#19a572] hover:bg-teal-700 dark:hover:bg-emerald-600 disabled:opacity-60 text-white font-semibold py-3 rounded-lg transition-colors text-sm"
          >
            {status === "loading" ? "Processing..." : "Transfer Now"}
          </button>
        </div>
      </div>
    </Layout>
  );
}

export default Transfer;
