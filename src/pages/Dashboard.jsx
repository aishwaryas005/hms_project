// src/pages/Dashboard.jsx
import React from "react";
import { getUser } from "../api/auth";
import AdminDashboard from "./AdminDashboard";
import DoctorDashboard from "./DoctorDashboard";
import PatientDashboard from "./PatientDashboard";

export default function Dashboard() {
  const user = getUser();

  if (!user) return <p>Loading...</p>;

  return (
    <main className="p-6">
      {user.role === "admin" && <AdminDashboard />}
      {user.role === "doctor" && <DoctorDashboard />}
      {user.role === "patient" && <PatientDashboard />}
      {!["admin", "doctor", "patient"].includes(user.role) && (
        <p>Unknown role</p>
      )}
    </main>
  );
}
