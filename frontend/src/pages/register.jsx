import { useState } from "react";
import { registerUser } from "../services/authService";
import { useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async () => {
    setError("");
    setSuccess("");

    // ✅ Validation
    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      setError("Please fill all required fields");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      // ✅ Use authService
      await registerUser({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });

      setSuccess("Registration successful 🎉");

      // Redirect after 1.5 sec
      setTimeout(() => {
        navigate("/");
      }, 1500);

    } catch (err) {
      console.log(err);
      setError(err.response?.data || "Registration failed");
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
          Create your account
        </h2>

        {/* ❗ Error */}
        {error && (
          <p className="bg-red-100 text-red-600 p-2 mb-4 rounded text-sm text-center">
            {error}
          </p>
        )}

        {/* ✅ Success */}
        {success && (
          <p className="bg-green-100 text-green-600 p-2 mb-4 rounded text-sm text-center">
            {success}
          </p>
        )}

        {/* 👤 Name */}
        <input
          name="name"
          placeholder="Full Name"
          className="w-full border p-3 mb-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
          onChange={handleChange}
        />

        {/* 📧 Email */}
        <input
          name="email"
          type="email"
          placeholder="Email"
          className="w-full border p-3 mb-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
          onChange={handleChange}
        />

        {/* 📱 Phone */}
        <input
          name="phone"
          placeholder="Phone"
          className="w-full border p-3 mb-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
          onChange={handleChange}
        />

        {/* 🔑 Password */}
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            className="w-full border p-3 mb-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            onChange={handleChange}
          />

          <span
            className="absolute right-3 top-3 cursor-pointer text-gray-500"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "🙈" : "👁"}
          </span>
        </div>

        {/* 🔑 Confirm Password */}
        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          className="w-full border p-3 mb-4 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
          onChange={handleChange}
        />

        {/* 🔘 Register Button */}
        <button
          className="w-full bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 transition"
          onClick={handleRegister}
        >
          Register
        </button>

        {/* 🔁 Login Link */}
        <p className="text-center mt-4 text-gray-600">
          Already have an account?{" "}
          <span
            className="text-blue-500 cursor-pointer hover:underline"
            onClick={() => navigate("/")}
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}

export default Register;