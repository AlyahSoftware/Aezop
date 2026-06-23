import React, { useState } from "react";
import {
  Card,
  Input,
  Button,
  Space,
  message,
  Spin,
  Typography,
  Descriptions,
  Empty,
} from "antd";
import {
  SearchOutlined,
  FileSearchOutlined,
  FilePdfOutlined,
} from "@ant-design/icons";
import axios from "axios";

const { Title, Text } = Typography;

const LicenseChecker = () => {
  const [certificateNumber, setCertificateNumber] = useState("");
  const [licenseData, setLicenseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);

  // ✅ Adjust to your Laravel backend API base
  const API_BASE_URL = "http://127.0.0.1:8000/api";

  // Test credentials (match your Laravel config)
  const client_id = "external_system_1";
  const api_key = "ext_sys_abc123xyz";

  // 🔐 Generate API token
  const getToken = async () => {
    try {
      const res = await axios.post(`${API_BASE_URL}/license-token`, {
        client_id,
        api_key,
      });
      return res.data.token;
    } catch (err) {
      message.error("Authentication failed — check your API key setup.");
      throw err;
    }
  };

  // 🔍 Check license by certificate number
  const handleCheck = async () => {
    if (!certificateNumber.trim()) {
      message.warning("Please enter a certificate number.");
      return;
    }

    setLoading(true);
    setLicenseData(null);
    setChecked(true);

    try {
      const token = await getToken();
      const response = await axios.get(
        `${API_BASE_URL}/license-number?certificate_number=${certificateNumber}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.status === "success") {
        setLicenseData(response.data.data);
        message.success("✅ License record found successfully.");
      } else {
        setLicenseData(null);
        message.error(response.data.message || "License not found.");
      }
    } catch (err) {
      console.error(err);
      if (err.response?.status === 404) {
        message.warning("❗ No license found for this certificate number.");
      } else if (err.response?.status === 401) {
        message.error("Unauthorized. Invalid token or credentials.");
      } else {
        message.error("Server error. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f6f8fa",
        padding: "60px 20px",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
      }}
    >
      <Card
        style={{
          width: "100%",
          maxWidth: 750,
          borderRadius: 16,
          boxShadow: "0 4px 15px rgba(0, 0, 0, 0.1)",
          background: "#fff",
        }}
        bodyStyle={{ padding: "32px 40px" }}
      >
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <FileSearchOutlined style={{ fontSize: 46, color: "#0050b3" }} />
          <Title level={3} style={{ margin: "16px 0 4px" }}>
            IMS Investment License Verification
          </Title>
          <Text type="secondary">
            Verify your investment certificate authenticity securely below.
          </Text>
        </div>

        <Space.Compact style={{ width: "100%", marginBottom: 24 }}>
          <Input
            size="large"
            placeholder="Enter certificate number (e.g. INV-5-1757926333)"
            value={certificateNumber}
            onChange={(e) => setCertificateNumber(e.target.value)}
            onPressEnter={handleCheck}
          />
          <Button
            type="primary"
            size="large"
            icon={<SearchOutlined />}
            onClick={handleCheck}
            loading={loading}
          >
            Verify
          </Button>
        </Space.Compact>

        {loading && (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <Spin tip="Verifying license..." size="large" />
          </div>
        )}

        {!loading && checked && !licenseData && (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <Text type="secondary">
                  No record found for certificate number{" "}
                  <strong>{certificateNumber}</strong>.
                </Text>
              }
            />
          </div>
        )}

        {!loading && licenseData && (
          <div style={{ marginTop: 30 }}>
            <Title level={4} style={{ marginBottom: 16, color: "#0050b3" }}>
              License Details
            </Title>
            <Descriptions bordered column={1} size="middle">
              {Object.entries(licenseData).map(([key, value]) => (
                <Descriptions.Item
                  key={key}
                  label={key.replace(/_/g, " ").toUpperCase()}
                >
                  {value === null || value === "" ? "—" : String(value)}
                </Descriptions.Item>
              ))}
            </Descriptions>

            {licenseData.pdf_url && (
              <div style={{ textAlign: "right", marginTop: 24 }}>
                <Button
                  type="default"
                  icon={<FilePdfOutlined />}
                  href={licenseData.pdf_url}
                  target="_blank"
                >
                  View License PDF
                </Button>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};

export default LicenseChecker;
