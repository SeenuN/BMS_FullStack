import API from "./api";

export const getBeneficiariesByUser = async (userId) => {
  const response = await API.get(`/beneficiaries/user/${userId}`);
  return response.data;
};

export const addBeneficiary = async (beneficiaryData) => {
  const response = await API.post("/beneficiaries/add", beneficiaryData);
  return response.data;
};

export const updateBeneficiary = async (id, beneficiaryData) => {
  const response = await API.put(`/beneficiaries/update/${id}`, beneficiaryData);
  return response.data;
};

export const deleteBeneficiary = async (id) => {
  const response = await API.delete(`/beneficiaries/delete/${id}`);
  return response.data;
};
