// src/pages/Login.jsx
import React, { useState, useEffect } from "react";
import api from "../api/api";
import { useNavigate, useSearchParams } from "react-router-dom";
import { setTokens } from "../api/auth"; // ✅ Using the updated helper// ✅ Import this helper

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const selectedRole = searchParams.get("role") || "patient";

  // 👇 Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem("hms_access");
    const user = localStorage.getItem("hms_user");

    if (token && user) {
      const role = JSON.parse(user)?.role;
      if (role) {
        setTimeout(() => {
          if (role === "admin") navigate("/admin-dashboard", { replace: true });
          else if (role === "doctor") navigate("/doctor-dashboard", { replace: true });
          else navigate("/dashboard", { replace: true });
        }, 0);
      }
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 🔹 Step 1: Login to get tokens
      const response = await api.post("token/", { username, password });
      const { access, refresh } = response.data;

      // ✅ Step 2: Let setTokens handle storage + user fetching
      await setTokens({ access, refresh });

      // ✅ Step 3: Get stored user info
      const userData = JSON.parse(localStorage.getItem("hms_user"));
      const role = userData?.role;

      // ✅ Step 4: Redirect based on role
      if (role === "admin") navigate("/admin-dashboard");
      else if (role === "doctor") navigate("/doctor-dashboard");
      else navigate("/dashboard");
    } catch (err) {
      console.error("Login failed:", err.response?.data || err.message);
      setError("Invalid username or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <h2 className="text-3xl font-extrabold text-center text-blue-700 mb-2">
          {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Login
        </h2>
        <p className="text-center text-gray-500 mb-6">
          Sign in to access your {selectedRole} dashboard
        </p>

        {error && (
          <div className="bg-red-100 text-red-700 text-center p-2 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-gray-700 mb-1 font-medium">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-1 font-medium">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2 rounded-lg font-semibold transition duration-200 ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-green-500 text-white hover:opacity-90"
            }`}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-gray-600 text-sm mt-6">
          Don’t have an account?{" "}
          <a
            href="/register"
            className="text-blue-600 font-medium hover:underline"
          >
            Register
          </a>
        </p>
      </div>
    </div>
  );
}