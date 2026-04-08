import API from "./api";

export const getAllBranches = async () => {
  const res = await API.get("/branches");
  return res.data; // Array of { id, branchName, branchCode, location, status }
};
