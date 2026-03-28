import API from "./api";

// 🔐 Login API
export const loginUser = async (data) => {
  const response = await API.post("/users/login", data);
  return response.data;
};

// 📝 Register API
export const registerUser = async (data) => {
  const response = await API.post("/users/register", data);
  return response.data;
};