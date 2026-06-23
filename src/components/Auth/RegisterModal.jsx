/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react';
import {
  Button,
  Form,
  Input,
  Typography,
  Select,
  Row,
  Col,
  Divider,
  Space,
  message,
  Modal,
  Alert,
  Grid,
} from 'antd';
import { GoogleOutlined, LinkedinOutlined, GithubOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { fetchRoles, registerUser, resendVerificationEmail } from '../../services/api';
import coinImage from '../../assets/Coin2.png';

const { Title, Paragraph, Text, Link: AntLink } = Typography;
const { Option } = Select;
const { useBreakpoint } = Grid;

function RegisterModal({ visible, onCancel, showLoginModal, socialUser: propSocialUser }) {
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();
  const location = useLocation();
  const screens = useBreakpoint();

  const [roles, setRoles] = useState([]);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [isRoleSelectionActive, setIsRoleSelectionActive] = useState(false);
  const [socialUser, setSocialUser] = useState(propSocialUser || null);
  const [hasProcessedSocialUser, setHasProcessedSocialUser] = useState(false);
  const [isVerificationPending, setIsVerificationPending] = useState(false);
  const [userEmail, setUserEmail] = useState(null);
  const [referralToken, setReferralToken] = useState(null);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isSocialContinueLoading, setIsSocialContinueLoading] = useState(false);
  const [isResendingEmail, setIsResendingEmail] = useState(false);
  const [socialProviderLoading, setSocialProviderLoading] = useState(null);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  useEffect(() => {
    setIsLoadingRoles(true);
    fetchRoles()
      .then((data) => {
        const rolesArray = Array.isArray(data)
          ? data
          : Array.isArray(data?.roles)
          ? data.roles
          : [];
        const allowedRoles = rolesArray.filter(
          (role) => role && ['aezop-client', 'aezop-freelance'].includes(role.name)
        );
        setRoles(
          allowedRoles.length > 0
            ? allowedRoles
            : [
                { id: 1, name: 'aezop-freelance' },
                { id: 2, name: 'aezop-client' },
              ]
        );
      })
      .catch(() => {
        setAlert({
          show: true,
          type: 'error',
          message: 'Failed to load roles. Using default roles.',
        });
        setRoles([
          { id: 1, name: 'aezop-freelance' },
          { id: 2, name: 'aezop-client' },
        ]);
      })
      .finally(() => setIsLoadingRoles(false));

    const params = new URLSearchParams(location.search);
    const socialUserData = params.get('social_user');
    const newUser = params.get('new_user');
    const ref = params.get('ref');

    if (ref) setReferralToken(ref);

    if (socialUserData && newUser === 'true' && !hasProcessedSocialUser) {
      try {
        const decodedData = JSON.parse(decodeURIComponent(socialUserData));
        if (decodedData) {
          setSocialUser(decodedData);
          setIsRoleSelectionActive(true);
          setAlert({
            show: true,
            type: 'success',
            message:
              'Social authentication successful! To complete your registration, please select your role.',
          });
          setHasProcessedSocialUser(true);
        }
      } catch {
        setAlert({
          show: true,
          type: 'error',
          message:
            'There was an issue processing your social login data. Please try again.',
        });
      }
    } else if (propSocialUser && !socialUser && !hasProcessedSocialUser) {
      setSocialUser(propSocialUser);
      setIsRoleSelectionActive(true);
      setAlert({
        show: true,
        type: 'success',
        message:
          'Social authentication successful! To complete your registration, please select your role.',
      });
      setHasProcessedSocialUser(true);
    }
  }, [location.search, propSocialUser, hasProcessedSocialUser, socialUser]);

  const onFinish = async (values) => {
    setIsRegistering(true);
    setAlert({ show: false, type: '', message: '' });
    try {
      const payload = { ...values };
      if (referralToken) payload.ref = referralToken;
      await registerUser(payload);
      form.resetFields();
      setUserEmail(values.email || null);
      setIsVerificationPending(true);
      setAlert({
        show: true,
        type: 'success',
        message:
          'Registration successful! Please check your email to verify your account.',
      });
    } catch (error) {
      setAlert({
        show: true,
        type: 'error',
        message:
          error.response?.data?.message ||
          'Registration failed. Please check your details and try again.',
      });
    } finally {
      setIsRegistering(false);
    }
  };

  const handleSocialSignup = (provider) => {
    setSocialProviderLoading(provider);
    const url = referralToken
      ? `https://aezope.com/auth/redirect/${provider}?ref=${referralToken}`
      : `https://aezope.com/auth/redirect/${provider}`;
    window.location.href = url;
  };

  const handleRoleSelection = async (values) => {
    setIsSocialContinueLoading(true);
    setAlert({ show: false, type: '', message: '' });
    try {
      if (socialUser) {
        const { name = '', email = '', token = '' } = socialUser;
        const { role_id: roleId } = values;
        const validRoles = (roles || []).map((role) => role?.id).filter(Boolean);
        if (!validRoles.includes(roleId)) {
          setAlert({
            show: true,
            type: 'error',
            message: 'Please select a valid role to continue.',
          });
          return;
        }

        const payload = { name, email, token, role_id: roleId };
        if (referralToken) payload.ref = referralToken;
        await registerUser(payload);
        setUserEmail(email || null);
        setIsVerificationPending(true);
        setAlert({
          show: true,
          type: 'success',
          message:
            'Social signup successful! Please check your email to verify your account.',
        });
      }
    } catch (error) {
      setAlert({
        show: true,
        type: 'error',
        message:
          error.response?.data?.message ||
          'An unexpected error occurred. Please try again.',
      });
    } finally {
      setIsSocialContinueLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!userEmail) return;
    setIsResendingEmail(true);
    setAlert({ show: false, type: '', message: '' });
    try {
      await resendVerificationEmail({ email: userEmail });
      setAlert({
        show: true,
        type: 'success',
        message:
          'A new verification email has been sent successfully! Please check your inbox.',
      });
    } catch (error) {
      setAlert({
        show: true,
        type: 'error',
        message:
          error.response?.data?.message ||
          'Failed to resend verification email. Please try again shortly.',
      });
    } finally {
      setIsResendingEmail(false);
    }
  };

  const passwordValidator = (_, value) => {
    if (!value) return Promise.reject(new Error('Please enter your password'));
    if (value.length < 8)
      return Promise.reject(new Error('Password must be at least 8 characters long'));
    if (!/[A-Z]/.test(value))
      return Promise.reject(new Error('Password must contain at least one uppercase letter'));
    if (!/[a-z]/.test(value))
      return Promise.reject(new Error('Password must contain at least one lowercase letter'));
    if (!/\d/.test(value))
      return Promise.reject(new Error('Password must contain at least one number'));
    if (!/[@$!%*?&]/.test(value))
      return Promise.reject(new Error('Password must contain at least one special character'));
    return Promise.resolve();
  };

  const leftColStyle = {
    background: 'linear-gradient(135deg, #0654ca 0%, #3a71c2 50%, #6891cf 100%)',
    padding: '40px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    color: 'white',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.7)',
    borderRadius: '24px 0 0 24px',
  };

  const rightColStyle = {
    padding: screens.md ? '40px' : '30px 20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    background: '#fff',
    borderRadius: screens.md ? '0 24px 24px 0' : '12px',
  };

  const verificationImageStyle = {
    width: '100px',
    height: 'auto',
    margin: '0 auto 16px',
    display: 'block',
  };

  const socialButtonStyle = (provider, isMobile) => ({
    background: provider === 'google' ? '#db4437' : provider === 'linkedin' ? '#0077b5' : '#333',
    color: '#fff',
    border: 'none',
    width: isMobile ? '48px' : screens.md ? 'auto' : '100%',
    height: isMobile ? '48px' : 'auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
  });

  return (
    <>
      {contextHolder}
      <Modal
        open={visible}
        onCancel={() => {
          setIsRoleSelectionActive(false);
          setHasProcessedSocialUser(false);
          setIsVerificationPending(false);
          setUserEmail(null);
          setReferralToken(null);
          onCancel();
        }}
        footer={null}
        width={screens.md ? 900 : '90%'}
        bodyStyle={{ padding: 0, borderRadius: '12px' }}
        centered
        destroyOnClose
      >
        <Row>
          {/* Left Column - Only show on md and larger */}
          {screens.md && (
            <Col md={12} style={leftColStyle}>
              <Title level={2} style={{ color: 'white', marginBottom: 24 }}>
                <span style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Aezop</span> Marketplace
              </Title>
              <Paragraph
                style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: 16, marginBottom: 24 }}
              >
                Aezop is a revolutionary platform connecting freelancers and clients in a seamless
                marketplace experience.
              </Paragraph>
              <div style={{ marginBottom: 24 }}>
                <Title level={4} style={{ color: 'white' }}>
                  Why Join Aezop?
                </Title>
                <h3>For Clients</h3>
                <ul style={{ paddingLeft: 20, color: 'rgba(255, 255, 255, 0.85)' }}>
                  <li>Access to thousands of talented freelancers</li>
                  <li>Secure and easy transactions</li>
                  <li>Support your business with digital solutions</li>
                  <li>24/7 customer support</li>
                </ul>
                <h3>For Freelancers</h3>
                <ul style={{ paddingLeft: 20, color: 'rgba(255, 255, 255, 0.85)' }}>
                  <li>Access to thousands of trusted clients</li>
                  <li>Secure and easy transactions</li>
                  <li>Turn your talent into impact through our gigs system</li>
                  <li>24/7 customer support</li>
                </ul>
              </div>
              <Paragraph
                style={{
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontStyle: 'italic',
                  fontSize: 14,
                }}
              >
                "Join our growing community of satisfied users today!"
              </Paragraph>
            </Col>
          )}

          {/* Right Column */}
          <Col xs={24} md={screens.md ? 12 : 24} style={rightColStyle}>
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

            {isVerificationPending ? (
              <div style={{ textAlign: 'center', padding: '24px' }}>
                <img src={coinImage} alt="Verification Email Sent" style={verificationImageStyle} />
                <Title level={3}>Verify Your Email</Title>
                <Paragraph>
                  A verification email has been sent to <strong>{userEmail}</strong>. Please check
                  your inbox.
                </Paragraph>
                <Button
                  type="primary"
                  size="large"
                  onClick={() => {
                    setIsVerificationPending(false);
                    setUserEmail(null);
                    onCancel();
                    showLoginModal();
                  }}
                >
                  Proceed to Login
                </Button>
              </div>
            ) : !isRoleSelectionActive ? (
              <>
                <Title level={3} style={{ textAlign: 'center', marginBottom: 24 }}>
                  Create{' '}
                  <span
                    style={{
                      fontWeight: 'bold',
                      fontSize: screens.md ? '30px' : '24px',
                      fontStyle: 'italic',
                      color: '#0654caff',
                      backgroundImage:
                        'linear-gradient(to left, #0654caff, #3a71c2ff, #6891cfff)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    Aezop
                  </span>{' '}
                  Account
                </Title>
                <Form form={form} onFinish={onFinish} layout="vertical" autoComplete="off">
                  <Form.Item
                    name="name"
                    label="Name"
                    rules={[
                      { required: true, message: 'Please enter your name' },
                      { min: 5, message: 'Name must be at least 5 characters long' },
                    ]}
                    hasFeedback
                  >
                    <Input placeholder="Enter your name" size="large" />
                  </Form.Item>
                  <Form.Item
                    name="email"
                    label="Email"
                    rules={[
                      { required: true, message: 'Please enter your email' },
                      { type: 'email', message: 'Please enter a valid email' },
                    ]}
                    hasFeedback
                  >
                    <Input placeholder="Enter your email" size="large" />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    label="Password"
                    rules={[{ required: true, validator: passwordValidator }]}
                    hasFeedback
                  >
                    <Input.Password placeholder="Enter your password" size="large" />
                  </Form.Item>
                  <Form.Item
                    name="password_confirmation"
                    label="Confirm Password"
                    dependencies={['password']}
                    rules={[
                      { required: true, message: 'Please confirm your password' },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('password') === value)
                            return Promise.resolve();
                          return Promise.reject(
                            new Error('The two passwords that you entered do not match!')
                          );
                        },
                      }),
                    ]}
                    hasFeedback
                  >
                    <Input.Password placeholder="Confirm your password" size="large" />
                  </Form.Item>
                  <Form.Item
                    name="role_id"
                    label="I want to join as"
                    rules={[{ required: true, message: 'Please select a role' }]}
                  >
                    <Select
                      placeholder="Select a role"
                      size="large"
                      loading={isLoadingRoles}
                      notFoundContent={isLoadingRoles ? 'Loading roles...' : 'No roles available'}
                    >
                      {roles.map((role) => (
                        <Option key={role.id} value={role.id}>
                          {role.name === 'aezop-client' ? 'Client' : 'Freelancer'}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      block
                      size="large"
                      loading={isRegistering}
                    >
                      Register Now
                    </Button>
                  </Form.Item>
                  <Text style={{ textAlign: 'center', display: 'block' }}>
                    Already have an account?{' '}
                    <AntLink
                      onClick={() => {
                        onCancel();
                        showLoginModal();
                      }}
                    >
                      Sign In
                    </AntLink>
                  </Text>
                  <Divider>Or continue with</Divider>
                  <Space
                    direction="horizontal"
                    size="middle"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <Button
                      icon={<GoogleOutlined />}
                      onClick={() => handleSocialSignup('google')}
                      style={socialButtonStyle('google', !screens.md)}
                      size="large"
                      loading={socialProviderLoading === 'google'}
                      disabled={isButtonDisabled}
                    >
                      {screens.md && 'Google'}
                    </Button>
                    <Button
                      icon={<LinkedinOutlined />}
                      onClick={() => handleSocialSignup('linkedin')}
                      style={socialButtonStyle('linkedin', !screens.md)}
                      size="large"
                      loading={socialProviderLoading === 'linkedin'}
                      disabled={isButtonDisabled}
                    >
                      {screens.md && 'LinkedIn'}
                    </Button>
                    <Button
                      icon={<GithubOutlined />}
                      onClick={() => handleSocialSignup('github')}
                      style={socialButtonStyle('github', !screens.md)}
                      size="large"
                      loading={socialProviderLoading === 'github'}
                      disabled={isButtonDisabled}
                    >
                      {screens.md && 'GitHub'}
                    </Button>
                  </Space>
                </Form>
              </>
            ) : (
              <>
                <Title level={3} style={{ textAlign: 'center', marginBottom: 24 }}>
                  Select Your Role
                </Title>
                <Form onFinish={handleRoleSelection} layout="vertical" autoComplete="off">
                  <Form.Item
                    name="role_id"
                    label="Join as"
                    rules={[{ required: true, message: 'Please select a role' }]}
                  >
                    <Select
                      placeholder="Select your role"
                      size="large"
                      loading={isLoadingRoles}
                      notFoundContent={isLoadingRoles ? 'Loading roles...' : 'No roles available'}
                    >
                      {roles.map((role) => (
                        <Option key={role.id} value={role.id}>
                          {role.name === 'aezop-client' ? 'Client' : 'Freelancer'}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      block
                      size="large"
                      loading={isSocialContinueLoading}
                    >
                      Continue
                    </Button>
                  </Form.Item>
                </Form>
              </>
            )}
          </Col>
        </Row>
      </Modal>
    </>
  );
}

export default RegisterModal;
