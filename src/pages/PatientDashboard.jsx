// src/pages/PatientDashboard.jsx
import React, { useEffect, useState } from "react";
import {
  getAppointments,
  getPrescriptions,
  getInvoices,
} from "../api/dashboardService";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

export default function PatientDashboard() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({
    doctor: "",
    date: "",
    time: "",
    reason: "",
  });

  const username = localStorage.getItem("username");

  // ✅ Fetch Dashboard Data
  useEffect(() => {
    async function fetchData() {
      try {
        const [appts, pres, invs] = await Promise.all([
          getAppointments(),
          getPrescriptions(),
          getInvoices(),
        ]);
        setAppointments(appts || []);
        setPrescriptions(pres || []);
        setInvoices(invs || []);

        // ✅ Fetch doctors list
        const res = await api.get("users/?role=doctor");
        setDoctors((res.data || []).filter((u) => u.role === "doctor"));
      } catch (err) {
        console.error("Error loading dashboard:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // ✅ Refresh Appointments after booking/cancel
  const fetchAppointments = async () => {
    try {
      const updated = await getAppointments();
      setAppointments(updated || []);
    } catch (err) {
      console.error("Error refreshing appointments:", err);
    }
  };

  // ✅ Helper to get doctor name
  const getDoctorName = (id) => {
    const doc = doctors.find((d) => d.id === id);
    return doc ? `Dr. ${doc.username}` : `Doctor ${id}`;
  };

  // ✅ Book Appointment
  const handleBookAppointment = async (e) => {
  e.preventDefault();

  if (!form.doctor || !form.date || !form.time) {
    alert("⚠️ Please fill all required fields before booking.");
    return;
  }

  try {
    const payload = {
      doctor: form.doctor,
      date: form.date,
      time: form.time,
      reason: form.reason || "",
      status: "Scheduled",
    };

    const res = await api.post("appointments/", payload);

    await fetchAppointments();
    setShowModal(false);
    setForm({ doctor: "", date: "", time: "", reason: "" });

    // ✅ Show backend message if available
    const successMsg =
      res.data?.message ||
      "✅ Appointment booked successfully! Confirmation mail is sent.";
    alert(successMsg);
  } catch (err) {
    console.error("Booking failed:", err.response?.data || err);

    const status = err.response?.status;
    const backendMsg = err.response?.data?.detail;

    // ✅ Detect slot conflict from backend
    if (status === 409 || backendMsg === "slot_taken") {
      alert("⚠️ This time slot is already booked. Please choose another one.");
    } 
    // Unauthorized
    else if (status === 401) {
      alert("⚠️ Your session expired. Please log in again.");
    } 
    // Generic fallback
    else {
      alert("❌ Failed to book appointment. Try again later.");
    }
  }
};
  // ✅ Cancel appointment
  const handleDeleteAppointment = async (id) => {
    if (!window.confirm("Cancel this appointment?")) return;
    try {
      await api.delete(`appointments/${id}/`);
      setAppointments((prev) => prev.filter((a) => a.id !== id));
      alert("Appointment cancelled.");
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to cancel appointment.");
    }
  };

  // ✅ Sidebar Scroll Navigation
  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading)
    return (
      <p className="text-center mt-8 text-gray-700 text-lg animate-pulse">
        Loading your dashboard...
      </p>
    );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* ===== Sidebar ===== */}
      <aside className="w-64 bg-gradient-to-b from-blue-700 to-blue-500 text-white p-5 flex flex-col pt-20 overflow-y-auto shadow-lg">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          👤 Patient Panel
        </h1>
        <nav className="space-y-3">
          <SidebarButton text="📊 Dashboard" onClick={() => scrollToSection("dashboard")} />
          <SidebarButton text="📅 Appointments" onClick={() => scrollToSection("appointments")} />
          <SidebarButton text="💊 Prescriptions" onClick={() => scrollToSection("prescriptions")} />
          <SidebarButton text="💵 Billing" onClick={() => scrollToSection("billing")} />
          <SidebarButton text="⚙️ Settings" onClick={() => scrollToSection("settings")} />
        </nav>
      </aside>

      {/* ===== Main Content ===== */}
      <main className="flex-1 p-8 overflow-y-auto scroll-smooth">
        {/* ===== Header Section ===== */}
        <section id="dashboard">
          <div
            className="bg-gradient-to-r from-blue-700 to-blue-500 text-white py-10 px-16 rounded-2xl shadow-lg flex items-center justify-between w-full"
            style={{ marginTop: "2rem", marginBottom: "2rem", height: "240px" }}
          >
            {/* LEFT */}
            <div className="flex items-center gap-10">
              <img
                src="https://cdn-icons-png.flaticon.com/512/4320/4320348.png"
                alt="Patient"
                className="w-28 h-28 rounded-full border-4 border-white shadow-lg"
              />
              <div>
                <h2 className="text-4xl font-extrabold leading-tight">
                  Good Morning, {username} 🌞
                </h2>
                <p className="text-blue-100 text-lg mt-1">
                  Here’s an overview of your health activity.
                </p>
                <p className="text-blue-200 text-sm mt-2 tracking-wide">
                  Stay healthy and keep track of your medical updates.
                </p>
              </div>
            </div>

            {/* RIGHT */}
            <div className="flex flex-col gap-4 text-right pr-4">
              <button
                onClick={() => setShowModal(true)}
                className="bg-white text-blue-700 font-semibold px-6 py-2 rounded-md hover:bg-blue-100 transition"
              >
                📅 Book Appointment
              </button>
              <button
                onClick={() => navigate("/profile")}
                className="bg-green-500 text-white font-semibold px-6 py-2 rounded-md hover:bg-green-600 transition"
              >
                👤 View Profile
              </button>
            </div>
          </div>
        </section>

        {/* ===== Overview Cards ===== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card title="Total Appointments" value={appointments.length} color="blue" />
          <Card
            title="Completed"
            value={appointments.filter((a) => a.status === "Completed").length}
            color="green"
          />
          <Card title="Prescriptions" value={prescriptions.length} color="purple" />
          <Card
            title="Unpaid Bills"
            value={invoices.filter((i) => !i.paid).length}
            color="red"
          />
        </div>

        {/* ===== Appointments Section ===== */}
        <Section id="appointments" title="📅 My Appointments">
          {appointments.length ? (
            <table className="w-full border text-center border-gray-200 rounded-md bg-white shadow-sm">
              <thead className="bg-blue-100 text-gray-700">
                <tr>
                  <th>Date</th>
                  <th>Doctor</th>
                  <th>Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td>{a.date}</td>
                    <td>{getDoctorName(a.doctor)}</td>
                    <td>{a.time}</td>
                    <td>{a.reason}</td>
                    <td>{a.status}</td>
                    <td>
                      <button
                        onClick={() => handleDeleteAppointment(a.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600"
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-500">No appointments available.</p>
          )}
        </Section>

        {/* ===== Prescriptions Section ===== */}
        <Section id="prescriptions" title="💊 My Prescriptions">
          {prescriptions.length ? (
            <table className="w-full border text-center border-gray-200 rounded-md bg-white shadow-sm">
              <thead className="bg-purple-100 text-gray-700">
                <tr>
                  <th>Date</th>
                  <th>Doctor</th>
                  <th>Medicine</th>
                  <th>Dosage</th>
                  <th>Instructions</th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td>{p.date}</td>
                    <td>{getDoctorName(p.doctor)}</td>
                    <td>{p.medicine}</td>
                    <td>{p.dosage}</td>
                    <td>{p.instructions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-500">No prescriptions found.</p>
          )}
        </Section>

        {/* ===== Billing Section ===== */}
        <Section id="billing" title="💵 Billing & Payments">
          {invoices.length ? (
            <table className="w-full border text-center border-gray-200 rounded-md bg-white shadow-sm">
              <thead className="bg-yellow-100 text-gray-700">
                <tr>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((i) => (
                  <tr key={i.id} className="hover:bg-gray-50">
                    <td>{i.date}</td>
                    <td>₹{i.amount}</td>
                    <td>{i.paid ? "Paid ✅" : "Unpaid ❌"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-500">No unpaid bills found.</p>
          )}
        </Section>

        {/* ===== Settings Section ===== */}
        <Section id="settings" title="⚙️ Settings">
          <p className="text-gray-600">Settings options coming soon.</p>
        </Section>
      </main>

      {/* ===== Appointment Modal ===== */}
      {showModal && (
        <Modal onClose={() => setShowModal(false)} onSubmit={handleBookAppointment}>
          <AppointmentForm form={form} setForm={setForm} doctors={doctors} />
        </Modal>
      )}
    </div>
  );
}

/* ===== Reusable Components ===== */
function SidebarButton({ text, onClick }) {
  return (
    <button
      onClick={onClick}
      className="block text-left w-full px-3 py-2 rounded-md hover:bg-blue-600 transition"
    >
      {text}
    </button>
  );
}

function Card({ title, value, color }) {
  const colors = {
    blue: "border-blue-400",
    green: "border-green-400",
    purple: "border-purple-400",
    red: "border-red-400",
  };
  return (
    <div className={`bg-white shadow-md border-t-4 ${colors[color]} rounded-lg p-4 text-center`}>
      <h4 className="text-gray-600">{title}</h4>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  );
}

function Section({ id, title, children }) {
  return (
    <section id={id} className="mb-10 scroll-mt-24">
      <h3 className="text-xl font-semibold mb-3 text-blue-700">{title}</h3>
      <div className="bg-white p-5 rounded-xl shadow-sm">{children}</div>
    </section>
  );
}

function Modal({ onClose, onSubmit, children }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-lg p-8 relative">
        <h2 className="text-2xl font-bold text-blue-700 mb-6 text-center">📅 Book an Appointment</h2>
        <form onSubmit={onSubmit} className="space-y-5">
          {children}
          <div className="flex justify-between mt-6">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-300 px-4 py-2 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Confirm Booking
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AppointmentForm({ form, setForm, doctors }) {
  return (
    <>
      <div>
        <label className="block text-sm font-semibold mb-1 text-gray-700">Select Doctor</label>
        <select
          value={form.doctor}
          onChange={(e) => setForm({ ...form, doctor: e.target.value })}
          required
          className="border rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Choose a doctor</option>
          {doctors.map((doc) => (
            <option key={doc.id} value={doc.id}>
              Dr. {doc.username}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-4">
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="border rounded-md p-2 w-1/2 focus:ring-2 focus:ring-blue-500"
          required
        />
        <input
          type="time"
          value={form.time}
          onChange={(e) => setForm({ ...form, time: e.target.value })}
          className="border rounded-md p-2 w-1/2 focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <textarea
        placeholder="Reason for visit"
        value={form.reason}
        onChange={(e) => setForm({ ...form, reason: e.target.value })}
        className="border rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
      />
    </>
  );
}