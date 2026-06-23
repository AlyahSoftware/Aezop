import React from "react";
import { motion } from "framer-motion";

const HowItWorksSection = () => {
  const steps = [
    {
      title: "Sign Up & Create Profile",
      description:
        "Join Aezop as a freelancer or client and set up a professional profile that stands out."
    },
    {
      title: "Browse Jobs or Post Gigs",
      description:
        "Explore freelance opportunities or post your own projects with ease."
    },
    {
      title: "Work, Get Paid, & Grow",
      description:
        "Deliver quality work, receive secure payments, and build your portfolio."
    }
  ];

  return (
    <section
      style={{
        padding: "90px 20px",
        background: "linear-gradient(135deg, #f9fafc 0%, #f0f4ff 100%)"
      }}
    >
      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          textAlign: "center"
        }}
      >
        {/* Section Header */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2
            style={{
              fontSize: "2.6rem",
              fontWeight: 800,
              marginBottom: "1rem",
              color: "#1a2b49",
              lineHeight: 1.2
            }}
          >
            How <span style={{ color: "#3b82f6" }}>Aezop</span> Works
          </h2>
          <p
            style={{
              fontSize: "1.15rem",
              marginBottom: "3.5rem",
              color: "#555",
              maxWidth: "600px",
              margin: "0 auto"
            }}
          >
            Getting started is simple. Just 3 easy steps to connect freelancers
            and clients seamlessly.
          </p>
        </motion.div>

        {/* Steps Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "30px"
          }}
        >
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: idx * 0.15 }}
              viewport={{ once: true }}
              style={{
                background: "white",
                padding: "35px 25px",
                borderRadius: "18px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                position: "relative",
                textAlign: "left",
                transition: "all 0.3s ease",
                cursor: "default"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-8px)";
                e.currentTarget.style.boxShadow =
                  "0 16px 30px rgba(0,0,0,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 10px 25px rgba(0,0,0,0.08)";
              }}
            >
              {/* Step Number */}
              <div
                style={{
                  width: "46px",
                  height: "46px",
                  borderRadius: "50%",
                  background:
                    "linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  color: "white",
                  fontSize: "1.1rem",
                  marginBottom: "18px",
                  boxShadow: "0 4px 10px rgba(59,130,246,0.3)"
                }}
              >
                {idx + 1}
              </div>

              {/* Step Title */}
              <h3
                style={{
                  fontSize: "1.35rem",
                  fontWeight: 700,
                  marginBottom: "12px",
                  color: "#1a2b49"
                }}
              >
                {step.title}
              </h3>

              {/* Step Description */}
              <p
                style={{
                  color: "#666",
                  fontSize: "1rem",
                  lineHeight: 1.6,
                  marginBottom: 0
                }}
              >
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
