/* eslint-disable no-unused-vars */

import { useState, useEffect } from 'react';
import { Button, Form, Input, Typography, Row, Col, Divider, Space, message, Modal, Alert, Grid } from 'antd';
import { GoogleOutlined, LinkedinOutlined, GithubOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { loginUser, fetchUser, resendVerificationEmail, forgotPassword } from '../../services/api';

const { Title, Paragraph, Text, Link: AntLink } = Typography;
const { useBreakpoint } = Grid;

/**
 * Renders a login modal for user authentication with password reset link functionality.
 *
 * @param {object} props - The component's properties.
 * @param {boolean} props.visible - Controls the visibility of the modal.
 * @param {Function} props.onCancel - Function to call when the modal is cancelled.
 * @param {Function} props.showRegisterModal - Function to open the registration modal.
 */
function LoginModal({ visible, onCancel, showRegisterModal }) {
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();
  const screens = useBreakpoint();

  // ==========================  States  ==================================//
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [socialLoading, setSocialLoading] = useState({ google: false, linkedin: false, github: false });
  const [isVerified, setIsVerified] = useState(true);
  const [userEmail, setUserEmail] = useState(null);
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [isSocialButtonsDisabled, setIsSocialButtonsDisabled] = useState(false);

  // ============================  Effects ==================================//
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errorMessage = params.get('error');
    if (errorMessage) {
      setAlert({ show: true, type: 'error', message: decodeURIComponent(errorMessage) });
    }
  }, []);

  // ==================================  Handlers ========================================//

  const onFinish = async (values) => {
    if (forgotPasswordMode) {
      //==========================   Handle password reset link request ==================================
      setLoading(true);
      setAlert({ show: false, type: '', message: '' });
      try {
        await forgotPassword(values);
        setAlert({
          show: true,
          type: 'success',
          message: 'Password reset link sent successfully! Please check your inbox.',
        });
        setForgotPasswordMode(false);
        form.resetFields();
        setLoading(false);
        // Refresh page after successful password reset request
        setTimeout(() => {
          window.location.reload();
        }, 1000); // Delay to allow success message to be visible
      } catch (error) {
        setAlert({
          show: true,
          type: 'error',
          message: error.response?.data?.message || 'Failed to send reset link. Please try again.',
        });
        setLoading(false);
      }
    } else {
      // ======================   Handle login  ============================//
      setLoading(true);
      setAlert({ show: false, type: '', message: '' });
      try {
        const loginResponse = await loginUser(values);
        setUserEmail(values.email);
        if (!loginResponse.is_verified) {
          setIsVerified(false);
          setAlert({
            show: true,
            type: 'warning',
            message: 'Please verify your email before accessing your dashboard. Check your inbox or click below to resend the verification email.',
          });
          setLoading(false);
          return;
        }
        const { user } = loginResponse;
        form.resetFields();
        handleRoleRedirect(user.role.name);
        onCancel();
        // Refresh page after successful login
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } catch (error) {
        setAlert({
          show: true,
          type: 'error',
          message: error.response?.data?.message || 'Login failed. Please try again.',
        });
        setLoading(false);
      }
    }
  };

  // ============================= Handle social login ==============================//
  const handleSocialLogin = (provider) => {
    setSocialLoading((prev) => ({ ...prev, [provider]: true }));
    try {
      window.location.href = `https://aezope.com/auth/redirect/${provider}`;
    } catch (error) {
      setAlert({ show: true, type: 'error', message: `Social login failed: ${error.message}` });
      setSocialLoading((prev) => ({ ...prev, [provider]: false }));
    }
  };

  const handleResendVerification = async () => {
    try {
      await resendVerificationEmail({ email: userEmail });
      setAlert({
        show: true,
        type: 'success',
        message: 'Verification email resent successfully! Please check your inbox.',
      });
    } catch (error) {
      setAlert({
        show: true,
        type: 'error',
        message: error.response?.data?.message || 'Failed to resend verification email. Please try again.',
      });
    }
  };

  //======================================  Handle Role redirect  ================================//
  const handleRoleRedirect = (role) => {
    switch (role) {
      case 'aezop-admin':
      case 'aezop-freelance':
      case 'aezop-client':
        navigate('/');
        break;
      default:
        navigate('/');
    }
  };

  // ==================================    Styles   ========================================//
  const leftColStyle = {
    background: 'linear-gradient(135deg, #0654ca 0%, #7099ebff 50%, #1f57acff 100%)',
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
    borderRadius: screens.md ? '0 12px 12px 0' : '12px',
  };

  const socialButtonStyle = (provider, isMobile) => ({
    background: provider === 'google' ? '#db4437' : provider === 'linkedin' ? '#0077b5' : '#333',
    color: '#fff',
    border: 'none',
    width: isMobile ? '48px' : (screens.md ? 'auto' : '100%'),
    height: isMobile ? '48px' : 'auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
  });

  // ====================================  Render ============================  //
  return (
    <>
      {contextHolder}
      <Modal
        open={visible}
        onCancel={() => {
          setForgotPasswordMode(false);
          setAlert({ show: false, type: '', message: '' });
          form.resetFields();
          onCancel();
        }}
        footer={null}
        width={screens.md ? 900 : '90%'}
        bodyStyle={{ padding: 0, borderRadius: '12px' }}
        centered
        destroyOnClose
      >
        <Row justify="center" align="middle">
          {/* Left Section: Hidden on Mobile */}
          {screens.md && (
            <Col xs={0} md={12} style={leftColStyle}>
              <Title level={2} style={{ color: 'white', marginBottom: 24 }}>
                Welcome Back to <span style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Aezop</span>
              </Title>
              <Paragraph style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: 16, marginBottom: 24 }}>
                We're glad to see you again! Access your personalized dashboard and continue your journey with us.
              </Paragraph>
              <div style={{ marginBottom: 24 }}>
                <Title level={4} style={{ color: 'white' }}>Why Login?</Title>
                <ul style={{ paddingLeft: 20, color: 'rgba(255, 255, 255, 0.85)', fontSize: 14 }}>
                  <li>Access your personalized dashboard</li>
                  <li>Continue your ongoing projects</li>
                  <li>Connect with your network</li>
                  <li>Get personalized recommendations</li>
                </ul>
              </div>
              <Paragraph style={{ color: 'rgba(255, 255, 255, 0.7)', fontStyle: 'italic', fontSize: 14 }}>
                "Your journey continues here!"
              </Paragraph>
            </Col>
          )}

          {/* Right Section (Login Form) */}
          <Col xs={24} md={12} style={rightColStyle}>
            {alert.show && (
              <Alert
                message={alert.message}
                type={alert.type}
                showIcon
                closable
                onClose={() => setAlert({ ...alert, show: false })}
                style={{ marginBottom: 24 }}
                action={alert.type === 'warning' && (
                  <Button size="small" type="link" onClick={handleResendVerification}>
                    Resend Email
                  </Button>
                )}
              />
            )}

            <Title level={3} style={{ textAlign: 'center', marginBottom: 24 }}>
              {forgotPasswordMode ? 'Reset Password' : 'Get-In to'}{' '}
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

            <Form form={form} onFinish={onFinish} layout="vertical" autoComplete="off">
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: 'Please input your email!' },
                  { type: 'email', message: 'Please enter a valid email address!' },
                ]}
                hasFeedback
              >
                <Input placeholder="Enter your email" size="large" />
              </Form.Item>

              {!forgotPasswordMode && (
                <>
                  <Form.Item
                    name="password"
                    label="Password"
                    rules={[{ required: true, message: 'Please input your password!' }]}
                    hasFeedback
                  >
                    <Input.Password placeholder="Enter your password" size="large" />
                  </Form.Item>

                  <Form.Item>
                    <Button type="link" onClick={() => setForgotPasswordMode(true)} style={{ padding: 0 }}>
                      Forgot Password?
                    </Button>
                  </Form.Item>
                </>
              )}

              <Form.Item>
                <Button type="primary" htmlType="submit" block size="large" loading={loading}>
                  {forgotPasswordMode ? 'Send Reset Link' : 'Sign In'}
                </Button>
              </Form.Item>

              {!forgotPasswordMode && (
                <>
                  <Text style={{ textAlign: 'center', display: 'block' }}>
                    Don't have an account?{' '}
                    <AntLink
                      onClick={() => {
                        setForgotPasswordMode(false);
                        form.resetFields();
                        onCancel();
                        showRegisterModal();
                      }}
                    >
                      Register here
                    </AntLink>
                  </Text>

                  <Divider>Or Continue with</Divider>

                  <Space direction="horizontal" size="middle" style={{ width: '100%', justifyContent: 'center' }}>
                    <Button
                      icon={<GoogleOutlined />}
                      onClick={() => handleSocialLogin('google')}
                      style={socialButtonStyle('google', !screens.md)}
                      size="large"
                      loading={socialLoading.google}
                      disabled={isSocialButtonsDisabled}
                    >
                      {screens.md && 'Google'}
                    </Button>
                    <Button
                      icon={<LinkedinOutlined />}
                      onClick={() => handleSocialLogin('linkedin')}
                      style={socialButtonStyle('linkedin', !screens.md)}
                      size="large"
                      loading={socialLoading.linkedin}
                      disabled={isSocialButtonsDisabled}
                    >
                      {screens.md && 'LinkedIn'}
                    </Button>
                    <Button
                      icon={<GithubOutlined />}
                      onClick={() => handleSocialLogin('github')}
                      style={socialButtonStyle('github', !screens.md)}
                      size="large"
                      loading={socialLoading.github}
                      disabled={isSocialButtonsDisabled}
                    >
                      {screens.md && 'GitHub'}
                    </Button>
                  </Space>
                </>
              )}
            </Form>

            {forgotPasswordMode && (
              <Text style={{ textAlign: 'center', display: 'block', marginTop: 16 }}>
                Back to{' '}
                <AntLink onClick={() => setForgotPasswordMode(false)}>
                  Login
                </AntLink>
              </Text>
            )}
          </Col>
        </Row>
      </Modal>
    </>
  );
}

export default LoginModal;
