import API from "./api";

// 📱 Get SMS history for logged-in user
export const getSmsHistory = async () => {
  const res = await API.get("/sms/history");
  return res.data;
};

// 📱 Admin: Get all SMS logs
export const getAllSmsHistory = async () => {
  const res = await API.get("/sms/history/all");
  return res.data;
};

// ⚙️ Get SMS preferences
export const getSmsPreferences = async () => {
  const res = await API.get("/sms/preferences");
  return res.data;
};

// ⚙️ Update SMS preferences
export const updateSmsPreferences = async (preferences) => {
  const res = await API.put("/sms/preferences", preferences);
  return res.data;
};
