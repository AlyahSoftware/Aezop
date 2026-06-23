import React from "react";
import { Button } from "antd";

const TopGigsSection = () => {
  const gigs = [
    {
      title: "Fullstack Web Development - React & Node.js",
      freelancer: "Henok A.",
      price: 350,
    },
    {
      title: "Mobile App Design - Figma & Adobe XD",
      freelancer: "Mariam T.",
      price: 250,
    },
    {
      title: "Digital Marketing Campaign",
      freelancer: "Daniel K.",
      price: 150,
    },
    {
      title: "Content Writing & SEO Optimization",
      freelancer: "Sara B.",
      price: 120,
    },
  ];

  return (
    <section style={{ padding: "80px 20px", background: "#f5f7ff" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", textAlign: "center" }}>
        <h2 style={{ fontSize: "2.5rem", fontWeight: 800, marginBottom: "1rem" }}>
          Top Freelance Gigs
        </h2>
        <p style={{ fontSize: "1.2rem", marginBottom: "3rem", color: "#555" }}>
          Explore the most popular gigs from talented freelancers on Aezop
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "30px",
          }}
        >
          {gigs.map((gig, idx) => (
            <div
              key={idx}
              style={{
                background: "#fff",
                padding: "25px",
                borderRadius: "15px",
                boxShadow: "0 6px 25px rgba(0,0,0,0.08)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transition: "all 0.3s ease",
                cursor: "pointer",
              }}
            >
              <h3 style={{ fontWeight: 700, marginBottom: "10px", fontSize: "1.2rem" }}>
                {gig.title}
              </h3>
              <p style={{ color: "#555", marginBottom: "10px", fontSize: "0.9rem" }}>
                By {gig.freelancer}
              </p>
              <p style={{ fontWeight: 600, marginBottom: "15px", fontSize: "1rem" }}>
                ${gig.price}
              </p>
              <Button
                type="primary"
                style={{
                  background: "linear-gradient(135deg, #1a3a6a 0%, #4facfe 100%)",
                  border: "none",
                  borderRadius: "10px",
                  fontWeight: 600,
                }}
              >
                View Gig
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TopGigsSection;
