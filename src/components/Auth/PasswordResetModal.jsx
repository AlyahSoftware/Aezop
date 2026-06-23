import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, Typography, Row, Col, Alert, Grid } from 'antd';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../../services/api';

const { Title } = Typography;
const { useBreakpoint } = Grid;

/**
 * Renders a modal for resetting the user's password using a token from the email link.
 */
const ResetPasswordModal = () => {
  const [form] = Form.useForm();
  const [searchParams, setSearchParams] = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const navigate = useNavigate();
  const screens = useBreakpoint();

  // Check for token and email in URL
  useEffect(() => {
    const token = searchParams.get('token');
    const email = searchParams.get('email');
    if (token && email) {
      setVisible(true);
      form.setFieldsValue({ email, token });
    } else {
      setAlert({
        show: true,
        type: 'error',
        message: 'Invalid or missing reset token/email. Please use the link from your email.',
      });
      setTimeout(() => navigate('/'), 3000);
    }
  }, [searchParams, form, navigate]);

  // Handle password reset submission
  const handleResetPassword = async (values) => {
    setLoading(true);
    setAlert({ show: false, type: '', message: '' });
    try {
      await resetPassword(values);
      setAlert({
        show: true,
        type: 'success',
        message: 'Password reset successful. Redirecting to login...',
      });
      setTimeout(() => {
        setVisible(false);
        form.resetFields();
        setSearchParams({ showLogin: 'true' }); // Add query param to trigger LoginModal
        navigate('/');
      }, 2000);
    } catch (error) {
      setAlert({
        show: true,
        type: 'error',
        message: error.response?.data?.message || 'Failed to reset password. Please try again.',
      });
      setLoading(false);
    }
  };

  // Styles
  const leftColStyle = {
    background: 'linear-gradient(135deg, #0654ca 0%, #3a71c2 50%, #6891cf 100%)',
    padding: screens.md ? '40px' : '30px 20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    color: 'white',
    boxShadow: '0 4px 8px rgba(0,0,0,0.5)',
    borderRadius: screens.md ? '12px 0 0 12px' : '12px 12px 0 0',
  };

  const rightColStyle = {
    padding: screens.md ? '40px' : '30px 20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    background: '#fff',
    borderRadius: screens.md ? '0 12px 12px 0' : '0 0 12px 12px',
  };

  return (
    <Modal
      open={visible}
      onCancel={() => {
        setVisible(false);
        form.resetFields();
        setSearchParams({});
        navigate('/');
      }}
      footer={null}
      width={screens.md ? 900 : '90%'}
      bodyStyle={{ padding: 0, borderRadius: '12px' }}
      centered
      destroyOnClose
    >
      <Row>
        <Col xs={24} md={12} style={leftColStyle}>
          <Title level={screens.md ? 2 : 3} style={{ color: 'white', marginBottom: 24 }}>
            Reset Your Password for <span style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Aezop</span>
          </Title>
        </Col>
        <Col xs={24} md={12} style={rightColStyle}>
          {alert.show && (
            <Alert
              message={alert.message}
              type={alert.type}
              showIcon
              closable
              onClose={() => setAlert({ ...alert, show: false })}
              style={{ marginBottom: 24 }}
            />
          )}
          <Title level={3} style={{ textAlign: 'center', marginBottom: 24 }}>
            Reset Password for{' '}
            <span
              style={{
                fontWeight: 'bold',
                fontSize: screens.md ? '30px' : '24px',
                fontStyle: 'italic',
                color: '#0654caff',
                backgroundImage: 'linear-gradient(to left, #0654caff, #3a71c2ff, #6891cfff)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Aezop
            </span>
          </Title>
          <Form form={form} onFinish={handleResetPassword} layout="vertical" autoComplete="off">
            <Form.Item
              name="email"
              label="Email"
              rules={[{ required: true, message: 'Please input your email!' }, { type: 'email', message: 'Invalid email!' }]}
            >
              <Input disabled size="large" placeholder="Enter your email" />
            </Form.Item>
            <Form.Item name="token" hidden>
              <Input />
            </Form.Item>
            <Form.Item
              name="password"
              label="New Password"
              rules={[
                { required: true, message: 'Please input your new password!' },
                { min: 8, message: 'Password must be at least 8 characters!' },
                {
                  pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                  message: 'Password must include uppercase, lowercase, number, and special character!',
                },
              ]}
              hasFeedback
            >
              <Input.Password placeholder="Enter new password" size="large" />
            </Form.Item>
            <Form.Item
              name="password_confirmation"
              label="Confirm Password"
              rules={[
                { required: true, message: 'Please confirm your password!' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('Passwords do not match!'));
                  },
                }),
              ]}
              hasFeedback
            >
              <Input.Password placeholder="Confirm new password" size="large" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large" loading={loading}>
                Reset Password
              </Button>
            </Form.Item>
          </Form>
        </Col>
      </Row>
    </Modal>
  );
};

export default ResetPasswordModal;