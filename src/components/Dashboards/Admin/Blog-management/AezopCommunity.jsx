import React from "react";
import { Row, Col, Typography, Button, Space, Statistic } from "antd";
import { TeamOutlined } from "@ant-design/icons";
import { motion } from "framer-motion";

const { Title, Paragraph } = Typography;

const communityStats = [
  { label: "Members", value: "12.5K+" },
  { label: "Projects Shared", value: "3.2K+" },
  { label: "Active Discussions", value: "890+" },
  { label: "Countries Reached", value: "45+" },
];

const HeroSection = ({ setJoinModalVisible }) => {
  return (
    <div
      style={{
        background: "linear-gradient(135deg, #1e3c72 0%, #736830ff 100%)",
        color: "white",
        padding: "80px 0",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative blurred circles */}
      <div
        style={{
          position: "absolute",
          top: "-100px",
          left: "-100px",
          width: "300px",
          height: "300px",
          background: "rgba(255, 255, 255, 0.15)",
          borderRadius: "50%",
          filter: "blur(80px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-150px",
          right: "-150px",
          width: "400px",
          height: "400px",
          background: "rgba(255, 255, 255, 0.15)",
          borderRadius: "50%",
          filter: "blur(120px)",
        }}
      />

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px" }}>
        <Row gutter={[48, 48]} align="middle" justify="space-between">
          {/* Left Side - Text */}
          <Col xs={24} md={12}>
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <Title
                level={1}
                style={{
                  color: "white",
                  marginBottom: "16px",
                  fontSize: "clamp(2rem, 5vw, 3.5rem)",
                  fontWeight: 700,
                  lineHeight: 1.2,
                }}
              >
                Welcome to{" "}
                <span style={{ color: "#ffd666" }}>Aezop Community</span>
              </Title>
              <Paragraph
                style={{
                  fontSize: "clamp(1rem, 2vw, 1.25rem)",
                  color: "rgba(255, 255, 255, 0.9)",
                  marginBottom: "32px",
                  maxWidth: "90%",
                }}
              >
                Connect with freelancers and clients worldwide. Share your
                journey, discover opportunities, and grow together in our
                vibrant community.
              </Paragraph>
              <Space wrap>
                <Button
                  type="primary"
                  size="large"
                  icon={<TeamOutlined />}
                  style={{
                    padding: "0 28px",
                    height: "48px",
                    fontWeight: 600,
                    borderRadius: "8px",
                  }}
                  onClick={() => setJoinModalVisible(true)}
                >
                  Join Community
                </Button>
                <Button
                  size="large"
                  style={{
                    background: "rgba(255, 255, 255, 0.2)",
                    color: "white",
                    border: "1px solid rgba(255,255,255,0.4)",
                    padding: "0 28px",
                    height: "48px",
                    fontWeight: 500,
                    borderRadius: "8px",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  Learn More
                </Button>
              </Space>
            </motion.div>
          </Col>

          {/* Right Side - Stats */}
          <Col xs={24} md={12}>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div
                style={{
                  background: "rgba(255, 255, 255, 0.15)",
                  borderRadius: "16px",
                  padding: "32px",
                  backdropFilter: "blur(12px)",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
                }}
              >
                <Row gutter={[24, 24]}>
                  {communityStats.map((stat, index) => (
                    <Col xs={12} key={index}>
                      <Statistic
                        value={stat.value}
                        valueStyle={{
                          color: "white",
                          fontSize: "clamp(1.5rem, 3vw, 2rem)",
                          fontWeight: 700,
                        }}
                        title={
                          <span style={{ color: "rgba(255, 255, 255, 0.85)" }}>
                            {stat.label}
                          </span>
                        }
                      />
                    </Col>
                  ))}
                </Row>
              </div>
            </motion.div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default HeroSection;
