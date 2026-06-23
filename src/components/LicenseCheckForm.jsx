/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import {
  Form,
  Input,
  Button,
  Card,
  Typography,
  Alert,
  Descriptions,
  Grid,
} from "antd";
import {
  FilePdfOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const LicenseCheckForm = () => {
  const [loading, setLoading] = useState(false);
  const [licenseData, setLicenseData] = useState(null);
  const [error, setError] = useState("");
  const screens = useBreakpoint();

  // API config (should be env vars in prod)
  const API_CONFIG = {
    clientId: "external_system_1",
    apiKey: "ext_sys_abc123xyz",
    baseUrl: "https://aezope.com/api",
  };

  const getAccessToken = async () => {
    try {
      const response = await axios.post(`${API_CONFIG.baseUrl}/license-token`, {
        api_key: API_CONFIG.apiKey,
        client_id: API_CONFIG.clientId,
      });
      return response.data.token;
    } catch {
      throw new Error("Failed to get access token");
    }
  };

  const handleSubmit = async (values) => {
    const { licenseNumber } = values;
    setLoading(true);
    setError("");
    setLicenseData(null);

    try {
      const token = await getAccessToken();
      const response = await axios.get(`${API_CONFIG.baseUrl}/license-number`, {
        params: { certificate_number: licenseNumber },
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (response.data.status === "success") {
        setLicenseData(response.data.data);
      } else {
        setError("License not found or error occurred");
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setError("❌ License number not found");
      } else if (err.response?.status === 401) {
        setError("⚠️ Authentication failed. Please check API credentials.");
      } else {
        setError("⚡ An unexpected error occurred. Please try again.");
      }
      console.error("API Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-100 px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-2xl"
      >
        <Card
          className="backdrop-blur-md bg-white/80 shadow-2xl rounded-2xl border border-gray-200"
          bordered={false}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <SafetyCertificateOutlined className="text-blue-600 text-5xl mb-3" />
            <Title
              level={screens.xs ? 4 : 2}
              className="!mb-1 text-gray-800 font-bold"
            >
              Investment License Verification
            </Title>
            <Text type="secondary">
              Securely verify and validate investment licenses
            </Text>
          </div>

          {/* Form */}
          <Form layout="vertical" onFinish={handleSubmit}>
            <Form.Item
              label="License Certificate Number"
              name="licenseNumber"
              rules={[
                { required: true, message: "Please enter a license number" },
                { min: 5, message: "License number seems too short" },
              ]}
            >
              <Input
                size="large"
                placeholder="e.g. INV-5-1757954907"
                disabled={loading}
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                loading={loading}
                className="font-semibold tracking-wide"
              >
                {loading ? "Checking..." : "Check License"}
              </Button>
            </Form.Item>
          </Form>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
              >
                <Alert message={error} type="error" showIcon className="mt-4" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result */}
          <AnimatePresence>
            {licenseData && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                transition={{ duration: 0.6 }}
              >
                <Card
                  className="mt-8 border border-green-200 rounded-xl bg-gradient-to-br from-green-50 to-white"
                  title={
                    <span className="text-green-700 font-semibold">
                      ✅ License Found
                    </span>
                  }
                  bordered={false}
                >
                  <Descriptions
                    column={screens.xs ? 1 : 2}
                    size="small"
                    labelStyle={{ fontWeight: 600 }}
                  >
                    <Descriptions.Item label="Investor">
                      {licenseData.investor_name}
                    </Descriptions.Item>
                    <Descriptions.Item label="Sector">
                      {licenseData.investment_sector}
                    </Descriptions.Item>
                    <Descriptions.Item label="Amount">
                      ${parseFloat(licenseData.investment_amount).toLocaleString()}
                    </Descriptions.Item>
                    <Descriptions.Item label="Location">
                      {licenseData.project_location}
                    </Descriptions.Item>
                    <Descriptions.Item label="Issue Date">
                      {new Date(licenseData.issue_date).toLocaleDateString()}
                    </Descriptions.Item>
                    <Descriptions.Item label="Expiry Date">
                      {new Date(licenseData.expiry_date).toLocaleDateString()}
                    </Descriptions.Item>
                  </Descriptions>

                
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    </div>
  );
};

export default LicenseCheckForm;
 