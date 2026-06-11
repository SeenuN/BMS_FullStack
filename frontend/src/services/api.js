import axios from "axios";

const API = axios.create({
  baseURL: "http://13.127.107.133:8080/api",
  // baseURL: "http://localhost:8080/api",
});

// 🔐 Attach JWT token automatically
API.interceptors.request.use((req) => {
  const token =
    localStorage.getItem("token") || sessionStorage.getItem("token");

  console.log("TOKEN SENT:", token);
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }

  return req;
});

// 🔓 Handle Unauthorized Errors Globally
API.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // Don't redirect for login attempts — let the login page handle its own errors
      const requestUrl = error.config?.url || "";
      if (!requestUrl.includes("/users/login")) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("role");
        window.location.href = "/login?session_expired=true";
      }
    }
    return Promise.reject(error);
  }
);

export default API;