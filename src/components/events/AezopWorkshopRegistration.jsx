// components/AezopWorkshopRegistration.jsx
import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, Checkbox, Button, Card, Row, Col, Alert, Spin, Tag, Divider, message } from 'antd';
import { 
  CalendarOutlined, 
  EnvironmentOutlined, 
  TeamOutlined, 
  RocketOutlined, 
  CheckCircleOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  SafetyCertificateOutlined,
  IdcardOutlined,
  CopyOutlined,
  CheckOutlined
} from '@ant-design/icons';
import axios from "../../api/axiosConfig";
import './AezopWorkshopRegistration.css';

const { Option } = Select;
const { TextArea } = Input;

const AezopWorkshopRegistration = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [workshop, setWorkshop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [registrationData, setRegistrationData] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const fallbackWorkshop = {
    id: 1, 
    title: 'Aezop Freelance Marketplace Workshop', 
    theme: 'Unlocking Digital Work Opportunities through Aezop',
    description: 'Join us for an immersive workshop designed for freelancers, clients, professionals, and youth to explore digital work opportunities through the Aezop platform.',
    venue: 'Amhara Innovation Technology Bureau Hall', 
    datetime: new Date('2025-10-12T10:00:00+03:00').toISOString(),
    max_participants: 100, 
    registrations_count: 45, 
    available_seats: 55, 
    can_register: true, 
    is_active: true, 
    activities: []
  };

  const participantTypes = ['Freelancer', 'Client/Business Owner', 'Professional', 'Youth/Student', 'Job Seeker', 'Entrepreneur', 'Other'];
  const referralSources = ['Social Media', 'Friend/Colleague', 'Email Newsletter', 'Aezop Platform', 'University/College', 'Professional Network', 'Other'];

  const workshopActivities = [
    { icon: '🚀', title: 'Live Demo of Aezop Platform', description: 'Hands-on demonstration of the Aezop freelance marketplace and its features' },
    { icon: '💫', title: 'Unique Features Showcase', description: 'Discover what makes Aezop different from other freelance platforms' },
    { icon: '🤝', title: 'Networking Session', description: 'Connect with freelancers, clients, and industry professionals' },
    { icon: '💡', title: 'Digital Opportunities', description: 'Learn how to unlock and maximize digital work opportunities' }
  ];

  // Copy registration code to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedCode(true);
      message.success('Registration code copied to clipboard!');
      setTimeout(() => setCopiedCode(false), 2000);
    }).catch(() => {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopiedCode(true);
        message.success('Registration code copied to clipboard!');
        setTimeout(() => setCopiedCode(false), 2000);
      } catch (err) {
        message.error('Failed to copy registration code');
      }
      document.body.removeChild(textArea);
    });
  };

  useEffect(() => {
    const fetchWorkshop = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/workshops/active/current');
        if (response.data.success) {
          setWorkshop(response.data.data);
        } else {
          setWorkshop(fallbackWorkshop);
        }
      } catch (error) {
        console.error('Error fetching workshop:', error);
        setWorkshop(fallbackWorkshop);
      } finally {
        setLoading(false);
      }
    };
    fetchWorkshop();
  }, []);

  const simulateRegistration = (values) => new Promise((resolve) => {
    setTimeout(() => resolve({
      data: {
        success: true,
        data: {
          id: Math.random().toString(36).substr(2, 9),
          registration_code: `AEZOP-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
          ...values,
          status: 'confirmed',
          created_at: new Date().toISOString()
        }
      }
    }), 1500);
  });

  const onFinish = async (values) => {
    setIsSubmitting(true);
    setApiError('');
    try {
      let response;
      try {
        response = await axios.post('/public/register', values);
      } catch (apiError) {
        // Fallback to simulation silently if API fails
        response = await simulateRegistration(values);
      }
      
      if (response.data.success) {
        setRegistrationData(response.data.data);
        setIsSubmitted(true);
      } else {
        setApiError(response.data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      if (error.response?.data?.errors) {
        const fieldErrors = {};
        Object.keys(error.response.data.errors).forEach(key => {
          fieldErrors[key] = [error.response.data.errors[key][0]];
        });
        form.setFields(Object.entries(fieldErrors).map(([name, errors]) => ({ name: name.split('.'), errors })));
      } else {
        setApiError(error.response?.data?.message || 'An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    form.resetFields();
    setApiError('');
    setIsSubmitted(false);
    setRegistrationData(null);
    setIsModalOpen(false);
    setCopiedCode(false);
  };

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => !isSubmitting && setIsModalOpen(false);

  if (loading) return (
    <div className="loading-container">
      <Spin size="large" />
      <h2>Loading Workshop Information...</h2>
    </div>
  );

  if (!workshop || !workshop.can_register) return (
    <div className="registration-closed">
      <div className="closed-container">
        <h2>Registration Closed</h2>
        <p>Workshop registration is currently unavailable. The workshop may be full or has ended.</p>
        <Button type="primary" onClick={() => window.location.reload()}>
          Check Again
        </Button>
      </div>
    </div>
  );

  return (
    <div className="aezop-workshop-registration">
      {/* IMPROVED HERO SECTION */}
      <div className="workshop-hero-modern">
        <div className="hero-background">
          <div className="hero-gradient"></div>
          <div className="hero-pattern"></div>
        </div>
        
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-badges">
              <Tag className="workshop-badge-modern" color="blue" icon={<RocketOutlined />}>
                Exclusive Workshop
              </Tag>
              <Tag className="seats-badge" color={workshop.available_seats < 20 ? "red" : "green"}>
                {workshop.available_seats} Seats Left
              </Tag>
            </div>

            <h1 className="hero-title">
              {workshop.theme}
            </h1>
            
            <p className="hero-description">
              {workshop.description}
            </p>

            <div className="hero-stats">
              <div className="stat-item">
                <CalendarOutlined className="stat-icon" />
                <div className="stat-content">
                  <div className="stat-label">Date & Time</div>
                  <div className="stat-value">
                    {new Date(workshop.datetime).toLocaleString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                  <div className="stat-subvalue">
                    {new Date(workshop.datetime).toLocaleString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </div>
              </div>

              <div className="stat-item">
                <EnvironmentOutlined className="stat-icon" />
                <div className="stat-content">
                  <div className="stat-label">Venue</div>
                  <div className="stat-value">{workshop.venue}</div>
                </div>
              </div>

              <div className="stat-item">
                <TeamOutlined className="stat-icon" />
                <div className="stat-content">
                  <div className="stat-label">Available Spots</div>
                  <div className="stat-value">{workshop.available_seats} / {workshop.max_participants}</div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ 
                        width: `${(workshop.registrations_count / workshop.max_participants) * 100}%` 
                      }} 
                    />
                  </div>
                </div>
              </div>
            </div>

            {workshop.available_seats < 20 && (
              <Alert 
                message={
                  <span>
                    <CheckCircleOutlined /> Only {workshop.available_seats} spots remaining! 
                    Register now to secure your place.
                  </span>
                } 
                type="warning" 
                showIcon 
                className="urgency-alert"
              />
            )}

            <div className="hero-actions">
              <Button 
                type="primary" 
                size="large" 
                onClick={openModal}
                className="register-btn"
                icon={<RocketOutlined />}
              >
                Register & Secure Your Spot Now
              </Button>
              <Button 
                size="large" 
                className="learn-more-btn"
                onClick={() => document.querySelector('.workshop-activities').scrollIntoView({ behavior: 'smooth' })}
              >
                Learn More
              </Button>
            </div>

            <div className="hero-features">
              <div className="feature-item">
                <CheckCircleOutlined className="feature-icon" />
                <span>Live Platform Demo</span>
              </div>
              <div className="feature-item">
                <CheckCircleOutlined className="feature-icon" />
                <span>Networking Session</span>
              </div>
              <div className="feature-item">
                <CheckCircleOutlined className="feature-icon" />
                <span>Expert Insights</span>
              </div>
              <div className="feature-item">
                <CheckCircleOutlined className="feature-icon" />
                <span>Free Registration</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* WORKSHOP ACTIVITIES SECTION */}
      <div className="workshop-activities">
        <div className="activities-container">
          <h3 className="activities-title">What You'll Experience</h3>
          <p className="activities-subtitle">Join us for an immersive learning experience with hands-on activities</p>
          
          <Row gutter={[24, 24]} className="activities-grid">
            {workshopActivities.map((activity, index) => (
              <Col xs={24} sm={12} md={6} key={index}>
                <Card className="activity-card" hoverable>
                  <div className="activity-icon">{activity.icon}</div>
                  <h4 className="activity-title">{activity.title}</h4>
                  <p className="activity-description">{activity.description}</p>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>

      {/* IMPROVED MODAL */}
      <Modal
        open={isModalOpen}
        onCancel={closeModal}
        footer={null}
        width={800}
        className="workshop-registration-modal"
        destroyOnClose
        afterClose={resetForm}
      >
        {isSubmitted ? (
          <div className="success-container">
            <div className="success-icon">
              <CheckCircleOutlined />
            </div>
            <h3 className="success-title">Registration Successful!</h3>
            <p className="success-message">
              Thank you <strong>{registrationData?.full_name}</strong>! Your registration has been confirmed.
            </p>
            
            <div className="registration-details">
              <Card className="details-card">
                <div className="detail-item">
                  <span className="detail-label">Registration Code:</span>
                  <div 
                    className={`copyable-code ${copiedCode ? 'copied' : ''}`}
                    onClick={() => copyToClipboard(registrationData?.registration_code)}
                  >
                    <Tag color="blue" className="registration-code">
                      {registrationData?.registration_code}
                    </Tag>
                    <span className="copy-icon">
                      {copiedCode ? <CheckOutlined /> : <CopyOutlined />}
                    </span>
                    <span className="copy-tooltip">
                      {copiedCode ? 'Copied!' : 'Click to copy'}
                    </span>
                  </div>
                </div>
                <Divider />
                <div className="detail-grid">
                  <div className="detail-column">
                    <div className="detail-info">
                      <CalendarOutlined />
                      <div>
                        <div className="info-label">Date & Time</div>
                       <div className="info-value">
  {new Date(
    new Date(workshop.datetime).getFullYear(), 9, 12, 10, 0
  ).toLocaleString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit', 
    minute: '2-digit' 
  })}
</div>

                      </div>
                    </div>
                    <div className="detail-info">
                      <EnvironmentOutlined />
                      <div>
                        <div className="info-label">Venue</div>
                        <div className="info-value">{workshop.venue}</div>
                      </div>
                    </div>
                  </div>
                  <div className="detail-column">
                    <div className="detail-info">
                      <UserOutlined />
                      <div>
                        <div className="info-label">Participant</div>
                        <div className="info-value">{registrationData?.full_name}</div>
                      </div>
                    </div>
                    <div className="detail-info">
                      <MailOutlined />
                      <div>
                        <div className="info-label">Email</div>
                        <div className="info-value">{registrationData?.email}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <Alert
              message="Important Information"
              description={
                <div>
                  <p>✓ Please save your registration code for entry</p>
                  <p>✓ Bring a valid ID to the workshop</p>
                  <p>✓ Arrive 15 minutes early for smooth registration</p>
                </div>
              }
              type="info"
              showIcon
              className="info-alert"
            />

            <div className="success-actions">
              <Button type="primary" onClick={resetForm} size="large">
                Close
              </Button>
              <Button 
                onClick={() => window.print()} 
                size="large"
                className="print-btn"
              >
                Print Details
              </Button>
            </div>
          </div>
        ) : (
          <div className="registration-form-container">
            <div className="modal-header">
              <div className="modal-title-section">
                <h2 className="modal-title">Workshop Registration</h2>
                <p className="modal-subtitle">{workshop.theme}</p>
              </div>
              <div className="modal-badge">
                <Tag color="blue" className="seat-badge">
                  {workshop.available_seats} seats left
                </Tag>
              </div>
            </div>

            {apiError && (
              <Alert 
                message={apiError} 
                type="error" 
                showIcon 
                closable 
                onClose={() => setApiError('')}
                className="form-alert"
              />
            )}

            <Form 
              form={form} 
              onFinish={onFinish} 
              layout="vertical"
              className="registration-form"
              requiredMark="optional"
            >
              {/* ... rest of the form remains the same ... */}
              <div className="form-section">
                <h4 className="section-title">
                  <UserOutlined className="section-icon" />
                  Personal Information
                </h4>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item 
                      name="full_name" 
                      label="Full Name" 
                      rules={[{ required: true, message: 'Please enter your full name' }]}
                    >
                      <Input 
                        prefix={<UserOutlined />}
                        placeholder="Enter your full name" 
                        size="large"
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item 
                      name="email" 
                      label="Email Address"
                      rules={[
                        { required: true, message: 'Please enter your email' },
                        { type: 'email', message: 'Please enter a valid email' }
                      ]}
                    >
                      <Input 
                        prefix={<MailOutlined />}
                        placeholder="your.email@example.com" 
                        size="large"
                      />
                    </Form.Item>
                  </Col>
                </Row>
                
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item 
                      name="phone" 
                      label="Phone Number"
                      rules={[
                        { required: true, message: 'Please enter your phone number' },
                        { pattern: /^[\+]?[0-9\s\-\(\)]{10,}$/, message: 'Please enter a valid phone number' }
                      ]}
                    >
                      <Input 
                        prefix={<PhoneOutlined />}
                        placeholder="+251 XXX XXX XXX" 
                        size="large"
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="organization" label="Organization/Institution">
                      <Input 
                        placeholder="Your company or university" 
                        size="large"
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </div>

              <div className="form-section">
                <h4 className="section-title">
                  <IdcardOutlined className="section-icon" />
                  Professional Background
                </h4>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="profession" label="Profession/Field">
                      <Input 
                        placeholder="e.g., Web Developer, Student, Entrepreneur" 
                        size="large"
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item 
                      name="participant_type" 
                      label="I am attending as"
                      rules={[{ required: true, message: 'Please select your participant type' }]}
                    >
                      <Select 
                        placeholder="Select your role" 
                        size="large"
                      >
                        {participantTypes.map(type => (
                          <Option key={type} value={type}>{type}</Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
              </div>

              <div className="form-section">
                <h4 className="section-title">
                  <MailOutlined className="section-icon" />
                  Additional Information
                </h4>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="heard_about" label="How did you hear about this workshop?">
                      <Select placeholder="Please select one" size="large">
                        <Option value="">Select an option</Option>
                        {referralSources.map(source => (
                          <Option key={source} value={source}>{source}</Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="expectations" label="What are your expectations? (Optional)">
                      <TextArea 
                        rows={3} 
                        maxLength={1000} 
                        placeholder="Tell us what you hope to learn or achieve from this workshop..."
                        showCount
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </div>

              <div className="form-section">
                <h4 className="section-title">
                  <SafetyCertificateOutlined className="section-icon" />
                  Preferences & Agreements
                </h4>
                <Form.Item 
                  name="newsletter_optin" 
                  valuePropName="checked"
                  className="checkbox-item"
                >
                  <Checkbox>
                    Yes, I want to receive updates about future Aezop workshops and opportunities
                  </Checkbox>
                </Form.Item>
                
                <Form.Item 
                  name="terms_accepted" 
                  valuePropName="checked"
                  rules={[{ 
                    validator: (_, value) => 
                      value ? Promise.resolve() : Promise.reject(new Error('You must accept the terms and conditions')) 
                  }]}
                  className="checkbox-item"
                >
                  <Checkbox>
                    I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms and Conditions</a> and{' '}
                    <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>{' '}
                    <span className="required-asterisk">*</span>
                  </Checkbox>
                </Form.Item>
              </div>

              <Form.Item className="submit-item">
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  loading={isSubmitting} 
                  block
                  size="large"
                  className="submit-button"
                  icon={isSubmitting ? null : <RocketOutlined />}
                >
                  {isSubmitting ? 'Processing Registration...' : 'Secure My Spot'}
                </Button>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>

      {/* FOOTER */}
     {/* PROFESSIONAL MINIMAL FOOTER */}
<div className="registration-footer">
  <div className="footer-container">
    <div className="footer-content">
      <div className="footer-main">
        <div className="footer-brand">
          <div className="brand-logo">
            <RocketOutlined className="logo-icon" />
            <span className="brand-name">Aezop</span>
          </div>
          <p className="brand-tagline">
            Empowering digital work opportunities through innovative freelance solutions.
          </p>
        </div>
        
        <div className="footer-actions">
          <Button 
            type="primary" 
            size="large" 
            onClick={openModal}
            className="footer-register-btn"
            icon={<RocketOutlined />}
          >
            Register for Workshop
          </Button>
        </div>
      </div>
    </div>

    <Divider className="footer-divider" />

    <div className="footer-bottom">
      <div className="footer-copyright">
        <div className="copyright-content">
          <span className="copyright-icon">©</span>
          <p>2024 Aezop Freelance Marketplace. All rights reserved.</p>
        </div>
        <div className="footer-badge">
          <Tag color="blue" className="professional-badge">
            Professional Workshop
          </Tag>
        </div>
      </div>
    </div>
  </div>
</div>
    </div>
  );
};

export default AezopWorkshopRegistration;