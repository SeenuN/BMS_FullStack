import { Navigate } from "react-router-dom";

const getToken = () => {
  return localStorage.getItem("token") || sessionStorage.getItem("token");
};

function ProtectedRoute({ children }) {
  return getToken() ? children : <Navigate to="/login" />;
}

export default ProtectedRoute;