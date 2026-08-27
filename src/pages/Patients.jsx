// src/pages/Patients.jsx
import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({ dob: "", phone: "", address: "", medical_history: ""});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  async function fetchPatients() {
    setLoading(true);
    try {
      const res = await api.get("patients/");
      setPatients(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    try {
      const res = await api.post("patients/", form);
      setPatients((p) => [...p, res.data]);
      setForm({ dob: "", phone: "", address: "", medical_history: ""});
    } catch (err) {
      console.error(err);
      alert("Error creating patient");
    }
  }

  return (
    <div className="container">
      <h2>Patients</h2>
      {loading ? <div>Loading...</div> : (
        <ul>
          {patients.map(pt => (
            <li key={pt.id}>
              <strong>{pt.user?.username ?? "user:"+pt.user}</strong>
              <div>DOB: {pt.dob}</div>
              <div>Phone: {pt.phone}</div>
              <div>Address: {pt.address}</div>
            </li>
          ))}
        </ul>
      )}

      <hr />
      <h3>Create patient (current logged-in user will be linked automatically)</h3>
      <form onSubmit={handleCreate}>
        <label>DOB</label>
        <input type="date" value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} required/>
        <label>Phone</label>
        <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}/>
        <label>Address</label>
        <input value={form.address} onChange={e => setForm({...form, address: e.target.value})}/>
        <label>Medical history</label>
        <input value={form.medical_history} onChange={e => setForm({...form, medical_history: e.target.value})}/>
        <button type="submit">Create</button>
      </form>
    </div>
  );
}
