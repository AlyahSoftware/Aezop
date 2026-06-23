import React from "react";
import { Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Lottie from "lottie-react";
import { Helmet } from "react-helmet";

// Lottie animation
import WorkAnimation from "../../assets/lotties/work.json";

const Hero = () => {
  const navigate = useNavigate();

  return (
    <>
      <Helmet>
        <title>Aezop – Ethiopia's Premier Freelance Marketplace | Hire Top Talent</title>
        <meta
          name="description"
          content="Ethiopia's leading platform connecting businesses with skilled freelancers. Secure Telebirr payments, verified professionals, and seamless collaboration."
        />
        <meta
          name="keywords"
          content="Aezop, Ethiopian freelancers, hire developers Africa, Telebirr payments, freelance marketplace Ethiopia"
        />
        <meta property="og:title" content="Aezop – Ethiopia's #1 Freelance Platform" />
        <meta property="og:description" content="Connect with Africa's top talent through Ethiopia's premier freelance marketplace" />
        <meta property="og:type" content="website" />
      </Helmet>

      {/* Modern Global Reset & Style Adjustments */}
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

          .hero-section {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            position: relative;
            min-height: 540px;
            height: auto;
            overflow: hidden;
            display: flex;
            align-items: center;
            background-color: #07111e;
            background-image: 
              radial-gradient(circle at 15% 25%, rgba(99, 162, 211, 0.22) 0%, transparent 45%),
              radial-gradient(circle at 85% 75%, rgba(236, 199, 78, 0.14) 0%, transparent 50%);
            padding: 60px 8%;
          }

          .hero-grid {
            display: grid;
            grid-template-columns: 1.25fr 0.75fr;
            gap: 60px;
            align-items: center;
            width: 100%;
            max-width: 1300px;
            margin: 0 auto;
            position: relative;
            z-index: 2;
          }

          .hero-primary-btn {
            background: linear-gradient(135deg, #1a3a6a 0%, rgb(99, 162, 211) 100%) !important;
            box-shadow: 0 4px 14px rgba(99, 162, 211, 0.25) !important;
          }

          .hero-primary-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(99, 162, 211, 0.45) !important;
          }

          .hero-secondary-btn {
            background: linear-gradient(135deg, #b89527 0%, rgb(236, 199, 78) 100%) !important;
            box-shadow: 0 4px 14px rgba(236, 199, 78, 0.2) !important;
          }

          .hero-secondary-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(236, 199, 78, 0.35) !important;
          }

          .trust-pill {
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.08);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            backdrop-filter: blur(10px);
            transition: all 0.2s ease;
          }

          .trust-pill:hover {
            background: rgba(255, 255, 255, 0.06);
            border: 1px solid rgba(255, 255, 255, 0.15);
            transform: translateY(-1px);
          }

          @media (max-width: 991px) {
            .hero-section {
              padding: 80px 5%;
            }
            .hero-grid {
              grid-template-columns: 1fr;
              text-align: center;
              gap: 40px;
            }
            .hero-badge-container {
              justify-content: center !important;
              display: flex;
            }
            .hero-buttons-container, .trust-bar {
              justify-content: center !important;
            }
            .lottie-outer-wrap {
              order: -1; 
              max-width: 320px;
              margin: 0 auto;
            }
          }

          @media (max-width: 576px) {
            .hero-btn {
              width: 100% !important;
            }
          }
        `}
      </style>

      <section className="hero-section">
        <div className="hero-grid">
          
          {/* Left Side Elements */}
          <div className="hero-text-content">
            <div className="hero-badge-container">
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "6px 16px",
                  borderRadius: "100px",
                  background: "rgba(99, 162, 211, 0.12)",
                  border: "1px solid rgba(99, 162, 211, 0.25)",
                  color: "rgb(99, 162, 211)",
                  fontSize: "0.78rem",
                  fontWeight: "600",
                  letterSpacing: "1px",
                  marginBottom: "1.25rem",
                  textTransform: "uppercase",
                }}
              >
                
              </div>
            </div>

            <h1
              style={{
                fontSize: "clamp(2.4rem, 4.8vw, 3.6rem)",
                fontWeight: 800,
                marginBottom: "1.25rem",
                lineHeight: 1.15,
                color: "#ffffff",
                letterSpacing: "-1px",
              }}
            >
              Africa's <span style={{ color: "rgb(236, 199, 78)" }}>Trusted</span> Freelance Network
            </h1>
            
            <p
              style={{
                fontSize: "clamp(1.05rem, 1.8vw, 1.15rem)",
                marginBottom: "2.5rem",
                color: "#94a3b8",
                maxWidth: "640px",
                lineHeight: "1.6",
                fontWeight: "400"
              }}
            >
              Hire verified freelancers, manage projects securely, and pay with confidence through Aezop's escrow-protected marketplace.
            </p>

            {/* CTAs */}
            <div
              className="hero-buttons-container"
              style={{
                display: "flex",
                gap: "14px",
                flexWrap: "wrap",
                marginBottom: "3rem"
              }}
            >
              <Button
                className="hero-btn hero-primary-btn"
                onClick={() => navigate("/gigs")}
                style={{
                  fontWeight: "600",
                  padding: "14px 34px",
                  borderRadius: "10px",
                  border: "none",
                  minWidth: "190px",
                  fontSize: "0.95rem",
                  letterSpacing: "0.3px",
                  transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                  color: "#ffffff"
                }}
              >
                Hire Talent Today
              </Button>
              
              <Button
                className="hero-btn hero-secondary-btn"
                onClick={() => navigate("/jobs")}
                style={{
                  fontWeight: "600",
                  padding: "14px 34px",
                  borderRadius: "10px",
                  border: "none",
                  color: "#07111e",
                  minWidth: "190px",
                  fontSize: "0.95rem",
                  letterSpacing: "0.3px",
                  transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)"
                }}
              >
                Find Work
              </Button>
            </div>

            {/* Premium Trust Architecture - Updated with 4 items */}
            <div className="trust-bar" style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              {[
                { icon: "🛡️", title: "Escrow Protection" },
                { icon: "✓", title: "Verified Freelancers" },
                { icon: "🏢", title: "Verified Clients" },
                { icon: "⚖️", title: "Dispute Resolution" },
              ].map((item, index) => (
                <div
                  key={index}
                  className="trust-pill"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 18px",
                    borderRadius: "100px",
                    color: "#e2e8f0",
                    fontSize: "0.85rem",
                    fontWeight: "500",
                  }}
                >
                  <span style={{ fontSize: "1rem" }}>{item.icon}</span>
                  <span>{item.title}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Side Graphic Layout */}
          <div className="lottie-outer-wrap">
            <div 
              style={{
                width: "100%",
                maxWidth: "380px",
                margin: "0 auto",
                filter: "drop-shadow(0px 20px 40px rgba(0,0,0,0.35))"
              }}
            >
              <Lottie
                animationData={WorkAnimation}
                loop={true}
                style={{ width: "100%", height: "100%" }}
              />
            </div>
          </div>

        </div>
      </section>
    </>
  );
};

export default Hero;