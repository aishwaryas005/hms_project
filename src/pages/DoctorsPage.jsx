// src/pages/DoctorsPage.jsx
import React, {useEffect, useState} from "react";
import api from "../api/api";

export default function DoctorsPage(){
  const [doctors, setDoctors] = useState([]);
  useEffect(()=>{
    async function load(){
      try {
        const res = await api.get("users/?role=doctor");
        setDoctors(res.data);
      } catch(e) {
        console.error(e);
      }
    }
    load();
  },[]);
  return (
    <div className="container page-doctors">
      <h1>Our Doctors</h1>
      <div className="doctors-grid">
        {doctors.map(d => (
          <div className="doc-card" key={d.id}>
            <img src={d.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(d.username)}`} alt={d.username}/>
            <h3>{d.username}</h3>
            <p className="spec">{d.specialty || "General"}</p>
            <p><a className="contact-doc" href={`mailto:${d.email}`}>Contact</a></p>
          </div>
        ))}
      </div>
    </div>
  );
}
