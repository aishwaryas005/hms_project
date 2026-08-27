// src/components/Navbar.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { isLoggedIn, clearTokens, getUser } from "../api/auth";

export default function Navbar() {
  const navigate = useNavigate();
  const loggedIn = isLoggedIn();
  const user = getUser();

  const handleLogout = () => {
    clearTokens();
    navigate("/");
  };

  return (
    <nav className="bg-white shadow-md py-3 px-6 flex justify-between items-center fixed top-0 left-0 right-0 z-50">
      <div className="flex items-center space-x-2">
        <img
          src="https://cdn-icons-png.flaticon.com/512/2966/2966488.png"
          alt="logo"
          className="w-8 h-8"
        />
        <Link to="/" className="text-xl font-bold text-blue-700">
          CarePlus
        </Link>
      </div>

      <div className="flex space-x-6 text-gray-700 font-medium">
        <Link to="/" className="hover:text-blue-600">
          Home
        </Link>
        <a href="#about" className="hover:text-blue-600">
          About
        </a>
        <a href="#doctors" className="hover:text-blue-600">
          Doctors
        </a>
        <a href="#services" className="hover:text-blue-600">
          Services
        </a>
        <a href="#contact" className="hover:text-blue-600">
          Contact
        </a>
      </div>

      <div className="flex items-center space-x-3">
        {!loggedIn ? (
          <>
            <Link
              to="/login-roles"
              className="bg-blue-600 text-white px-4 py-1.5 rounded-md hover:bg-blue-700 transition"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="bg-green-600 text-white px-4 py-1.5 rounded-md hover:bg-green-700 transition"
            >
              Register
            </Link>
          </>
        ) : (
          <>
            <span className="text-gray-600 font-medium">
              Hi, {user?.username || "User"}
            </span>
            <button
              onClick={() => navigate("/dashboard")}
              className="bg-blue-500 text-white px-3 py-1.5 rounded-md hover:bg-blue-600 transition"
            >
              Dashboard
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-3 py-1.5 rounded-md hover:bg-red-600 transition"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}