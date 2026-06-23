import React, { useState, useEffect } from "react";
import { Button } from "antd";
import { PlayCircleOutlined, CheckCircleOutlined, TeamOutlined, SafetyCertificateOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import Lottie from "lottie-react";
import ManagedServiceAnimation from "../../assets/lotties/Laptop.json";

// Import Auth Modals and API
import RegisterModal from "../Auth/RegisterModal";
import LoginModal from "../Auth/LoginModal";
import { fetchUser } from "../../services/api";

const ManagedServiceCTASection = ({ onStartProject }) => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);
  const [isRegisterModalVisible, setIsRegisterModalVisible] = useState(false);
  const [isLoginModalVisible, setIsLoginModalVisible] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    
    // Check if user is logged in
    const checkAuth = async () => {
      try {
        const data = await fetchUser();
        if (data) setIsAuthenticated(true);
      } catch (error) {
        setIsAuthenticated(false);
      }
    };
    checkAuth();

    return () => clearTimeout(timer);
  }, []);

  // Modal Handlers
  const showRegisterModal = () => {
    setIsRegisterModalVisible(true);
    setIsLoginModalVisible(false);
  };

  const showLoginModal = () => {
    setIsLoginModalVisible(true);
    setIsRegisterModalVisible(false);
  };

  const handleStartProject = () => {
    if (isAuthenticated) {
      // If logged in, proceed to the target page
      if (onStartProject) {
        onStartProject();
      } else {
        navigate('/post-managed-project');
      }
    } else {
      // If not logged in, show the login modal
      showLoginModal();
    }
  };

  const features = [
    // You can add your feature objects back here
  ];

  return (
    <section
      style={{
        position: "relative",
        padding: "100px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #1a3a6a 0%, #2c5282 100%)",
        color: "white",
        overflow: "hidden",
        borderRadius: "20px",
        margin: "60px 20px",
        boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
        transition: "all 0.3s ease",
        transform: isVisible ? "translateY(0)" : "translateY(50px)",
        opacity: isVisible ? 1 : 0
      }}
    >
      {/* Background Lottie Animation */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: 0,
          opacity: 0.1,
        }}
      >
        <Lottie
          animationData={ManagedServiceAnimation}
          loop={true}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>

      {/* Content */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          textAlign: "center",
          maxWidth: "900px",
        }}
      >
        <h2
          style={{
            fontSize: "clamp(2rem, 4vw, 3.2rem)",
            fontWeight: 800,
            marginBottom: "20px",
            lineHeight: 1.2,
            background: "linear-gradient(135deg, #FFD700 0%, #D4AF37 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Managed by <span style={{ color: "#fff" }}>Aezop</span>
        </h2>

        <p
          style={{
            fontSize: "1.3rem",
            marginBottom: "15px",
            color: "rgba(255, 255, 255, 0.95)",
            fontWeight: 500,
          }}
        >
          Don't have the time to manage freelancers?
        </p>

        <p
          style={{
            fontSize: "1.1rem",
            marginBottom: "40px",
            color: "rgba(255, 255, 255, 0.85)",
            maxWidth: "700px",
            margin: "0 auto 40px",
            lineHeight: 1.6
          }}
        >
          Let us handle the complexity while you focus on your business growth.
        </p>

        {/* CTA Buttons */}
        <div style={{ 
          display: "flex", 
          gap: "20px", 
          justifyContent: "center", 
          flexWrap: "wrap",
          transform: isVisible ? "translateY(0)" : "translateY(20px)",
          opacity: isVisible ? 1 : 0,
          transition: "all 0.5s ease 0.4s"
        }}>
          <Button
            type="primary"
            size="large"
            onClick={handleStartProject}
            style={{
              background: "linear-gradient(135deg, #FFD700 0%, #D4AF37 100%)",
              color: "#1a3a6a",
              border: "none",
              padding: "15px 35px",
              fontWeight: 600,
              borderRadius: "12px",
              height: "auto",
              fontSize: "1.1rem",
              boxShadow: "0 4px 15px rgba(255, 215, 0, 0.3)"
            }}
          >
            Start Managed Project
          </Button>
        </div>
      </div>

      {/* Auth Modals */}
      <RegisterModal
        visible={isRegisterModalVisible}
        onCancel={() => setIsRegisterModalVisible(false)}
        showLoginModal={showLoginModal}
        socialUser={null}
      />
      <LoginModal
        visible={isLoginModalVisible}
        onCancel={() => setIsLoginModalVisible(false)}
        showRegisterModal={showRegisterModal}
      />
    </section>
  );
};

export default ManagedServiceCTASection;