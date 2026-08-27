import React from "react";
import "../styles.css";

export default function ContactSection() {
  return (
    <section className="contact-section" id="contact">
      <div className="contact-container">
        <div className="contact-info">
          <h2>Contact Us</h2>
          <p>
            We’d love to hear from you! Whether you need to book an appointment
            or have a question about our services, our team is ready to help.
          </p>
          <ul>
            <li>📞 +91 98765 43210</li>
            <li>📧 careplus@hospital.com</li>
            <li>📍 12 Health Street, Bengaluru, India</li>
          </ul>
        </div>
        <div className="contact-form-box">
          <form>
            <input type="text" placeholder="Full Name" required />
            <input type="email" placeholder="Email Address" required />
            <textarea placeholder="Your Message" rows="4" required></textarea>
            <button type="submit">Send Message</button>
          </form>
        </div>
      </div>
    </section>
  );
}
