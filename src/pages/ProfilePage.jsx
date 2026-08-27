// src/pages/ProfilePage.jsx
import React, { useState, useEffect } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    username: "",
    email: "",
    phone: "",
    dob: "",
    address: "",
  });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // ✅ Fetch profile on mount
  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await api.get("users/me/");
        setProfile({
          username: res.data.username || "",
          email: res.data.email || "",
          phone: res.data.phone || "",
          dob: res.data.dob || "",
          address: res.data.address || "",
        });
      } catch (err) {
        console.error("Failed to load profile:", err);
        setMessage("⚠️ Failed to load profile details");
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  // ✅ Handle input changes
  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  // ✅ Save profile changes
  const handleSave = async () => {
    try {
      const res = await api.patch("users/me/", profile);
      setProfile(res.data);
      setEditing(false);
      setMessage("✅ Profile updated successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to update profile. Try again.");
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <p className="text-gray-600 text-lg animate-pulse">Loading profile...</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-100 to-blue-50 flex">
      {/* ===== Sidebar ===== */}
      <aside className="w-64 bg-gradient-to-b from-blue-700 to-blue-500 text-white p-5 flex flex-col shadow-lg">
        <h1 className="text-2xl font-bold mb-6 text-center">👤 Patient Panel</h1>
        <nav className="space-y-3">
          <SidebarButton onClick={() => navigate("/patient-dashboard")} text="📊 Dashboard" />
          <SidebarButton onClick={() => navigate("/appointments")} text="📅 Appointments" />
          <SidebarButton onClick={() => navigate("/prescriptions")} text="💊 Prescriptions" />
          <SidebarButton onClick={() => navigate("/billing")} text="💵 Billing" />
          <SidebarButton onClick={() => navigate("/settings")} text="⚙️ Settings" />
        </nav>
      </aside>

      {/* ===== Main Content ===== */}
      <main className="flex-1 p-10">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-3xl mx-auto border-t-4 border-blue-600">
          <h2 className="text-3xl font-bold text-blue-700 mb-6 text-center">
            👤 My Profile
          </h2>

          {message && (
            <div
              className={`text-center mb-4 font-medium py-2 rounded-md ${
                message.includes("✅")
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-600"
              }`}
            >
              {message}
            </div>
          )}

          <div className="space-y-6">
            <ProfileField label="Username" name="username" value={profile.username} disabled />
            <ProfileField
              label="Email"
              name="email"
              value={profile.email}
              onChange={handleChange}
              disabled={!editing}
            />
            <ProfileField
              label="Phone"
              name="phone"
              value={profile.phone}
              onChange={handleChange}
              disabled={!editing}
            />
            <ProfileField
              label="Date of Birth"
              name="dob"
              type="date"
              value={profile.dob}
              onChange={handleChange}
              disabled={!editing}
            />
            <ProfileField
              label="Address"
              name="address"
              value={profile.address}
              onChange={handleChange}
              disabled={!editing}
            />
          </div>

          {/* ===== Buttons Section ===== */}
          <div className="flex flex-col items-center gap-4 mt-10">
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="bg-blue-600 text-white px-8 py-2 rounded-lg font-semibold shadow hover:bg-blue-700 transition"
              >
                ✏️ Edit Profile
              </button>
            ) : (
              <div className="flex justify-center gap-6">
                <button
                  onClick={handleSave}
                  className="bg-green-600 text-white px-8 py-2 rounded-lg font-semibold shadow hover:bg-green-700 transition"
                >
                  💾 Save
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="bg-gray-400 text-white px-8 py-2 rounded-lg font-semibold shadow hover:bg-gray-500 transition"
                >
                  ❌ Cancel
                </button>
              </div>
            )}

            {/* Go Back Button */}
            <button
              onClick={() => navigate("/patient-dashboard")}
              className="bg-gray-200 text-gray-800 px-6 py-2 rounded-md hover:bg-gray-300 transition flex items-center gap-2"
            >
              ⬅ Go Back
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ===== Reusable Sidebar Button ===== */
function SidebarButton({ onClick, text }) {
  return (
    <button
      onClick={onClick}
      className="block text-left w-full px-4 py-2 rounded-md hover:bg-blue-600 transition text-sm font-medium"
    >
      {text}
    </button>
  );
}

/* ===== Reusable Input Component ===== */
function ProfileField({ label, name, value, onChange, disabled, type = "text" }) {
  return (
    <div>
      <label className="block text-gray-700 font-semibold mb-1">{label}</label>
      <input
        type={type}
        name={name}
        value={value || ""}
        onChange={onChange}
        disabled={disabled}
        className={`w-full p-2 border rounded-md text-gray-700 ${
          disabled
            ? "bg-gray-100 cursor-not-allowed border-gray-200"
            : "focus:ring-2 focus:ring-blue-500 border-gray-300"
        }`}
      />
    </div>
  );
}