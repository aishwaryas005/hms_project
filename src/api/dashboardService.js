import api from "./api";

export async function getAppointments() {
  const res = await api.get("appointments/");
  return res.data;
}

export async function getPrescriptions() {
  const res = await api.get("prescriptions/");
  return res.data;
}

export async function getInvoices() {
  const res = await api.get("invoices/");
  return res.data;
}

// create (for doctors, admin)
export async function createPrescription(data) {
  const res = await api.post("prescriptions/", data);
  return res.data;
}

export async function createInvoice(data) {
  const res = await api.post("invoices/", data);
  return res.data;
}

// =======================
// Hospital Status APIs
// =======================

export async function getHospitalStatus() {
  const res = await api.get("hospital-status/");
  return res.data;
}

export async function saveHospitalStatus(data) {
  const payload = {
    total_beds: Number(data.total_beds || 0),
    occupied_beds: Number(data.occupied_beds || 0),
    available_oxygen_cylinders: Number(data.available_oxygen_cylinders || 0),
    icu_occupied: Number(data.icu_occupied || 0),
    ventilators_available: Number(data.ventilators_available || 0),
  };

  if (data.id) {
    const res = await api.patch(`hospital-status/${data.id}/`, payload);
    return res.data;
  }

  const res = await api.post("hospital-status/", payload);
  return res.data;
}