import React from "react";

export default function WhyChooseUs() {
  return (
    <section className="why">
      <div className="why-inner">
        {/* Floating doctor image */}
        <div className="why-img floating-doctor">
          <img
            src="https://plus.unsplash.com/premium_photo-1681843126728-04eab730febe?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8bWVkaWNhbCUyMHRlYW18ZW58MHx8MHx8fDA%3D&fm=jpg&q=60&w=3000"
            alt="Care Doctor"
          />
        </div>

        {/* Text content */}
        <div className="why-text">
          <h2>
            Why Choose <span className="highlight">CarePlus?</span>
          </h2>
          <p>
            Experienced staff, modern facilities, and compassionate care. We
            focus on outcomes and patient safety.
          </p>
          <ul>
            <li>Professional clinical staff</li>
            <li>Advanced diagnostics</li>
            <li>24/7 patient support</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
