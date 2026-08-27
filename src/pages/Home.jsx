import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Section components
import HeroSection from "../components/HeroSection";
import FeaturesSection from "../components/FeaturesSection";
import WhyChooseUs from "../components/WhyChooseUs";
import StatsSection from "../components/StatsSection";
import TeamSection from "../components/TeamSection";
import ContactSection from "../components/ContactSection";
import Footer from "../components/Footer"; // 👈 Added footer

export default function Home() {
  const location = useLocation();

  // Smooth scroll when navigating from Navbar
  useEffect(() => {
    if (location.state?.scrollTo) {
      const el = document.getElementById(location.state.scrollTo);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth" });
        }, 200);
      }
    }
  }, [location]);

  return (
    <main>
      {/* 🏠 Hero Section */}
      <section id="home">
        <HeroSection />
      </section>

      {/* ℹ️ About Section */}
      <section id="about">
        <WhyChooseUs />
      </section>

      {/* 👨‍⚕️ Doctors Section */}
      <section id="doctors">
        <TeamSection />
      </section>

      {/* 🧩 Services Section */}
      <section id="services">
        <FeaturesSection />
      </section>

      {/* 📊 Stats Section */}
      <section id="stats">
        <StatsSection />
      </section>

      {/* ✉️ Contact Section */}
      <section id="contact">
        <ContactSection />
      </section>

      {/* ⚫ Footer (Copyright) */}
      <Footer />
    </main>
  );
}
