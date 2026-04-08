import API from "./api";

export const getTransactions = async (params, role) => {

  if (role === "ADMIN") {
    const res = await API.get("/transactions", { params });
    return res.data;
  } else {
    const res = await API.get("/transactions/statement", {
      params: {
        accountNumber: params.accountNumber,
        page: params.page,
        size: params.size,
      },
    });
    return res.data;
  }
};

export const deposit = async (accountNumber, amount) => {
  const res = await API.post("/transactions/deposit", null, {
    params: { accountNumber, amount },
  });
  return res.data;
};

export const withdraw = async (accountNumber, amount) => {
  const res = await API.post("/transactions/withdraw", null, {
    params: { accountNumber, amount },
  });
  return res.data;
};