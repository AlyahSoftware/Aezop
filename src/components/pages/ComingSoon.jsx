import React from "react";
import { Layout, Typography, Button, Card } from "antd";
import { motion } from "framer-motion";
import { SmileOutlined, RocketOutlined } from "@ant-design/icons";

const { Content, Footer } = Layout;
const { Title, Paragraph } = Typography;

const ComingSoon = () => {
  return (
    <Layout
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(135deg, #e0e7ff 0%, #fef9c3 100%)",
      }}
    >
      <Content
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "20px",
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          style={{ width: "100%", maxWidth: 500 }}
        >
          <Card
            bordered={false}
            style={{
              borderRadius: 20,
              boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
              textAlign: "center",
              padding: "30px 20px",
            }}
          >
            <motion.div
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <RocketOutlined style={{ fontSize: 64, color: "#1677ff" }} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Title level={2} style={{ marginTop: 20 }}>
                Coming Soon!
              </Title>
              <Paragraph style={{ fontSize: 16, color: "#555" }}>
                🚀 We're crafting something amazing for you.
                <br />
                Please check back shortly!
              </Paragraph>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <Button
                type="primary"
                size="large"
                icon={<SmileOutlined />}
                style={{
                  marginTop: 20,
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #1677ff 0%, #4096ff 100%)",
                }}
                onClick={() => window.location.reload()}
              >
                Refresh Page
              </Button>
            </motion.div>
          </Card>
        </motion.div>
      </Content>

      <Footer style={{ textAlign: "center", color: "#666" }}>
        ©2025 Aezop Development. All Rights Reserved.
      </Footer>
    </Layout>
  );
};

export default ComingSoon;
