import React from "react";
import {
  CheckCircleOutlined,
  TeamOutlined,
  WalletOutlined,
  SafetyOutlined,
  LockOutlined,
  GlobalOutlined,
} from "@ant-design/icons";
import { Row, Col, Card, Typography, Space, Divider } from "antd";

const { Title, Paragraph, Text } = Typography;

const WhyAezop = () => {
  const features = [
    {
      icon: <CheckCircleOutlined style={{ fontSize: 32 }} />,
      title: "Verified Freelancers",
      description:
        "Work with professionals whose identities, skills, and profiles have been rigorously verified.",
    },
    {
      icon: <TeamOutlined style={{ fontSize: 32 }} />,
      title: "Verified Clients",
      description:
        "Freelancers can confidently engage with trusted and authenticated clients.",
    },
    {
      icon: <WalletOutlined style={{ fontSize: 32 }} />,
      title: "Escrow Protection",
      description:
        "Payments are held securely in escrow until project milestones are successfully met.",
    },
    {
      icon: <SafetyOutlined style={{ fontSize: 32 }} />,
      title: "Dispute Resolution",
      description:
        "Fair, transparent conflict resolution process designed to protect both parties.",
    },
    {
      icon: <LockOutlined style={{ fontSize: 32 }} />,
      title: "Secure Transactions",
      description:
        "Enterprise-grade security and payment protection across every transaction.",
    },
    {
      icon: <GlobalOutlined style={{ fontSize: 32 }} />,
      title: "Global Opportunities",
      description:
        "Seamlessly connect with clients and freelancers across Africa and worldwide.",
    },
  ];

  return (
    <div style={{ padding: "80px 24px", background: "#f5f7ff" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <Space direction="vertical" size="middle">
            <div
              style={{
                display: "inline-block",
                background: "#e6f0ff",
                borderRadius: 40,
                padding: "4px 16px",
              }}
            >
              <Text style={{ color: "#1677ff", fontWeight: 500 }}>
                Trust & Excellence
              </Text>
            </div>
            <Title level={1} style={{ margin: 0, fontSize: 48, fontWeight: 700 }}>
              Why Choose Aezop?
            </Title>
            <Divider
              style={{
                width: 80,
                minWidth: 80,
                margin: "16px auto",
                borderColor: "#1677ff",
                borderWidth: 3,
              }}
            />
            <Paragraph
              style={{
                fontSize: 18,
                maxWidth: 700,
                margin: "0 auto",
                color: "#4b5565",
              }}
            >
              A trusted freelance marketplace built to empower professionals,
              businesses, and entrepreneurs through secure collaboration.
            </Paragraph>
          </Space>
        </div>

        {/* Features Grid */}
        <Row gutter={[32, 32]}>
          {features.map((feature, idx) => (
            <Col xs={24} sm={12} lg={8} key={idx}>
              <Card
                hoverable
                style={{
                  height: "100%",
                  borderRadius: 24,
                  border: "none",
                  boxShadow: "0 8px 20px rgba(0,0,0,0.02)",
                  transition: "all 0.3s ease",
                }}
                bodyStyle={{ padding: 32 }}
              >
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 64,
                    height: 64,
                    borderRadius: 16,
                    background: "linear-gradient(135deg, #e6f0ff 0%, #d9e8ff 100%)",
                    marginBottom: 24,
                    color: "#1677ff",
                  }}
                >
                  {feature.icon}
                </div>
                <Title level={4} style={{ marginBottom: 12, fontWeight: 600 }}>
                  {feature.title}
                </Title>
                <Paragraph style={{ margin: 0, color: "#6b7280", fontSize: 15 }}>
                  {feature.description}
                </Paragraph>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Footer Trust Badges */}
        <Divider style={{ margin: "64px 0 32px" }} />
        <Row justify="center" gutter={[48, 24]}>
          <Col>
            <Space>
              <CheckCircleOutlined style={{ fontSize: 20, color: "#1677ff" }} />
              <Text style={{ color: "#4b5565" }}>100% Secure</Text>
            </Space>
          </Col>
          <Col>
            <Space>
              <LockOutlined style={{ fontSize: 20, color: "#1677ff" }} />
              <Text style={{ color: "#4b5565" }}>24/7 Support</Text>
            </Space>
          </Col>
          <Col>
            <Space>
              <GlobalOutlined style={{ fontSize: 20, color: "#1677ff" }} />
              <Text style={{ color: "#4b5565" }}>Global Network</Text>
            </Space>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default WhyAezop;