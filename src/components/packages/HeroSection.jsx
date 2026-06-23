import React from "react";
import { Row, Col, Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const navigate = useNavigate();
  const handleGigsClick = () => navigate("/gigs");
  const handleProjectsClick = () => navigate("/jobs");

  const coins = Array.from({ length: 4 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    delay: `${Math.random() * 5}s`,
    size: `${50 + Math.random() * 20}px`,
  }));

  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        color: "#fff8e1",
        padding: "110px 20px",
        textAlign: "center",
        minHeight: "100vh",
        margin:'4px 24px  24px '
      }}
    >
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          zIndex: 0,
          opacity: 0.6, // transparency for text readability
        }}
      >
        <source src="/back3.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Semi-Transparent Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0, 0, 0, 0.3)",
          zIndex: 1,
        }}
      ></div>

      {/* Glowing Golden Light Beams */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          width: "200%",
          height: "200%",
          background:
            "radial-gradient(circle at 50% 0%, rgba(255,215,0,0.15), transparent 60%)",
          transform: "translateX(-50%)",
          zIndex: 2,
        }}
      ></div>

      {/* Square Grid Lines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,215,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,215,0,0.1) 1px, transparent 1px)",
          backgroundSize: "30px 30px",
          zIndex: 3,
        }}
      ></div>

      {/* Floating Gold Coins */}
      {coins.map((coin) => (
        <div
          key={coin.id}
          style={{
            position: "absolute",
            left: coin.left,
            top: coin.top,
            width: coin.size,
            height: coin.size,
            background: "radial-gradient(circle, #FFD700, #B8860B)",
            borderRadius: "50%",
            border: "2px solid rgba(255, 223, 0, 0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.65rem",
            fontWeight: "bold",
            color: "#000",
            textShadow: "0 0 3px rgba(255,215,0,0.8)",
            opacity: 0.5,
            animation: `floatCoin 9s infinite ease-in-out`,
            animationDelay: coin.delay,
            zIndex: 4,
            boxShadow: "0 0 10px rgba(255,215,0,0.6)",
          }}
        >
          Aezop
        </div>
      ))}

      {/* Hero Content */}
      <Row className="justify-content-center" style={{ position: "relative", zIndex: 5 }}>
        <Col md={10} lg={8}>
          <h1
            style={{
              fontSize: "3rem",
              fontWeight: "900",
              lineHeight: "1.2",
              marginBottom: "1.5rem",
              textShadow: "0 0 20px rgba(255,215,0,0.5)",
            }}
          >
            Welcome to <span style={{ color: "#FFD700" }}>Aezop</span> — The Digital Land of Gold
          </h1>

          <p
            style={{
              maxWidth: "720px",
              margin: "0 auto 2.5rem",
              fontSize: "1.25rem",
              color: "#fffde7",
              lineHeight: "1.7",
              textShadow: "0 0 8px rgba(0,0,0,0.5)",
            }}
          >
            Explore a world where digital opportunities are as valuable as gold.  
            Trade skills, discover premium gigs, and uncover treasures in the  
            global marketplace — right from your screen.
          </p>

          {/* Call to Actions */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "20px",
              flexWrap: "wrap",
            }}
          >
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip id="tooltip-gigs">
                  Browse and offer your best gigs to the world!
                </Tooltip>
              }
            >
              <Button
                style={{
                  background: "linear-gradient(45deg, #FFD700, #FFA000)",
                  color: "#000",
                  fontWeight: "700",
                  padding: "14px 38px",
                  borderRadius: "40px",
                  boxShadow: "0 0 20px rgba(255,215,0,0.5)",
                  border: "none",
                  fontSize: "1rem",
                  transition: "0.3s ease",
                }}
                onMouseEnter={(e) =>
                  (e.target.style.boxShadow = "0 0 35px rgba(255,215,0,0.8)")
                }
                onMouseLeave={(e) =>
                  (e.target.style.boxShadow = "0 0 20px rgba(255,215,0,0.5)")
                }
                onClick={handleGigsClick}
              >
                ✨ Explore Gigs
              </Button>
            </OverlayTrigger>

            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip id="tooltip-jobs">
                  Discover exciting jobs from trusted clients!
                </Tooltip>
              }
            >
              <Button
                style={{
                  background: "linear-gradient(45deg, #FFA000, #FF6F00)",
                  color: "#fff",
                  fontWeight: "700",
                  padding: "14px 38px",
                  borderRadius: "40px",
                  boxShadow: "0 0 20px rgba(255,140,0,0.5)",
                  border: "none",
                  fontSize: "1rem",
                  transition: "0.3s ease",
                }}
                onMouseEnter={(e) =>
                  (e.target.style.boxShadow = "0 0 35px rgba(255,140,0,0.8)")
                }
                onMouseLeave={(e) =>
                  (e.target.style.boxShadow = "0 0 20px rgba(255,140,0,0.5)")
                }
                onClick={handleProjectsClick}
              >
                💎 Explore Jobs
              </Button>
            </OverlayTrigger>
          </div>
        </Col>
      </Row>

      <style>
        {`
          @keyframes floatCoin {
            0% { transform: translateY(0) rotate(0deg); }
            50% { transform: translateY(-25px) rotate(180deg); }
            100% { transform: translateY(0) rotate(360deg); }
          }
          /* Tooltip styling */
          .tooltip-inner {
            background-color: rgba(0,0,0,0.75);
            color: #fff;
            font-weight: 500;
          }
          @media (min-width: 768px) {
            h1 {
              font-size: 3.5rem !important;
            }
            p {
              font-size: 1.35rem !important;
            }
          }
        `}
      </style>
    </section>
  );
};

export default Hero;
