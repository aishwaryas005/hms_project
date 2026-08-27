import React, { useEffect, useState } from "react";
import {
  getAppointments,
  getPrescriptions,
  createPrescription,
} from "../api/dashboardService";
import { getUser } from "../api/auth";
import api from "../api/api";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useNavigate } from "react-router-dom"; // ✅ Add this at the top of DoctorDashboard.jsx


export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [form, setForm] = useState({
    patient: "",
    medicine: "",
    dosage: "",
    instructions: "",
  });
  const [profileForm, setProfileForm] = useState({
    specialization: "General Physician",
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState("today");
  const [calendarDate, setCalendarDate] = useState(null);
  const navigate = useNavigate(); // ✅ Add inside your component

  const user = getUser();

  // ✅ Generate dynamic chart data
  const chartData = Object.values(
    prescriptions.reduce((acc, p) => {
      const med = p.medicine?.trim() || "Unknown";
      if (!acc[med]) acc[med] = { name: med, count: 0 };
      acc[med].count++;
      return acc;
    }, {})
  );

  useEffect(() => {
    async function fetchData() {
      try {
        const [appts, pres, patsResp, profileResp] = await Promise.all([
          getAppointments(),
          getPrescriptions(),
          api.get("patients/"),
          api.get("users/me/"),
        ]);
        setAppointments(appts);
        setPrescriptions(pres);
        setPatients(patsResp.data || []);
        setProfileForm({
          specialization: profileResp.data.specialization || "General Physician",
        });
      } catch (err) {
        console.error("Error fetching doctor data:", err.response?.data || err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // ✅ Mark appointment as completed
  const handleMarkCompleted = async (id) => {
    if (!window.confirm("Mark this appointment as completed?")) return;
    try {
      await api.patch(`appointments/${id}/`, { status: "Completed" });
      const updated = await getAppointments();
      setAppointments(updated);
      alert("✅ Appointment marked as completed!");
    } catch (err) {
      console.error("Error updating appointment:", err);
      alert("❌ Failed to update appointment status.");
    }
  };

  // ✅ Proper date comparison (timezone-safe)
  const getLocalDate = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-CA"); // YYYY-MM-DD
  };

  const today = new Date();
  const todayStr = today.toLocaleDateString("en-CA");
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const tomorrowStr = tomorrow.toLocaleDateString("en-CA");

  const appointmentsToday = appointments.filter(
    (a) => getLocalDate(a.date) === todayStr
  );
  const appointmentsTomorrow = appointments.filter(
    (a) => getLocalDate(a.date) === tomorrowStr
  );

  let filteredAppointments = [];
  if (calendarDate) {
    const selected = calendarDate.toLocaleDateString("en-CA");
    filteredAppointments = appointments.filter(
      (a) => getLocalDate(a.date) === selected
    );
  } else if (selectedDay === "today") {
    filteredAppointments = appointmentsToday;
  } else if (selectedDay === "tomorrow") {
    filteredAppointments = appointmentsTomorrow;
  } else {
    filteredAppointments = appointments;
  }

  // ✅ Add Prescription
  const handlePrescriptionSubmit = async (e) => {
    e.preventDefault();
    try {
      await createPrescription({
        patient: parseInt(form.patient),
        medicine: form.medicine,
        dosage: form.dosage,
        instructions: form.instructions,
      });
      alert("✅ Prescription added!");
      const updated = await getPrescriptions();
      setPrescriptions(updated);
      setForm({ patient: "", medicine: "", dosage: "", instructions: "" });
      setShowPrescriptionModal(false);
    } catch (err) {
      alert("❌ Failed to add prescription.");
      console.error(err);
    }
  };

  // ✅ Delete Prescription
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this prescription?")) return;
    try {
      await api.delete(`prescriptions/${id}/`);
      const updated = await getPrescriptions();
      setPrescriptions(updated);
    } catch (err) {
      alert("❌ Delete failed");
      console.error(err);
    }
  };

  const dateString = currentTime.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const timeString = currentTime.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (loading)
    return (
      <p className="text-center mt-8 text-gray-700 text-lg animate-pulse">
        Loading Doctor Dashboard...
      </p>
    );

    return (
    <div className="flex min-h-screen bg-gray-100">
      {/* ======= SIDEBAR ======= */}
      <aside className="w-64 bg-white shadow-lg flex flex-col p-5 pt-20">
        <div className="flex items-center justify-center gap-2 mb-10">
          <span className="text-3xl">🩺</span>
          <h1 className="text-xl font-bold text-blue-600">Doctor Panel</h1>
        </div>

        <nav className="space-y-3">
          <SidebarLink label="Dashboard" icon="📊" />
          <SidebarLink label="Appointments" icon="📅" />
          <SidebarLink label="Prescriptions" icon="💊" />
          {/* ✅ Added working View Profile link */}
          <button
            onClick={() => navigate("/doctor-profile")}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-md text-left text-gray-700 hover:bg-gray-100"
          >
            <span>👤</span> View Profile
          </button>
        </nav>

        <div className="mt-auto text-center">
          <button
            onClick={() => {
              localStorage.clear();
              navigate("/login");
            }}
            className="text-sm text-red-500 hover:text-red-600 mt-8"
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* ======= MAIN CONTENT ======= */}
      <main className="flex-1 p-8 overflow-y-auto scroll-smooth">
        {/* ======= HEADER CARD ======= */}
        <div
          className="bg-gradient-to-r from-blue-700 to-blue-500 text-white py-10 px-16 rounded-2xl shadow-lg flex items-center justify-between w-full"
          style={{ marginTop: "2rem", marginBottom: "2rem", height: "240px" }}
        >
          <div className="flex items-center gap-10">
            <img
  src={
    profileForm.image ||
    "https://cdn-icons-png.flaticon.com/512/4320/4320348.png"
  }
  alt="Doctor"
  className="w-28 h-28 rounded-full border-4 border-white shadow-lg object-cover"
/>
            <div>
              <h2 className="text-4xl font-extrabold leading-tight">
                Dr. {user?.username}
              </h2>
              <p className="text-blue-100 text-lg mt-1">
                {profileForm.specialization || "General Physician"}
              </p>
              <p className="text-blue-200 text-sm mt-2 tracking-wide">
                {dateString} • {timeString}
              </p>
            </div>
          </div>
          <div className="text-right pr-4">
            <p className="text-blue-100 text-sm mb-1">Your schedule today</p>
            <h3 className="text-3xl font-bold">
              {appointmentsToday.length} Appointments
            </h3>
          </div>
        </div>

        {/* ======= CHART + CALENDAR ======= */}
        <div className="grid grid-cols-2 gap-6 mb-10">
          <Section title="📈 Prescription Analytics">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </Section>

          <Section title="🗓️ Schedule Overview">
            <Calendar
              onChange={(value) => setCalendarDate(value)}
              className="rounded-xl shadow p-2"
            />
            {calendarDate && (
              <p className="text-center text-gray-600 mt-2 text-sm">
                Showing appointments for{" "}
                <strong>{calendarDate.toDateString()}</strong>
              </p>
            )}
          </Section>
        </div>

        {/* ======= APPOINTMENTS ======= */}
        <Section id="appointments" title="📅 Appointments">
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => {
                setSelectedDay("today");
                setCalendarDate(null);
              }}
              className={`px-3 py-1 rounded ${
                selectedDay === "today" && !calendarDate
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              Today ({appointmentsToday.length})
            </button>
            <button
              onClick={() => {
                setSelectedDay("tomorrow");
                setCalendarDate(null);
              }}
              className={`px-3 py-1 rounded ${
                selectedDay === "tomorrow" && !calendarDate
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              Tomorrow ({appointmentsTomorrow.length})
            </button>
            <button
              onClick={() => {
                setSelectedDay("all");
                setCalendarDate(null);
              }}
              className={`px-3 py-1 rounded ${
                selectedDay === "all" && !calendarDate
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              All ({appointments.length})
            </button>
          </div>

          <section className="grid grid-cols-4 gap-6 mb-10">
            <StatCard
              title="Today's Appointments"
              value={appointmentsToday.length}
              icon="📅"
              color="bg-blue-100 text-blue-700"
            />
            <StatCard
              title="Tomorrow's Appointments"
              value={appointmentsTomorrow.length}
              icon="🌅"
              color="bg-indigo-100 text-indigo-700"
            />
            <StatCard
              title="Prescriptions Given"
              value={prescriptions.length}
              icon="💊"
              color="bg-green-100 text-green-700"
            />
            <StatCard
              title="Completed Appointments"
              value={appointments.filter((a) => a.status === "Completed").length}
              icon="✅"
              color="bg-green-100 text-green-700"
            />
          </section>

          {filteredAppointments.length ? (
            <table className="w-full border text-center border-gray-200 bg-white shadow rounded-xl">
              <thead className="bg-blue-100 text-gray-700">
                <tr>
                  <th>Date</th>
                  <th>Patient</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td>{a.date}</td>
                    <td>{a.patient_name || a.patient}</td>
                    <td>{a.time}</td>
                    <td>{a.status}</td>
                    <td>
                      {a.status !== "Completed" ? (
                        <button
                          onClick={() => handleMarkCompleted(a.id)}
                          className="bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600 text-sm"
                        >
                          Mark Completed
                        </button>
                      ) : (
                        <span className="text-green-600 font-semibold">
                          ✅ Done
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-600 text-sm">
              No appointments found for the selected day.
            </p>
          )}
        </Section>

        {/* ======= PRESCRIPTIONS ======= */}
        <Section id="prescriptions" title="💊 Your Prescriptions">
          <button
            onClick={() => setShowPrescriptionModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm mb-4"
          >
            ➕ Add Prescription
          </button>

          {prescriptions.length ? (
            <table className="w-full border text-center border-gray-200 bg-white shadow rounded-xl">
              <thead className="bg-purple-100 text-gray-700">
                <tr>
                  <th>Date</th>
                  <th>Patient</th>
                  <th>Medicine</th>
                  <th>Dosage</th>
                  <th>Instructions</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td>{p.date}</td>
                    <td>{p.patient_name || p.patient}</td>
                    <td>{p.medicine}</td>
                    <td>{p.dosage}</td>
                    <td>{p.instructions}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 text-sm"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-600 text-sm">No prescriptions yet.</p>
          )}
        </Section>
      </main>

      {/* ======= ADD PRESCRIPTION MODAL ======= */}
      {showPrescriptionModal && (
        <Modal
          title="➕ Add Prescription"
          onClose={() => setShowPrescriptionModal(false)}
        >
          <form onSubmit={handlePrescriptionSubmit} className="space-y-4">
            <Select
              label="Select Patient"
              value={form.patient}
              onChange={(e) => setForm({ ...form, patient: e.target.value })}
              options={patients}
            />
            <Input
              label="Medicine"
              value={form.medicine}
              onChange={(e) => setForm({ ...form, medicine: e.target.value })}
            />
            <Input
              label="Dosage"
              value={form.dosage}
              onChange={(e) => setForm({ ...form, dosage: e.target.value })}
            />
            <Input
              label="Instructions"
              value={form.instructions}
              onChange={(e) =>
                setForm({ ...form, instructions: e.target.value })
              }
            />
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
              Save Prescription
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

/* ===== SUBCOMPONENTS ===== */
function SidebarLink({ label, icon }) {
  const handleScroll = () => {
    const targetId = label.toLowerCase();
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <button
      onClick={handleScroll}
      className="flex items-center gap-3 w-full px-3 py-2 rounded-md text-left text-gray-700 hover:bg-gray-100"
    >
      <span>{icon}</span> {label}
    </button>
  );
}

function Section({ id, title, children }) {
  return (
    <section id={id} className="mb-10 scroll-mt-20">
      <h3 className="text-xl font-semibold mb-3 text-blue-700">{title}</h3>
      <div className="bg-white p-5 rounded-xl shadow-sm">{children}</div>
    </section>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-lg p-8 relative">
        <h2 className="text-2xl font-bold text-blue-700 mb-6 text-center">
          {title}
        </h2>
        {children}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

function Input({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1 text-gray-700">
        {label}
      </label>
      <input
        value={value}
        onChange={onChange}
        className="border rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
        required
      />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1 text-gray-700">
        {label}
      </label>
      <select
        value={value}
        onChange={onChange}
        required
        className="border rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Select</option>
        {options.map((p) => (
          <option key={p.id} value={p.id}>
            {p.user?.username || `Patient ${p.id}`}
          </option>
        ))}
      </select>
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div
      className={`rounded-xl p-5 shadow-md ${color} flex items-center justify-between transition transform hover:scale-105`}
    >
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <h3 className="text-2xl font-bold mt-1">{value}</h3>
      </div>
      <span className="text-3xl">{icon}</span>
    </div>
  );
}