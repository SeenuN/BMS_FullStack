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

// 🔑 Send Reset OTP
export const sendResetOtp = async (email) => {
  const response = await API.post("/users/forgot-password", { email });
  return response.data;
};

// 🔓 Reset Password
export const resetPassword = async (email, otp, newPassword) => {
  const response = await API.post("/users/reset-password", { email, otp, newPassword });
  return response.data;
};