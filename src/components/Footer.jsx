import React from "react";

export default function Footer() {
  return (
    <footer className="footer-contact">
      <div className="footer-inner">
        <div className="footer-col">
          <h4>About CarePlus</h4>
          <p>
            Delivering trusted healthcare with modern facilities and compassionate care for
            every patient since 2017.
          </p>
        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="#home">Home</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#doctors">Doctors</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Contact Us</h4>
          <ul>
            <li>📞 +91 98765 43210</li>
            <li>📧 careplus@hospital.com</li>
            <li>📍 12 Health Street, Bengaluru, India</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        © 2025 CarePlus Hospital. All rights reserved.
      </div>
    </footer>
  );
}
