// src/components/HeroSection.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { isLoggedIn } from "../api/auth";
import "../styles.css";

export default function HeroSection() {
  const navigate = useNavigate();

  const handleBookAppointment = () => {
    if (isLoggedIn()) {
      navigate("/dashboard#appointments");
    } else {
      navigate("/login-roles");
    }
  };

  return (
    <section
      id="home"
      className="relative flex items-center justify-start text-white w-full min-h-screen overflow-hidden"
      style={{
        backgroundImage: "url('/hero-doctor.jpeg')",
        backgroundPosition: "center right",
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
      }}
    >
      {/* ✅ Subtle blue overlay for contrast */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-900/85 to-blue-600/50"></div>

      {/* ✅ Text content */}
      <div className="relative z-10 text-left px-6 md:px-20 py-16 max-w-3xl">
        <p className="text-sm md:text-base tracking-widest text-blue-200 font-semibold uppercase mb-3">
          Committed to Success
        </p>

        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-5 text-white drop-shadow-md">
          We Care About <br /> Your{" "}
          <span className="text-green-400 drop-shadow-lg">Health</span>
        </h1>

        <p className="text-gray-100 text-lg md:text-xl leading-relaxed mb-8 max-w-2xl">
          Delivering world-class healthcare with expert doctors, modern facilities,
          and compassionate service — because your health matters.
        </p>

        <button
          onClick={handleBookAppointment}
          className="bg-white text-blue-700 font-semibold px-8 py-3 rounded-lg shadow-md hover:bg-blue-50 hover:shadow-lg transition duration-300 border border-blue-600"
        >
          Book Appointment
        </button>
      </div>
    </section>
  );
}