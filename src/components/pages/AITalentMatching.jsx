import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BulbOutlined,
  SearchOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined,
  RiseOutlined,
} from "@ant-design/icons";
import { Row, Col, Card, Typography, Space, Button, Divider } from "antd";
import LoginModal from "../Auth/LoginModal"; // adjust path as needed

const { Title, Paragraph, Text } = Typography;

const AITalentMatching = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false); // replace with actual auth state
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

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    hideLoginModal();
    navigate("/aezop-freelancer/gigs/create");
  };

  const features = [
    {
      icon: <BulbOutlined style={{ fontSize: 28 }} />,
      title: "Smart Recommendations",
      description:
        "Instantly discover freelancers that best fit your project requirements.",
    },
    {
      icon: <SearchOutlined style={{ fontSize: 28 }} />,
      title: "Skill-Based Matching",
      description:
        "Match talent using verified skills, expertise, and project history.",
    },
    {
      icon: <ThunderboltOutlined style={{ fontSize: 28 }} />,
      title: "Faster Hiring",
      description:
        "Reduce hiring time by automatically identifying qualified candidates.",
    },
    {
      icon: <CheckCircleOutlined style={{ fontSize: 28 }} />,
      title: "Verification-Aware Ranking",
      description:
        "Prioritize trusted and verified professionals for better outcomes.",
    },
    {
      icon: <RiseOutlined style={{ fontSize: 28 }} />,
      title: "Success Prediction",
      description:
        "Recommend freelancers with proven performance on similar projects.",
    },
  ];

  return (
    <div
      style={{
        padding: "56px 24px",
        background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)",
      }}
    >
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <Space direction="vertical" size="small">
            <div
              style={{
                display: "inline-block",
                background: "rgba(59,130,246,0.2)",
                borderRadius: 40,
                padding: "2px 16px",
                backdropFilter: "blur(4px)",
              }}
            >
              <Text style={{ color: "#60a5fa", fontWeight: 500, fontSize: 13 }}>
                AI-Powered Technology
              </Text>
            </div>
            <Title
              level={1}
              style={{
                margin: 0,
                fontSize: 40,
                fontWeight: 700,
                color: "white",
              }}
            >
              AI-Powered Talent Matching
            </Title>
            <Divider
              style={{
                width: 60,
                minWidth: 60,
                margin: "8px auto",
                borderColor: "#3b82f6",
                borderWidth: 2,
              }}
            />
            <Paragraph
              style={{
                fontSize: 16,
                maxWidth: 600,
                margin: "0 auto",
                color: "#cbd5e1",
              }}
            >
              Find the right freelancer in minutes, not days. Aezop's intelligent
              matching technology helps connect projects with the most suitable
              professionals.
            </Paragraph>
          </Space>
        </div>

        {/* Features Grid */}
        <Row gutter={[16, 16]}>
          {features.map((feature, idx) => (
            <Col xs={24} sm={12} lg={24 / 5} key={idx}>
              <Card
                hoverable
                style={{
                  height: "100%",
                  background: "rgba(255,255,255,0.05)",
                  backdropFilter: "blur(10px)",
                  borderRadius: 20,
                  border: "1px solid rgba(255,255,255,0.1)",
                  transition: "all 0.3s ease",
                }}
                bodyStyle={{ padding: 20 }}
              >
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: "rgba(59,130,246,0.2)",
                    marginBottom: 16,
                    color: "#60a5fa",
                  }}
                >
                  {feature.icon}
                </div>
                <Title level={4} style={{ color: "white", marginBottom: 8, fontWeight: 600, fontSize: 18 }}>
                  {feature.title}
                </Title>
                <Paragraph style={{ color: "#cbd5e1", margin: 0, fontSize: 13, lineHeight: 1.4 }}>
                  {feature.description}
                </Paragraph>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Call to Action */}
        <div style={{ textAlign: "center", marginTop: 48 }}>
          <Title level={4} style={{ color: "white", marginBottom: 8, fontSize: 22 }}>
            Let Aezop AI Help You Hire Smarter
          </Title>
          <Paragraph style={{ color: "#cbd5e1", maxWidth: 600, margin: "0 auto 24px", fontSize: 14 }}>
            Discover trusted professionals faster with intelligent matching and
            verification-aware recommendations.
          </Paragraph>
          <Space size="middle" wrap>
            <Button
              type="primary"
              size="middle"
              onClick={handlePostGigClick}
              style={{
                background: "#3b82f6",
                borderColor: "#3b82f6",
                borderRadius: 10,
                height: 40,
                padding: "0 28px",
                fontWeight: 500,
              }}
            >
              Post a Project
            </Button>
            <Button
              size="middle"
              href="/gigs"
              style={{
                background: "transparent",
                borderColor: "white",
                color: "white",
                borderRadius: 10,
                height: 40,
                padding: "0 28px",
                fontWeight: 500,
              }}
            >
              Browse Talent
            </Button>
          </Space>
        </div>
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

export default AITalentMatching;