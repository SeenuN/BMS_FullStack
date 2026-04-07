import API from "./api";

export const applyLoan = async ({ userId, accountId, amount, tenureMonths, purpose }) => {
  const res = await API.post("/loans/apply", null, {
    params: { userId, accountId, amount, tenureMonths, purpose },
  });
  return res.data;
};

export const approveLoan = async (loanId) => {
  const res = await API.put(`/loans/${loanId}/approve`);
  return res.data;
};

export const rejectLoan = async (loanId) => {
  const res = await API.put(`/loans/${loanId}/reject`);
  return res.data;
};

export const getUserLoans = async (userId) => {
  const res = await API.get(`/loans/user/${userId}`);
  return res.data;
};

export const getAllLoans = async (page = 0, size = 10) => {
  const res = await API.get("/loans", { params: { page, size } });
  return res.data;
};
