import API from "./api";

// 🔥 Get all accounts (Admin)
  export const getAllAccounts = async () => {
  const res = await API.get("/accounts");
  return res.data;
};

export const freezeAccount = async (accountNumber) => {
  const res = await API.put("/accounts/freeze", null, { params: { accountNumber } });
  return res.data;
};

export const unfreezeAccount = async (accountNumber) => {
  const res = await API.put("/accounts/unfreeze", null, { params: { accountNumber } });
  return res.data;
};

export const closeAccount = async (accountNumber) => {
  const res = await API.put("/accounts/close", null, { params: { accountNumber } });
  return res.data;
};

export const updateAccount = async (accountNumber, { accountType, branch, status }) => {
  const res = await API.put("/accounts/update", null, {
    params: { accountNumber, accountType, branch, status }
  });
  return res.data;
};

export const createAccount = async (userId, accountType, branch, balance) => {
  const res = await API.post("/accounts/create", null, {
    params: { userId, accountType, branch, balance }
  });
  return res.data;
};
