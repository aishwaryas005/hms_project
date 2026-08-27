import React from "react";
import "../styles.css";

const doctors = [
  {
    name: "Dr. Riley Don",
    specialty: "Cardiologist",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    name: "Dr. Emily Ross",
    specialty: "Pediatrician",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
  },
  {
    name: "Dr. Alex Rivera",
    specialty: "Neurologist",
    image: "https://randomuser.me/api/portraits/men/48.jpg",
  },
  {
    name: "Dr. Claire Adams",
    specialty: "Dermatologist",
    image: "https://randomuser.me/api/portraits/women/68.jpg",
  },
];

export default function TeamSection() {
  return (
    <section className="team-section" id="team">
      <h2>Our Team</h2>
      <div className="team-grid">
        {doctors.map((doc, index) => (
          <div className="doctor-card" key={index}>
            <img src={doc.image} alt={doc.name} />
            <h3>{doc.name}</h3>
            <p>{doc.specialty}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
