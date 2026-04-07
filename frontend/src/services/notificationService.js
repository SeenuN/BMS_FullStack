import API from "./api";

export const getNotifications = async (userId) => {
  const res = await API.get(`/notifications/user/${userId}`);
  return res.data;
};

export const getUnreadCount = async (userId) => {
  const res = await API.get(`/notifications/user/${userId}/unread-count`);
  return res.data.count;
};

export const markAllRead = async (userId) => {
  await API.put(`/notifications/user/${userId}/mark-all-read`);
};

export const markOneRead = async (notificationId) => {
  await API.put(`/notifications/${notificationId}/read`);
};
