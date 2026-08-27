// src/pages/Prescriptions.jsx
import React from "react";

export default function Prescriptions() {
  return (
    <div className="container">
      <h2>Prescriptions</h2>
      <p>
        Build your prescription management UI here.  
        Use <code>api.get("prescriptions/")</code> to fetch all prescriptions from the backend.  
        You can also create new prescriptions using <code>api.post("prescriptions/")</code>.
      </p>
    </div>
  );
}
