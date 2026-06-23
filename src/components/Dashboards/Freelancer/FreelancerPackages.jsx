
import React, { useEffect, useState } from 'react';
import {
  Card,
  Button,
  message,
  Row,
  Col,
  Typography,
  Modal,
  Form,
  Select,
  Divider,
  Alert,
  Space,
  Skeleton,
} from 'antd';
import {
  CheckCircleOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  CrownOutlined,
} from '@ant-design/icons';
import axios from 'axios';
import { fetchCsrfToken, fetchUser } from '../../../services/api';

const { Title, Text } = Typography;
const { Option } = Select;

const BuyPackagePage = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [buying, setBuying] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await fetchCsrfToken();
        await fetchUser();
        const response = await axios.get('/api/packages', { withCredentials: true });
        setPackages(response.data);
      } catch (error) {
        console.error(error);
        message.error('Failed to fetch packages.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const buyPackage = async (pkg) => {
    setSelectedPackage(pkg);
    setSuccessMessage('');
    setBuying(pkg.id);

    try {
      await fetchCsrfToken();

      if (pkg.price === 0) {
        const response = await axios.post(
          '/api/subscriptions',
          { package_id: pkg.id },
          { withCredentials: true }
        );
        message.success(response.data.message);
        setSuccessMessage(response.data.message);
        setSelectedPackage(null);
      } else {
        setIsModalOpen(true);
      }
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.message || 'Purchase failed';
      message.error(errorMsg);
      setSelectedPackage(null);
    } finally {
      setBuying(null);
    }
  };

  const handlePayment = async (values) => {
    if (!selectedPackage) return;

    setLoading(true);
    try {
      await fetchCsrfToken();

      const response = await axios.post(
        '/api/subscriptions',
        {
          package_id: selectedPackage.id,
          payment_method: values.payment_method,
        },
        { withCredentials: true }
      );

      message.success(response.data.message);
      setSuccessMessage(response.data.message);
      setIsModalOpen(false);
      form.resetFields();
      setSelectedPackage(null);
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.message || 'Payment failed';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const getCardStyle = (pkgName) => {
    switch (pkgName.toLowerCase()) {
      case 'aezop premium':
        return { background: 'linear-gradient(135deg, #FFD700, #FFC107)', color: '#000' };
      case 'aezop standard':
        return { background: 'linear-gradient(135deg, #6C63FF, #8A84FF)', color: '#fff' };
      case 'aezop basic':
        return { background: 'linear-gradient(135deg, #00C9A7, #00E0FF)', color: '#fff' };
      default:
        return { background: '#fff', color: '#000' };
    }
  };

  return (
    <div className="container mx-auto p-4">
      <Title level={2} className="mb-6 text-center">
        Available Packages
      </Title>

      {successMessage && (
        <Alert
          message="Success"
          description={successMessage}
          type="success"
          showIcon
          closable
          style={{ marginBottom: 24 }}
          onClose={() => setSuccessMessage('')}
        />
      )}

      <Row gutter={[24, 24]} justify="center" wrap>
        {loading
          ? // Skeleton loading UI
            [1, 2, 3].map((i) => (
              <Col
                xs={24}
                sm={12}
                md={8}
                key={i}
                style={{ display: 'flex', justifyContent: 'center' }}
              >
                <Card
                  style={{
                    width: 300,
                    minHeight: 460,
                    borderRadius: 12,
                    boxShadow: '0 8px 20px rgba(0,0,0,0.1)',
                  }}
                >
                  <Skeleton active paragraph={{ rows: 6 }} />
                  <Skeleton.Button active style={{ width: '100%', height: 40, marginTop: 20 }} />
                </Card>
              </Col>
            ))
          : packages
              .filter((pkg) => pkg.type.toLowerCase() === 'freelancer') // Only freelancer packages
              .map((pkg) => {
                const cardStyle = getCardStyle(pkg.name);
                return (
                  <Col
                    xs={24}
                    sm={12}
                    md={8}
                    key={pkg.id}
                    style={{ display: 'flex', justifyContent: 'center' }}
                  >
                    <Card
                      bordered={false}
                      hoverable
                      style={{
                        width: 300,
                        minHeight: 460,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        borderRadius: 12,
                        boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
                        transition: 'transform 0.3s, box-shadow 0.3s',
                        position: 'relative',
                        ...cardStyle,
                      }}
                      bodyStyle={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        flexGrow: 1,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-6px)';
                        e.currentTarget.style.boxShadow = '0 12px 28px rgba(0,0,0,0.25)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.15)';
                      }}
                    >
                      {pkg.name.toLowerCase() === 'aezop premium' && (
                        <div
                          style={{
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            backgroundColor: '#ff4d4f',
                            color: '#fff',
                            padding: '4px 12px',
                            borderTopRightRadius: 12,
                            borderBottomLeftRadius: 12,
                            fontWeight: 'bold',
                          }}
                        >
                          Best Value
                        </div>
                      )}

                      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                        <Space direction="vertical" size={4}>
                          <Text strong style={{ fontSize: 20, color: cardStyle.color }}>
                            {pkg.name}{' '}
                            {pkg.name.toLowerCase() === 'aezop premium' && <CrownOutlined />}
                          </Text>
                          <Text style={{ color: cardStyle.color }}>{pkg.type.toUpperCase()}</Text>
                        </Space>

                        <Divider style={{ borderColor: cardStyle.color }} />

                        <Space direction="vertical" size={8}>
                          <Text style={{ color: cardStyle.color }}>
                            <DollarOutlined /> Price: ${pkg.price}
                          </Text>
                          <Text style={{ color: cardStyle.color }}>
                            <ClockCircleOutlined /> Duration: {pkg.duration_days} days
                          </Text>
                        </Space>

                        <Divider style={{ borderColor: cardStyle.color }}>Features</Divider>
                        <div style={{ flexGrow: 1, overflowY: 'auto' }}>
                          <ul style={{ paddingLeft: 16, margin: 0, color: cardStyle.color }}>
                            {pkg.features && Array.isArray(pkg.features) ? (
                              pkg.features.map((f, idx) =>
                                Object.entries(f).map(([k, v]) => (
                                  <li key={`${idx}-${k}`}>
                                    <CheckCircleOutlined
                                      style={{ color: 'black', marginRight: 4 }}
                                    />
                                    <strong>{k}:</strong>{' '}
                                    {typeof v === 'boolean' ? (v ? 'Yes' : 'No') : v}
                                  </li>
                                ))
                              )
                            ) : (
                              <li>No features listed</li>
                            )}
                          </ul>
                        </div>
                      </div>

                      <Button
                        type={pkg.price === 0 ? 'default' : 'primary'}
                        block
                        size="large"
                        onClick={() => buyPackage(pkg)}
                        loading={buying === pkg.id}
                        style={{ marginTop: 20, borderRadius: 8 }}
                      >
                        {pkg.price === 0 ? 'Get Started Free' : 'Subscribe Now'}
                      </Button>
                    </Card>
                  </Col>
                );
              })}
      </Row>

      <Modal
        title={`Subscribe to ${selectedPackage?.name}`}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
          setSelectedPackage(null);
        }}
        onOk={() => form.submit()}
        okText="Proceed to Pay"
        confirmLoading={loading}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handlePayment}>
          <Form.Item
            name="payment_method"
            label="Select Payment Method"
            rules={[{ required: true, message: 'Please choose a payment method!' }]}
          >
            <Select placeholder="Choose payment method">
              <Option value="stripe">Stripe</Option>
              <Option value="telebirr">Telebirr</Option>
            </Select>
          </Form.Item>

          {selectedPackage && (
            <div
              style={{
                marginTop: 20,
                padding: 15,
                backgroundColor: '#fafafa',
                border: '1px solid #ddd',
                borderRadius: 8,
              }}
            >
              <Text strong>Package:</Text> {selectedPackage.name} <br />
              <Text strong>Price:</Text> ${selectedPackage.price} <br />
              <Text strong>Duration:</Text> {selectedPackage.duration_days} days
            </div>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default BuyPackagePage;
