import API from "./api";

export const getTransactions = async (params, role) => {

  // ✅ ADMIN → get all transactions
  if (role === "ADMIN") {
    const res = await API.get("/transactions", { params });
    return res.data;
  }

  // ✅ USER → get own transactions
  const { accountNumber, page, size } = params;

  // 🔥 VALIDATION (IMPORTANT)
  if (!accountNumber) {
    throw new Error("Account number is required for user transactions");
  }

  const res = await API.get("/transactions/statement", {
    params: {
      accountNumber,
      page,
      size
    }
  });

  return res.data;
};


// ✅ DEPOSIT
export const deposit = async (accountNumber, amount) => {
  const res = await API.post("/transactions/deposit", null, {
    params: { accountNumber, amount },
  });
  return res.data;
};


// ✅ WITHDRAW
export const withdraw = async (accountNumber, amount) => {
  const res = await API.post("/transactions/withdraw", null, {
    params: { accountNumber, amount },
  });
  return res.data;
};

// ✅ SPENDING INSIGHTS
export const getSpendingInsights = async () => {
  const res = await API.get("/transactions/insights");
  return res.data;
};