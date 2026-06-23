import React from "react";
import { Button } from "antd";
import { ArrowRightOutlined } from "@ant-design/icons";

const CallToActionSection = () => {
  return (
    <section
      style={{
        position: "relative",
        background: "linear-gradient(135deg, #1a3a6a 0%, #4facfe 100%)",
        color: "#fff",
        padding: "80px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        overflow: "hidden"
      }}
    >
      {/* Decorative Floating Circles */}
      <div
        style={{
          position: "absolute",
          width: "300px",
          height: "300px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.05)",
          top: "-50px",
          left: "-50px",
          zIndex: 0,
          filter: "blur(100px)"
        }}
      />
      <div
        style={{
          position: "absolute",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.08)",
          bottom: "-100px",
          right: "-100px",
          zIndex: 0,
          filter: "blur(120px)"
        }}
      />

      {/* Main Content */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          maxWidth: "900px",
        }}
      >
        <h2
          style={{
            fontSize: "clamp(2rem, 5vw, 3rem)",
            fontWeight: 800,
            marginBottom: "1rem",
            lineHeight: 1.2,
            background: "linear-gradient(90deg, #FFD700, #FF8C00)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent"
          }}
        >
          Ready to Take Your Freelance Career to the Next Level?
        </h2>

        <p
          style={{
            fontSize: "1.25rem",
            marginBottom: "2.5rem",
            color: "rgba(255,255,255,0.9)",
            maxWidth: "700px",
            margin: "0 auto 2.5rem"
          }}
        >
          Join thousands of freelancers on Aezop today. Browse jobs, get hired, and grow your career with Africa's top clients.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "20px",
            justifyContent: "center"
          }}
        >
          <Button
            type="primary"
            size="large"
            style={{
              background: "linear-gradient(135deg, #FFD700 0%, #FF8C00 100%)",
              border: "none",
              fontWeight: 600,
              padding: "0 40px",
              borderRadius: "10px",
              boxShadow: "0 6px 20px rgba(0,0,0,0.3)"
            }}
          >
            Join as Freelancer <ArrowRightOutlined />
          </Button>

          <Button
            type="default"
            size="large"
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.3)",
              color: "#fff",
              fontWeight: 600,
              padding: "0 40px",
              borderRadius: "10px",
              boxShadow: "0 6px 20px rgba(0,0,0,0.2)"
            }}
          >
            Browse Jobs
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CallToActionSection;
