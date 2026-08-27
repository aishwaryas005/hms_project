// src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import {
  getAppointments,
  getInvoices,
} from "../api/dashboardService";
import api from "../api/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export default function AdminDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [activityLog, setActivityLog] = useState([]);
  const [darkMode, setDarkMode] = useState(false);

  // hospital resources
  const [hospitalStatus, setHospitalStatus] = useState(null);
  const [hospitalForm, setHospitalForm] = useState({
    total_beds: "",
    occupied_beds: "",
    icu_beds: "",
    ventilators: "",
    available_oxygen_cylinders: "",
  });
  const [editingHospital, setEditingHospital] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState({
    patient: "",
    prescription: "",
    amount: "",
    description: "",
    paid: false,
  });

  // charts helpers (no search implemented here)
  const [searchQuery] = useState("");

  // ===== Download Report as CSV =====
  const downloadReport = () => {
    if (!invoices.length) {
      alert("No invoices available to download.");
      return;
    }

    const now = new Date().toLocaleString();
    const totalPaid = invoices
      .filter((i) => i.paid)
      .reduce((sum, i) => sum + parseFloat(i.amount || 0), 0);
    const totalUnpaid = invoices.length - invoices.filter((i) => i.paid).length;

    const summary = [
      ["Hospital Report Summary"],
      ["Generated On", now],
      ["Total Doctors", doctors.length],
      ["Total Patients", patients.length],
      ["Total Invoices", invoices.length],
      ["Paid Invoices", invoices.filter((i) => i.paid).length],
      ["Unpaid Invoices", totalUnpaid],
      ["Total Earnings (₹)", totalPaid],
      [],
      ["Invoice ID", "Patient", "Amount (₹)", "Status"],
    ];

    const invoiceData = invoices.map((i) => [
      i.id,
      i.patient_name || `Patient ${i.patient}`,
      i.amount,
      i.paid ? "Paid" : "Unpaid",
    ]);

    const csvRows = [...summary, ...invoiceData];
    const csvContent =
      "data:text/csv;charset=utf-8," +
      csvRows.map((r) => r.join(",")).join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = `hospital_report_${new Date()
      .toISOString()
      .split("T")[0]}.csv`;
    link.click();
  };

  // ===== Fetch Dashboard Data =====
  useEffect(() => {
    async function fetchAdminData() {
      try {
        const [appts, invs, users] = await Promise.all([
          getAppointments(),
          getInvoices(),
          api.get("users/"),
        ]);
        setAppointments(appts || []);
        setInvoices(invs || []);
        setDoctors((users.data || []).filter((u) => u.role === "doctor"));
        setPatients((users.data || []).filter((u) => u.role === "patient"));

        // fetch hospital status (dynamic resource data)
        await fetchHospitalStatus();
      } catch (err) {
        console.error("Error loading admin dashboard:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== Fetch hospital resource status =====
  const fetchHospitalStatus = async () => {
  try {
    const res = await api.get("hospital-status/");
    const data = Array.isArray(res.data) ? res.data[0] : res.data;

    if (data) {
      setHospitalStatus(data);
      setHospitalForm({
        total_beds: data.total_beds ?? "",
        occupied_beds: data.occupied_beds ?? "",
        icu_beds: data.icu_beds ?? "",
        ventilators_available: data.ventilators ?? "",
        available_oxygen_cylinders: data.available_oxygen_cylinders ?? "",
      });
    } else {
      setHospitalStatus(null);
    }
  } catch (err) {
    console.warn("Hospital status load error:", err);
    setHospitalStatus(null);
  }
};

  // ===== Create or Update hospital resources =====
  const handleSaveHospital = async (e) => {
  e.preventDefault();
  try {
    const payload = {
      total_beds: parseInt(hospitalForm.total_beds || 0),
      occupied_beds: parseInt(hospitalForm.occupied_beds || 0),
      icu_beds: parseInt(hospitalForm.icu_beds || 0),
      ventilators_available: parseInt(hospitalForm.ventilators || 0),
      available_oxygen_cylinders: parseInt(hospitalForm.available_oxygen_cylinders || 0),
    };

    if (hospitalStatus && hospitalStatus.id) {
      await api.put(`hospital-status/${hospitalStatus.id}/`, payload);
    } else {
      await api.post("hospital-status/", payload);
    }

    await fetchHospitalStatus();
    setEditingHospital(false);
    alert("Hospital resources saved successfully!");
  } catch (err) {
    console.error("Save error:", err);
    alert("Failed to save hospital resources.");
  }
};
  // ===== Invoice handlers (create/delete) =====
  const handleAddInvoice = async (e) => {
    e.preventDefault();
    try {
      const patientUser = patients.find(
        (p) => p.id === parseInt(invoiceForm.patient)
      );
      if (!patientUser) {
        alert("❌ Please choose a valid patient.");
        return;
      }

      const patientRes = await api.get(`patients/?user=${patientUser.id}`);
      const patientObj = patientRes.data && patientRes.data[0];
      if (!patientObj) {
        alert("❌ Patient profile not found for selected user.");
        return;
      }

      const payload = {
        patient: patientObj.id,
        doctor: null,
        amount: parseFloat(invoiceForm.amount),
        description: invoiceForm.description || "",
        paid: !!invoiceForm.paid,
      };

      await api.post("invoices/", payload);
      const updated = await getInvoices();
      setInvoices(updated || []);
      setInvoiceForm({
        patient: "",
        prescription: "",
        amount: "",
        description: "",
        paid: false,
      });
      setShowInvoiceModal(false);
      setActivityLog((prev) => [
        { type: "Invoice Added", detail: `Patient: ${patientUser.username}` },
        ...prev,
      ]);
      alert("✅ Invoice added successfully!");
    } catch (err) {
      console.error("Add Invoice Error:", err.response?.data || err);
      alert("❌ Failed to add invoice. See console for details.");
    }
  };

  const handleDeleteInvoice = async (id) => {
    if (!window.confirm("Delete this invoice?")) return;
    try {
      await api.delete(`invoices/${id}/`);
      setInvoices((prev) => prev.filter((i) => i.id !== id));
      setActivityLog((prev) => [
        { type: "Invoice Deleted", detail: `Invoice #${id}` },
        ...prev,
      ]);
      alert("🗑️ Invoice deleted successfully!");
    } catch (err) {
      console.error("Delete Invoice Error:", err);
      alert("❌ Failed to delete invoice.");
    }
  };

  // ===== Sidebar Scroll =====
  const scrollToSection = (id) => {
    const s = document.getElementById(id);
    if (s) s.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading)
    return (
      <p className="text-center mt-8 text-gray-700 text-lg animate-pulse">
        Loading Admin Dashboard...
      </p>
    );

  // ===== Derived values & charts =====
  const totalEarnings = invoices
    .filter((i) => i.paid)
    .reduce((sum, i) => sum + parseFloat(i.amount || 0), 0);

  const paidCount = invoices.filter((i) => i.paid).length;
  const unpaidCount = invoices.length - paidCount;

  const earningsData = invoices.reduce((acc, inv) => {
    const date = inv.issued_date || inv.date || new Date();
    const month = new Date(date).toLocaleString("default", { month: "short" });
    const existing = acc.find((a) => a.month === month);
    const amt = parseFloat(inv.amount || 0);
    if (existing) existing.amount += amt;
    else acc.push({ month, amount: amt });
    return acc;
  }, []);

  const pieData = [
    { name: "Paid", value: paidCount },
    { name: "Unpaid", value: unpaidCount },
  ];
  const COLORS = ["#16a34a", "#dc2626"];

  const filteredAppointments = appointments.filter(
    (a) =>
      (a.doctor_name || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      (a.patient_name || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      className={`min-h-screen flex ${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-50"
      }`}
    >
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-blue-800 to-blue-600 text-white p-5 flex flex-col pt-20 shadow-lg overflow-y-auto">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          🧭 Admin Panel
        </h1>

        <button
          onClick={() => setDarkMode((d) => !d)}
          className="mb-4 bg-white text-blue-800 px-3 py-1 rounded-md hover:bg-blue-100"
        >
          {darkMode ? "🌞 Light Mode" : "🌙 Dark Mode"}
        </button>

        <nav className="space-y-3">
          <SidebarButton
            text="📊 Dashboard"
            onClick={() => scrollToSection("dashboard")}
          />
          <SidebarButton
            text="👨‍⚕️ Doctors"
            onClick={() => scrollToSection("doctors")}
          />
          <SidebarButton
            text="🧑‍🤝‍🧑 Patients"
            onClick={() => scrollToSection("patients")}
          />
          <SidebarButton
            text="📅 Appointments"
            onClick={() => scrollToSection("appointments")}
          />
          <SidebarButton
            text="💵 Billing"
            onClick={() => scrollToSection("billing")}
          />
          <SidebarButton
            text="📈 Reports"
            onClick={() => scrollToSection("reports")}
          />
          <SidebarButton
            text="📰 Activity"
            onClick={() => scrollToSection("activity")}
          />
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 p-8 overflow-y-auto scroll-smooth">
        {/* Header */}
        <section id="dashboard" className="mt-10">
          <div className="bg-gradient-to-r from-blue-800 to-blue-600 text-white py-10 px-16 rounded-2xl shadow-lg flex items-center justify-between w-full mb-10">
            <div className="flex items-center gap-8">
              <img
                src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                alt="Admin"
                className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
              />
              <div>
                <h2 className="text-4xl font-extrabold leading-tight">
                  Welcome, Admin 👋
                </h2>
                <p className="text-blue-100 text-lg mt-1">
                  Manage doctors, patients, invoices & hospital resources.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Export */}
        <div className="flex gap-3">
          <button
            onClick={downloadReport}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 mb-10"
          >
            ⬇️ Download Report
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="Active Doctors"
            value={doctors.length}
            icon="👨‍⚕️"
            color="bg-blue-100 text-blue-700"
          />
          <StatCard
            title="Active Patients"
            value={patients.length}
            icon="🧍‍♂️"
            color="bg-green-100 text-green-700"
          />
          <StatCard
            title="Appointments"
            value={appointments.length}
            icon="📅"
            color="bg-indigo-100 text-indigo-700"
          />
          <StatCard
            title="Earnings"
            value={`₹${totalEarnings}`}
            icon="💰"
            color="bg-yellow-100 text-yellow-700"
          />
        </div>

        {/* Hospital Resources (Option 2) */}
        <Section id="resources" title="🏥 Hospital Resources">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="grid grid-cols-2 gap-4 flex-1">
              <ResourceCard label="Total Beds" value={hospitalStatus?.total_beds ?? "—"} />
              <ResourceCard label="Occupied Beds" value={hospitalStatus?.occupied_beds ?? "—"} />
              <ResourceCard label="ICU Beds" value={hospitalStatus?.icu_beds ?? "—"} />
              <ResourceCard label="Ventilators" value={hospitalStatus?.ventilators ?? "—"} />
              <ResourceCard label="Oxygen Cylinders" value={hospitalStatus?.available_oxygen_cylinders ?? "—"} />
              <div className="p-4 bg-white rounded-xl shadow flex items-center justify-center">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Status</p>
                  <p className="font-semibold">{hospitalStatus ? "Synced with backend" : "Using defaults / no backend"}</p>
                </div>
              </div>
            </div>

            <div className="w-full md:w-1/3 bg-white p-4 rounded-xl shadow">
              <h4 className="font-semibold mb-3 text-blue-700">Manage Resources</h4>

              {!editingHospital ? (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => setEditingHospital(true)}
                    className="bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700"
                  >
                    ✏️ Edit Resources
                  </button>
                  <p className="text-sm text-gray-600 mt-3">
                    Values are stored in backend if endpoint <code>/hospital-status/</code> exists.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSaveHospital} className="space-y-3">
                  <Input label="Total Beds" value={hospitalForm.total_beds} onChange={(v) => setHospitalForm({...hospitalForm, total_beds: v})} />
                  <Input label="Occupied Beds" value={hospitalForm.occupied_beds} onChange={(v) => setHospitalForm({...hospitalForm, occupied_beds: v})} />
                  <Input label="ICU Beds" value={hospitalForm.icu_beds} onChange={(v) => setHospitalForm({...hospitalForm, icu_beds: v})} />
                  <Input label="Ventilators" value={hospitalForm.ventilators} onChange={(v) => setHospitalForm({...hospitalForm, ventilators: v})} />
                  <Input label="Oxygen Cylinders" value={hospitalForm.available_oxygen_cylinders} onChange={(v) => setHospitalForm({...hospitalForm, available_oxygen_cylinders: v})} />
                  <div className="flex gap-2">
                    <button type="submit" className="bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700">Save</button>
                    <button type="button" onClick={() => { setEditingHospital(false); fetchHospitalStatus(); }} className="bg-gray-200 px-3 py-2 rounded-md">Cancel</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </Section>

        {/* Reports (Charts) */}
        <section id="reports" className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="font-semibold mb-3 text-blue-700">📈 Monthly Earnings</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={earningsData}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="amount" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="font-semibold mb-3 text-blue-700">💵 Payment Status</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" label>
                  {pieData.map((entry, index) => (
                    <Cell key={`c-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Appointments */}
        <Section id="appointments" title="📅 All Appointments">
          {filteredAppointments.length ? (
            <table className="w-full border text-center border-gray-200 bg-white shadow rounded-xl">
              <thead className="bg-blue-100 text-gray-700">
                <tr>
                  <th>Date</th>
                  <th>Doctor</th>
                  <th>Patient</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td>{a.date}</td>
                    <td>{a.doctor_name || `Dr. ${a.doctor}`}</td>
                    <td>{a.patient_name || a.patient}</td>
                    <td>{a.time}</td>
                    <td>{a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-600">No matching appointments found.</p>
          )}
        </Section>

        {/* Doctors */}
        <Section id="doctors" title="👨‍⚕️ Active Doctors">
          {doctors.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {doctors.map((doc) => (
                <div key={doc.id} className="bg-white rounded-xl shadow-md p-5 flex flex-col items-start border-t-4 border-blue-500 hover:shadow-lg hover:scale-[1.02] transition-transform duration-200">
                  <div className="flex items-center gap-4">
                    <img src="https://cdn-icons-png.flaticon.com/512/387/387561.png" alt="Doctor" className="w-14 h-14 rounded-full border border-gray-200" />
                    <div>
                      <h4 className="text-lg font-bold text-blue-700">{doc.username ? `Dr. ${doc.username}` : "Unnamed Doctor"}</h4>
                      <p className="text-gray-500 text-sm">{doc.email || "No email provided"}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-gray-600 text-sm">🩺 <span className="font-medium">Specialization:</span> {doc.specialization || "General"}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">No doctors found.</p>
          )}
        </Section>

        {/* Patients */}
        <Section id="patients" title="🧑‍🤝‍🧑 Registered Patients">
          {patients.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {patients.map((p) => (
                <div key={p.id} className="bg-white rounded-xl shadow-md p-5 flex flex-col items-start border-t-4 border-green-500 hover:shadow-lg hover:scale-[1.02] transition-transform duration-200">
                  <div className="flex items-center gap-4">
                    <img src="https://cdn-icons-png.flaticon.com/512/219/219983.png" alt="Patient" className="w-14 h-14 rounded-full border border-gray-200" />
                    <div>
                      <h4 className="text-lg font-bold text-green-700">{p.username || "Unnamed Patient"}</h4>
                      <p className="text-gray-500 text-sm">{p.email || "No email provided"}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">No patients found.</p>
          )}
        </Section>

        {/* Billing */}
        <Section id="billing" title="💵 Billing & Payments">
          <button onClick={() => setShowInvoiceModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 mb-4">➕ Add Invoice</button>

          {invoices.length ? (
            <table className="w-full border text-center border-gray-200 bg-white shadow rounded-xl">
              <thead className="bg-yellow-100 text-gray-700">
                <tr>
                  <th>Invoice ID</th>
                  <th>Patient</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((i) => (
                  <tr key={i.id} className="hover:bg-gray-50">
                    <td>#{i.id}</td>
                    <td>{i.patient_name || `Patient ${i.patient}`}</td>
                    <td>₹{i.amount}</td>
                    <td>{i.paid ? "Paid ✅" : "Unpaid ❌"}</td>
                    <td>
                      <button onClick={() => handleDeleteInvoice(i.id)} className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 text-sm">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-600">No invoices found.</p>
          )}
        </Section>

        {/* Activity */}
        <Section id="activity" title="📰 Recent Activity">
          {activityLog.length ? (
            <ul className="list-disc ml-6 text-gray-700">
              {activityLog.map((act, idx) => (
                <li key={idx}><span className="font-semibold">{act.type}</span> — {act.detail}</li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No recent activity.</p>
          )}
        </Section>
      </main>

      {/* Invoice Modal */}
      {showInvoiceModal && (
        <Modal title="➕ Add New Invoice" onClose={() => setShowInvoiceModal(false)}>
          <form onSubmit={handleAddInvoice} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700">Select Patient</label>
              <select value={invoiceForm.patient} onChange={(e) => setInvoiceForm({ ...invoiceForm, patient: e.target.value })} required className="border rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500">
                <option value="">Choose Patient</option>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.username || p.email || `Patient ${p.id}`}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700">Amount</label>
              <input type="number" value={invoiceForm.amount} onChange={(e) => setInvoiceForm({ ...invoiceForm, amount: e.target.value })} className="border rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500" required />
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" checked={invoiceForm.paid} onChange={(e) => setInvoiceForm({ ...invoiceForm, paid: e.target.checked })} />
              <span className="text-sm text-gray-700">Mark as Paid</span>
            </div>

            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">Save Invoice</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

/* ===== Subcomponents ===== */
function SidebarButton({ text, onClick }) {
  return (
    <button onClick={onClick} className="block text-left w-full px-3 py-2 rounded-md hover:bg-blue-700 transition text-sm font-medium">
      {text}
    </button>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className={`rounded-xl p-5 shadow-md ${color} flex items-center justify-between transition transform hover:scale-105`}>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <h3 className="text-2xl font-bold mt-1">{value}</h3>
      </div>
      <span className="text-3xl">{icon}</span>
    </div>
  );
}

function ResourceCard({ label, value }) {
  return (
    <div className="p-4 bg-white rounded-xl shadow flex flex-col justify-between">
      <p className="text-sm text-gray-600">{label}</p>
      <p className="text-xl font-bold mt-2">{value}</p>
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

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-lg p-8 relative">
        <h2 className="text-2xl font-bold text-blue-700 mb-6 text-center">{title}</h2>
        {children}
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-red-500">✕</button>
      </div>
    </div>
  );
}

function Input({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1 text-gray-700">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="border rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500" />
    </div>
  );
}
