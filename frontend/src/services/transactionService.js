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