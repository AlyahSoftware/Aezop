import React, { useState, useEffect } from "react";
import { Button } from "antd";
import { useNavigate } from "react-router-dom";
import Lottie from "lottie-react";
import PostGigAnimation from "../../assets/lotties/Laptop.json"; 

// Import the same modals used in the Navbar
import RegisterModal from "../Auth/RegisterModal";
import LoginModal from "../Auth/LoginModal";
import { fetchUser } from "../../services/api";

const PostGigCTASection = () => {
  const navigate = useNavigate();
  const [isRegisterModalVisible, setIsRegisterModalVisible] = useState(false);
  const [isLoginModalVisible, setIsLoginModalVisible] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check auth status on load (to decide if buttons should open modals or redirect)
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const data = await fetchUser();
        if (data) setIsAuthenticated(true);
      } catch (error) {
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  }, []);

  // Modal toggle handlers
  const showRegisterModal = () => {
    setIsRegisterModalVisible(true);
    setIsLoginModalVisible(false);
  };

  const showLoginModal = () => {
    setIsLoginModalVisible(true);
    setIsRegisterModalVisible(false);
  };

  const handlePostGigClick = () => {
    if (isAuthenticated) {
      navigate("/aezop-freelancer/gigs/create"); // Redirect if already logged in
    } else {
      showLoginModal(); // Go to login as requested
    }
  };

  const handleJoinNowClick = () => {
    if (isAuthenticated) {
      navigate("/aezop-freelancer"); // Redirect if already logged in
    } else {
      showRegisterModal(); // Go to signup as requested
    }
  };

  return (
    <section
      style={{
        position: "relative",
        padding: "100px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #1a3a6a 0%, #4facfe 100%)",
        color: "white",
        overflow: "hidden",
        borderRadius: "20px",
        margin: "60px 20px",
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
          opacity: 0.15,
        }}
      >
        <Lottie
          animationData={PostGigAnimation}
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
          maxWidth: "800px",
        }}
      >
        <h2
          style={{
            fontSize: "clamp(2rem, 4vw, 3rem)",
            fontWeight: 800,
            marginBottom: "20px",
            lineHeight: 1.2,
            color: "#FFD700",
          }}
        >
          Post Your Gig & Grow Your Freelance Career
        </h2>

        <p
          style={{
            fontSize: "1.2rem",
            marginBottom: "40px",
            color: "rgba(255, 255, 255, 0.9)",
          }}
        >
          Reach thousands of potential clients across Africa. Showcase your skills
          and earn more with Aezop!
        </p>

        <div style={{ display: "flex", gap: "20px", justifyContent: "center", flexWrap: "wrap" }}>
          <Button
            type="primary"
            onClick={handlePostGigClick} // Trigger Login Modal
            style={{
              background: "linear-gradient(135deg, #FFD700 0%, #D4AF37 100%)",
              color: "#1a3a6a",
              border: "none",
              padding: "12px 30px",
              fontWeight: 600,
              borderRadius: "10px",
              height: "auto"
            }}
          >
              Join Now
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

export default PostGigCTASection;