import { useState, useEffect } from "react";
import { loginUser } from "../services/authService";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [remember, setRemember] = useState(false);

  // 🔐 Prevent access to login if already logged in
  useEffect(() => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");

    if (token) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const handleLogin = async () => {
    setError("");

    if (!email || !password) {
      setError("Please fill all fields");
      return;
    }

    try {
      const res = await loginUser({
        email: email.trim(),
        password: password.trim(),
      });

      console.log("LOGIN RESPONSE:", res);

      // 🔥 Clear old auth data only
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("role");

      // ✅ Store token & role
      if (res.token && res.role) {
        if (remember) {
          localStorage.setItem("token", res.token);
          localStorage.setItem("role", res.role);
        } else {
          sessionStorage.setItem("token", res.token);
          sessionStorage.setItem("role", res.role);
        }

        // 🔁 Replace history (no back to login)
        navigate("/dashboard", { replace: true });
      } else {
        setError(res.message || "Login failed");
      }

    } catch (err) {
      console.log(err);
      setError(err.response?.data || "Invalid email or password");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-blue-500 to-purple-600">
      
      <div className="bg-white p-8 rounded-2xl shadow-xl w-96">

        {/* 🏦 Logo */}
        <h1 className="text-center text-2xl font-bold text-blue-600 mb-2">
          💳 MyBank
        </h1>

        <h2 className="text-xl font-semibold text-center mb-6 text-gray-700">
          Sign in to your account
        </h2>

        {/* ❗ Error Message */}
        {error && (
          <p className="bg-red-100 text-red-600 p-2 mb-4 rounded text-sm text-center">
            {error}
          </p>
        )}

        {/* 📧 Email */}
        <input
          type="email"
          placeholder="Email"
          className="w-full border p-3 mb-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* 🔑 Password */}
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full border p-3 mb-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            onChange={(e) => setPassword(e.target.value)}
          />

          <span
            className="absolute right-3 top-3 cursor-pointer text-gray-500"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "🙈" : "👁"}
          </span>
        </div>

        {/* 🔐 Remember me */}
        <div className="flex items-center justify-between mb-4 text-sm">
          <label>
            <input
              type="checkbox"
              className="mr-2"
              onChange={(e) => setRemember(e.target.checked)}
            />
            Remember me
          </label>

          <span className="text-blue-500 cursor-pointer hover:underline">
            Forgot password?
          </span>
        </div>

        {/* 🔘 Login Button */}
        <button
          type="button"
          className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition"
          onClick={handleLogin}
        >
          Login
        </button>

        {/* 🔁 Register */}
        <p className="text-center mt-4 text-gray-600">
          Don’t have an account?{" "}
          <span
            className="text-blue-500 cursor-pointer hover:underline"
            onClick={() => navigate("/register")}
          >
            Register
          </span>
        </p>
      </div>
    </div>
  );
}

export default Login;