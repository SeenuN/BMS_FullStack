import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

const getToken = () => {
  return localStorage.getItem("token") || sessionStorage.getItem("token");
};

// Utility to decode JWT and evaluate token expiration
const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );
    const payload = JSON.parse(jsonPayload);
    if (!payload.exp) return false;
    return payload.exp * 1000 < Date.now();
  } catch (e) {
    return true; // Assume expired on parsing error
  }
};

const getTokenExpiration = (token) => {
  if (!token) return null;
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );
    return JSON.parse(jsonPayload).exp * 1000;
  } catch (e) {
    return null;
  }
};

function ProtectedRoute({ children }) {
  const [isAuth, setIsAuth] = useState(() => {
    const token = getToken();
    return token && !isTokenExpired(token);
  });

  useEffect(() => {
    const token = getToken();
    
    const handleLogout = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("role");
      window.location.href = "/login?session_expired=true";
    };

    if (!token) {
      setIsAuth(false);
      return;
    }

    if (isTokenExpired(token)) {
      handleLogout();
      return;
    }

    const expTime = getTokenExpiration(token);
    if (expTime) {
      const timeRemaining = expTime - Date.now();
      // Setup timeout to trigger logout precisely when the token expires
      const timeoutId = setTimeout(() => {
        handleLogout();
      }, timeRemaining);
      
      return () => clearTimeout(timeoutId);
    }
  }, []);

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;