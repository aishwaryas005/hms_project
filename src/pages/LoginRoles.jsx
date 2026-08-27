// src/pages/LoginRoles.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function LoginRoles() {
  const navigate = useNavigate();

  const roles = [
    {
      title: "Patient Login",
      image: "https://cdn-icons-png.flaticon.com/512/219/219983.png",
      role: "patient",
    },
    {
      title: "Doctor Login",
      image: "https://cdn-icons-png.flaticon.com/512/387/387561.png",
      role: "doctor",
    },
    {
      title: "Admin Login",
      image: "https://cdn-icons-png.flaticon.com/512/9131/9131529.png",
      role: "admin",
    },
  ];

  const handleSelect = (role) => {
    // navigate to /login with role passed in query param
    navigate(`/login?role=${role}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-16">
      <h2 className="text-3xl font-bold text-blue-700 mt-10 mb-10">Logins</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-6xl px-6">
        {roles.map((r) => (
          <div
            key={r.role}
            className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition p-6 flex flex-col items-center cursor-pointer"
            onClick={() => handleSelect(r.role)}
          >
            <img
              src={r.image}
              alt={r.title}
              className="w-48 h-48 object-cover rounded-lg mb-4"
            />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {r.title}
            </h3>
            <button className="bg-gradient-to-r from-blue-600 to-green-500 text-white px-4 py-2 rounded-md hover:opacity-90 transition">
              Click Here
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
