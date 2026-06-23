import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Space, Typography, Row, Col, Input, Grid } from 'antd';
import { SearchOutlined, ArrowRightOutlined, PlayCircleOutlined, CheckCircleOutlined, LockOutlined } from '@ant-design/icons';
import { Player } from '@lottiefiles/react-lottie-player';
import { Helmet } from 'react-helmet';

// Import Auth Modals
import RegisterModal from '../../Auth/RegisterModal';
import LoginModal from '../../Auth/LoginModal';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const HeroSection = ({ searchTerm, onSearchChange, onSearchSubmit, onHowItWorksClick }) => {
  const navigate = useNavigate();
  const screens = useBreakpoint();

  // Modal State
  const [isRegisterModalVisible, setIsRegisterModalVisible] = useState(false);
  const [isLoginModalVisible, setIsLoginModalVisible] = useState(false);

  // Local Search Input State to prevent typing lag
  const [localSearch, setLocalSearch] = useState(searchTerm || '');

  // Keep local search value in sync with parent state changes
  useEffect(() => {
    setLocalSearch(searchTerm || '');
  }, [searchTerm]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setLocalSearch(value);
    if (onSearchChange) {
      onSearchChange(value);
    }
  };

  const handleSearchTrigger = () => {
    if (onSearchSubmit) {
      onSearchSubmit(localSearch);
    }
  };

  // Modal Handlers
  const showRegisterModal = () => {
    setIsRegisterModalVisible(true);
    setIsLoginModalVisible(false);
  };

  const showLoginModal = () => {
    setIsLoginModalVisible(true);
    setIsRegisterModalVisible(false);
  };

  return (
    <>
      <Helmet>
        <title>Find Top Freelance Talent | Aezop Marketplace</title>
        <meta 
          name="description" 
          content="Connect with Africa's best freelancers through Ethiopia's premier platform with secure Telebirr payments" 
        />
      </Helmet>

      {/* Modern Global Overrides for Ant Design Elements */}
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

          .premium-hero {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            background-color: #07111e;
            background-image: 
              radial-gradient(circle at 10% 20%, rgba(15, 94, 155, 0.25) 0%, transparent 45%),
              radial-gradient(circle at 90% 80%, rgba(177, 157, 92, 0.15) 0%, transparent 50%);
            min-height: 520px;
            height: auto;
            position: relative;
            overflow: hidden;
            display: flex;
            align-items: center;
            padding: 50px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          }

          .hero-search-input {
            background: rgba(255, 255, 255, 0.03) !important;
            border: 1px solid rgba(255, 255, 255, 0.08) !important;
            box-shadow: 0 4px 30px rgba(0, 0, 0, 0.2) !important;
            backdrop-filter: blur(10px);
            padding: 6px 6px 6px 16px !important;
            border-radius: 12px !important;
            transition: all 0.3s ease !important;
          }

          .hero-search-input:hover, .hero-search-input:focus-within {
            border-color: rgba(15, 94, 155, 0.6) !important;
            background: rgba(255, 255, 255, 0.05) !important;
            box-shadow: 0 4px 30px rgba(15, 94, 155, 0.15) !important;
          }

          .hero-search-input input {
            color: #ffffff !important;
            font-size: 15px !important;
          }

          .hero-search-input input::placeholder {
            color: #64748b !important;
          }

          .btn-glow-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(177, 157, 92, 0.35) !important;
          }

          .btn-glow-secondary:hover {
            transform: translateY(-2px);
            background: rgba(255, 255, 255, 0.06) !important;
            border-color: rgba(255, 255, 255, 0.25) !important;
          }

          @media (max-width: 767px) {
            .premium-hero {
              text-align: center;
              padding: 60px 0 40px 0;
            }
            .mobile-center-stack {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
            }
            .mobile-full-width {
              width: 100% !important;
            }
            .lottie-col {
              order: -1;
              margin-bottom: 20px;
            }
          }
        `}
      </style>

      <div className="premium-hero">
        <div style={{ width: '100%', maxWidth: 1300, margin: '0 auto', padding: screens.xs ? '0 20px' : '0 40px', zIndex: 2 }}>
          <Row gutter={[48, 24]} align="middle">
            
            {/* Left Content Column */}
            <Col xs={24} md={13} className="mobile-center-stack">
              <Space direction="vertical" size={24} style={{ width: '100%' }}>
                
                {/* Premium Pill Badge */}
                <div>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'rgba(15, 94, 155, 0.15)',
                    border: '1px solid rgba(15, 94, 155, 0.3)',
                    borderRadius: 100,
                    padding: '6px 16px',
                  }}>
                    <Text strong style={{ 
                      color: '#4facfe',
                      fontSize: '0.78rem',
                      letterSpacing: '1px',
                      textTransform: 'uppercase'
                    }}>
                      🚀 Premium Freelance Network
                    </Text>
                  </div>
                </div>
                
                {/* Main Heading Title */}
                <Title level={1} style={{ 
                  color: 'white', 
                  margin: 0, 
                  fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)', 
                  lineHeight: 1.15, 
                  fontWeight: 800,
                  letterSpacing: '-1px'
                }}>
                  Find <span style={{ 
                    background: 'linear-gradient(135deg, #b19d5c 0%, #e5cb75 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}>Top Talent</span> for Your Projects
                </Title>
                
                {/* Body Text */}
                <Text style={{ 
                  color: '#94a3b8', 
                  fontSize: 'clamp(1.05rem, 1.8vw, 1.15rem)', 
                  lineHeight: 1.6,
                  display: 'block',
                  maxWidth: 580
                }}>
                  Access Ethiopia's elite freelancers with verified skills and our <strong style={{ color: '#b19d5c', fontWeight: 600 }}>Telebirr-secured</strong> payment system.
                </Text>

                {/* Activated Glassmorphic Functional Search Component */}
                <div style={{ maxWidth: 540, width: '100%', marginTop: 8 }}>
                  <Input
                    className="hero-search-input"
                    size="large"
                    placeholder="Search 'React Developer', 'UI/UX Designer'..."
                    prefix={<SearchOutlined style={{ color: '#64748b', fontSize: 18, marginRight: 4 }} />}
                    value={localSearch}
                    onChange={handleInputChange}
                    onPressEnter={handleSearchTrigger}
                    suffix={
                      <Button 
                        type="primary" 
                        size="large"
                        icon={<SearchOutlined />} 
                        onClick={handleSearchTrigger}
                        style={{ 
                          borderRadius: '8px', 
                          background: 'linear-gradient(135deg, #0f5e9b 0%, #4facfe 100%)',
                          border: 'none',
                          fontWeight: 600,
                          height: 38,
                          padding: '0 20px'
                        }}
                      >
                        Search
                      </Button>
                    }
                  />
                </div>

                {/* CTA Action Deck & Dynamic Indicators */}
                <div className="mobile-center-stack" style={{ 
                  display: 'flex', 
                  flexDirection: screens.xs ? 'column' : 'row', 
                  alignItems: 'center',
                  gap: 24,
                  marginTop: 12,
                  flexWrap: 'wrap'
                }}>
                  {/* Primary & Interactive Actions */}
                  <div className="mobile-full-width" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Button 
                      type="primary" 
                      size="large" 
                      className="btn-glow-primary mobile-full-width"
                      style={{ 
                        background: 'linear-gradient(135deg, #b19d5c 0%, #e5cb75 100%)',
                        color: '#07111e',
                        fontWeight: 600, 
                        padding: '0 28px', 
                        height: 48, 
                        borderRadius: '10px',
                        border: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifycontent: 'center',
                        transition: 'all 0.2s ease'
                      }} 
                      onClick={showRegisterModal}
                    >
                      Get Started Free <ArrowRightOutlined style={{ marginLeft: 6 }} />
                    </Button>
                    
                    <Button 
                      type="text" 
                      size="large" 
                      className="btn-glow-secondary mobile-full-width"
                      icon={<PlayCircleOutlined />}
                      style={{ 
                        color: 'white', 
                        border: '1px solid rgba(255,255,255,0.12)', 
                        fontWeight: 500, 
                        padding: '0 24px', 
                        height: 48, 
                        borderRadius: '10px',
                        background: 'rgba(255,255,255,0.02)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s ease'
                      }} 
                      onClick={onHowItWorksClick}
                    >
                      How It Works
                    </Button>
                  </div>

                  {/* Micro Trust Matrix */}
                  <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Space size={4} style={{ color: '#cbd5e1', fontSize: 13, fontWeight: 500 }}>
                      <CheckCircleOutlined style={{ color: '#b19d5c' }} /> Verified Talent
                    </Space>
                    <Space size={4} style={{ color: '#cbd5e1', fontSize: 13, fontWeight: 500 }}>
                      <LockOutlined style={{ color: '#b19d5c' }} /> Secure Payments
                    </Space>
                  </div>

                </div>
              </Space>
            </Col>

            {/* Right Dedicated Balanced Lottie Column */}
            <Col xs={24} md={11} className="lottie-col" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <div style={{
                width: '100%',
                maxWidth: screens.xs ? 280 : 380,
                position: 'relative',
                filter: 'drop-shadow(0 15px 35px rgba(0,0,0,0.4))'
              }}>
                <Player
                  autoplay
                  loop
                  src="https://assets6.lottiefiles.com/packages/lf20_ikvz7qhc.json"
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
            </Col>

          </Row>
        </div>
      </div>

      {/* Embedded Auth Modals */}
      <RegisterModal
        visible={isRegisterModalVisible}
        onCancel={() => setIsRegisterModalVisible(false)}
        showLoginModal={showLoginModal}
        socialUser={null}
      />
      <LoginModal
        visible={isLoginModalVisible}
        onCancel={() => setIsLoginModalVisible(false)}
        showRegisterModal={showRegisterModal}
      />
    </>
  );
};

export default HeroSection;