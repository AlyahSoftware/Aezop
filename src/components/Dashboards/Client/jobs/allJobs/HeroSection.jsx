import React, { useState, useEffect } from 'react';
import { Button, Input, Space, Typography, Row, Col, Grid } from 'antd';
import { SearchOutlined, SafetyCertificateOutlined, UnlockOutlined } from '@ant-design/icons';
import Lottie from 'lottie-react';
import { Helmet } from 'react-helmet';
import SearchAnimation from '../../../../../assets/lotties/man-robot.json';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const HeroSection = ({ onSearch, searchTerm }) => {
  const screens = useBreakpoint();
  
  // Local state to manage live keystrokes without performance lag
  const [localSearch, setLocalSearch] = useState(searchTerm || '');

  // Keep local input field in sync if the parent updates the keyword from filters/tags
  useEffect(() => {
    setLocalSearch(searchTerm || '');
  }, [searchTerm]);

  // Option A: Live query bubbling as the user types (good for real-time lists)
  const handleInputChange = (e) => {
    const value = e.target.value;
    setLocalSearch(value);
    if (onSearch) {
      onSearch(value); // Fires immediately on change
    }
  };

  // Option B: Explicit click/enter execution (good for API/Database search setups)
  const handleSearchExecute = () => {
    if (onSearch) {
      onSearch(localSearch); // Fires targeted search string on request
    }
  };

  return (
    <>
      <Helmet>
        <title>Find Your Dream Job | Aezop Freelance Marketplace</title>
        <meta
          name="description"
          content="Browse thousands of freelance jobs and projects on Ethiopia's premier marketplace. Find opportunities that match your skills."
        />
        <meta
          name="keywords"
          content="freelance jobs Ethiopia, remote work Africa, find clients, Telebirr payments, Aezop jobs"
        />
        <meta property="og:title" content="Find Freelance Work | Aezop Marketplace" />
        <meta property="og:description" content="Discover thousands of freelance opportunities across Africa" />
      </Helmet>

      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

          .hero-section-jobs {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            background-color: #07111e;
            background-image: 
              radial-gradient(circle at 15% 15%, rgba(15, 94, 155, 0.22) 0%, transparent 50%),
              radial-gradient(circle at 85% 85%, rgba(177, 157, 92, 0.12) 0%, transparent 50%);
            min-height: 540px;
            height: auto;
            position: relative;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
            text-align: center;
          }

          .hero-search-bar {
            background: rgba(255, 255, 255, 0.03) !important;
            border: 1px solid rgba(255, 255, 255, 0.08) !important;
            box-shadow: 0 4px 30px rgba(0, 0, 0, 0.15) !important;
            backdrop-filter: blur(10px);
            padding: 6px 6px 6px 16px !important;
            border-radius: 12px !important;
            transition: all 0.3s ease !important;
          }

          .hero-search-bar:hover, .hero-search-bar:focus-within {
            border-color: rgba(15, 94, 155, 0.6) !important;
            background: rgba(255, 255, 255, 0.05) !important;
            box-shadow: 0 4px 30px rgba(15, 94, 155, 0.15) !important;
          }

          .hero-search-bar input {
            color: #ffffff !important;
            font-size: 15px !important;
          }

          .hero-search-bar input::placeholder {
            color: #64748b !important;
          }

          .trust-brand-pill {
            background: rgba(255, 255, 255, 0.02);
            border: 1px solid rgba(255, 255, 255, 0.05);
            border-radius: 8px;
            height: 42px;
            width: 130px;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .trust-brand-pill:hover {
            background: rgba(255, 255, 255, 0.05);
            border-color: rgba(177, 157, 92, 0.25);
            transform: translateY(-1px);
          }

          @media (max-width: 767px) {
            .hero-section-jobs {
              padding: 40px 16px;
            }
          }
        `}
      </style>

      <section className="hero-section-jobs">
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: 1,
          mixBlendMode: "screen",
          pointerEvents: "none"
        }}>
          <Lottie
            animationData={SearchAnimation}
            loop={true}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.12,
            }}
          />
        </div>

        <Space direction="vertical" size={32} style={{ width: '100%', maxWidth: 880, zIndex: 2 }}>
          
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(177, 157, 92, 0.1)',
              border: '1px solid rgba(177, 157, 92, 0.25)',
              borderRadius: 100,
              padding: '6px 16px',
            }}>
              <Text strong style={{ 
                color: '#e5cb75',
                fontSize: '0.75rem',
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }}>
                🎯 Live Project Marketplace
              </Text>
            </div>
          </div>

          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <Title level={1} style={{ 
              color: 'white', 
              margin: 0, 
              fontSize: 'clamp(2.1rem, 5vw, 3.5rem)', 
              lineHeight: 1.2, 
              fontWeight: 800,
              letterSpacing: '-1px'
            }}>
              Discover Your{' '}
              <span style={{ 
                background: 'linear-gradient(135deg, #b19d5c 0%, #e5cb75 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                Perfect
              </span>{' '}
              Opportunity
            </Title>

            <Text style={{ 
              color: '#94a3b8', 
              fontSize: 'clamp(1.05rem, 1.8vw, 1.2rem)', 
              lineHeight: 1.6,
              display: 'block',
              maxWidth: 640,
              margin: '0 auto'
            }}>
              High-quality tasks and premium remote pipelines are open today. Build your scaling profile alongside Africa's leading businesses.
            </Text>
          </Space>

          {/* Active Search Component Container */}
          <div style={{ maxWidth: '680px', width: '100%', margin: '0 auto' }}>
            <Input
              className="hero-search-bar"
              size="large"
              placeholder="Search by skill, project title, or keyword..."
              prefix={<SearchOutlined style={{ color: '#64748b', fontSize: 18, marginRight: 4 }} />}
              value={localSearch}
              onChange={handleInputChange}
              onPressEnter={handleSearchExecute}
              suffix={
                <Button 
                  type="primary" 
                  size="large"
                  icon={<SearchOutlined />} 
                  onClick={handleSearchExecute}
                  style={{ 
                    borderRadius: '8px', 
                    background: 'linear-gradient(135deg, #0f5e9b 0%, #4facfe 100%)',
                    border: 'none',
                    fontWeight: 600,
                    height: 38,
                    padding: '0 24px',
                    boxShadow: '0 4px 12px rgba(15, 94, 155, 0.3)'
                  }}
                >
                  Search
                </Button>
              }
            />
          </div>

          <div style={{ 
            paddingTop: 16, 
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            marginTop: 8
          }}>
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              <Text style={{
                fontSize: '0.78rem',
                color: '#64748b',
                letterSpacing: '1.5px',
                fontWeight: 600,
                textTransform: 'uppercase',
                display: 'block'
              }}>
                Guaranteed Safe Ecosystem Channels
              </Text>
              
              <Row gutter={[16, 16]} justify="center" align="middle">
                <Col>
                  <div className="trust-brand-pill">
                    <Space size={6} style={{ color: '#cbd5e1', fontSize: '0.82rem', fontWeight: 500 }}>
                      <SafetyCertificateOutlined style={{ color: '#b19d5c' }} />  Escrow
                    </Space>
                  </div>
                </Col>
                <Col>
                  <div className="trust-brand-pill">
                    <Space size={6} style={{ color: '#cbd5e1', fontSize: '0.82rem', fontWeight: 500 }}>
                      <UnlockOutlined style={{ color: '#4facfe' }} /> Fixed Contracts
                    </Space>
                  </div>
                </Col>
              </Row>
            </Space>
          </div>

        </Space>
      </section>
    </>
  );
};

export default HeroSection;