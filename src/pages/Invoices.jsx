// src/pages/Invoices.jsx
import React from "react";

export default function Invoices() {
  return (
    <div className="container">
      <h2>Invoices</h2>
      <p>
        This page will display all invoices.  
        Use <code>api.get("invoices/")</code> to retrieve data, and 
        <code>api.post("invoices/")</code> to create new ones.
      </p>
    </div>
  );
}
