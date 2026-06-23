import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Typography, Space, Row, Col, Card, Modal, Form, Input } from "antd";
import { ArrowRightOutlined, SafetyOutlined, GlobalOutlined } from "@ant-design/icons";
import LoginModal from "../Auth/LoginModal"; // adjust path as needed

const { Title, Paragraph, Text } = Typography;

const FinalCTA = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Replace with actual auth state from context/store
  const [loginModalVisible, setLoginModalVisible] = useState(false);

  const showLoginModal = () => setLoginModalVisible(true);
  const hideLoginModal = () => setLoginModalVisible(false);

  const handlePostGigClick = () => {
    if (isAuthenticated) {
      navigate("/aezop-freelancer/gigs/create");
    } else {
      showLoginModal();
    }
  };

  // Placeholder for login success – update your actual auth logic
  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    hideLoginModal();
    navigate("/aezop-freelancer/gigs/create");
  };

  return (
    <div
      style={{
        padding: "96px 24px",
        background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative background elements */}
      <div
        style={{
          position: "absolute",
          top: -50,
          right: -50,
          width: 300,
          height: 300,
          background: "rgba(255,255,255,0.05)",
          borderRadius: "50%",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -80,
          left: -80,
          width: 400,
          height: 400,
          background: "rgba(255,255,255,0.03)",
          borderRadius: "50%",
          pointerEvents: "none",
        }}
      />

      <div style={{ maxWidth: 1000, margin: "0 auto", position: "relative", zIndex: 2 }}>
        {/* Badge */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div
            style={{
              display: "inline-block",
              background: "rgba(255,255,255,0.2)",
              backdropFilter: "blur(4px)",
              borderRadius: 40,
              padding: "6px 20px",
            }}
          >
            <Text style={{ color: "white", fontWeight: 500, fontSize: 14 }}>
              Join Africa's Growing Freelance Economy
            </Text>
          </div>
        </div>

        {/* Main Heading */}
        <Title
          level={1}
          style={{
            textAlign: "center",
            color: "white",
            fontSize: "3rem",
            fontWeight: 700,
            marginBottom: 24,
            lineHeight: 1.2,
          }}
        >
          Find Opportunities.
          <br />
          Hire Talent.
          <br />
          Build the Future.
        </Title>

        {/* Description */}
        <Paragraph
          style={{
            textAlign: "center",
            color: "#dbeafe",
            fontSize: 18,
            maxWidth: 650,
            margin: "0 auto 40px",
            lineHeight: 1.6,
          }}
        >
          Whether you're looking for your next project or searching for trusted
          professionals, Aezop provides the tools, protection, and network to
          help you succeed.
        </Paragraph>

        {/* Buttons */}
        <Space size="middle" wrap style={{ justifyContent: "center", display: "flex", marginBottom: 64 }}>
          <a
            onClick={handlePostGigClick}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "white",
              color: "#2563eb",
              borderRadius: 12,
              height: 52,
              padding: "0 28px",
              fontWeight: 600,
              fontSize: 16,
              textDecoration: "none",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              transition: "transform 0.2s, box-shadow 0.2s",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.02)";
              e.currentTarget.style.boxShadow = "0 6px 16px rgba(0,0,0,0.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
            }}
          >
            Get Started Free
            <ArrowRightOutlined />
          </a>
          <a
            href="/gigs"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "transparent",
              border: "1px solid white",
              color: "white",
              borderRadius: 12,
              height: 52,
              padding: "0 28px",
              fontWeight: 600,
              fontSize: 16,
              textDecoration: "none",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "white";
              e.currentTarget.style.color = "#2563eb";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "white";
            }}
          >
            Browse Talent
          </a>
        </Space>

        {/* Stats Cards (Secure & Global) */}
        <Row gutter={[32, 32]} justify="center">
          <Col xs={24} sm={12} md={8}>
            <Card
              bordered={false}
              style={{
                background: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(8px)",
                borderRadius: 20,
                textAlign: "center",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
              bodyStyle={{ padding: "24px 16px" }}
            >
              <SafetyOutlined style={{ fontSize: 40, color: "#bfdbfe", marginBottom: 12 }} />
              <Title level={3} style={{ color: "white", marginBottom: 8, fontWeight: 700 }}>
                Secure
              </Title>
              <Text style={{ color: "#dbeafe", fontSize: 14 }}>Escrow Payments</Text>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Card
              bordered={false}
              style={{
                background: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(8px)",
                borderRadius: 20,
                textAlign: "center",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
              bodyStyle={{ padding: "24px 16px" }}
            >
              <GlobalOutlined style={{ fontSize: 40, color: "#bfdbfe", marginBottom: 12 }} />
              <Title level={3} style={{ color: "white", marginBottom: 8, fontWeight: 700 }}>
                Global
              </Title>
              <Text style={{ color: "#dbeafe", fontSize: 14 }}>Opportunities</Text>
            </Card>
          </Col>
        </Row>
      </div>

      {/* Login Modal */}
      <LoginModal
        visible={loginModalVisible}
        onClose={hideLoginModal}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
};

export default FinalCTA;