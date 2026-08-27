import React from "react";

const cards = [
  {
    icon: "💉",
    title: "Best Treatment",
    desc: "Top specialists & modern equipment",
  },
  {
    icon: "🚑",
    title: "Emergency Help",
    desc: "24/7 emergency services",
  },
  {
    icon: "🏥",
    title: "Medical Staff",
    desc: "Caring and skilled team",
  },
  {
    icon: "👨‍⚕️",
    title: "Qualified Doctors",
    desc: "Board-certified professionals",
  },
];

export default function FeaturesSection() {
  return (
    <section className="features w-full bg-white">
      <div className="section-inner">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {cards.map((c, i) => (
            <div
              key={i}
              className="feature-card bg-white text-center p-6 rounded-xl shadow-md hover:shadow-lg transition transform hover:-translate-y-1"
            >
              <div className="text-4xl mb-3">{c.icon}</div>
              <h4 className="text-lg font-semibold text-blue-700 mb-2">
                {c.title}
              </h4>
              <p className="text-gray-600 text-sm">{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
