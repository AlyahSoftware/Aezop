import React, { useState, useEffect } from 'react';
import { Layout, Row, Col, Typography, Space, Divider, Dropdown, Spin, Menu, Collapse } from 'antd';
import {
  FacebookOutlined,
  TwitterOutlined,
  InstagramOutlined,
  LinkedinOutlined,
  YoutubeOutlined,
  GlobalOutlined,
  DownOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axiosConfig';
import logo from '../../assets/logo.png';

const { Footer: AntFooter } = Layout;
const { Text, Link, Title } = Typography;
const { Panel } = Collapse;

const Footer = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const catRes = await axios.get('/categories/root');
        setCategories(catRes.data);
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleCategoryClick = (category) => {
    navigate(`/categories/${category.slug}`, {
      state: {
        category: {
          id: category.id,
          name: category.name,
          slug: category.slug,
          description: category.description,
        },
      },
    });
  };

  const socialMedia = [
    { icon: <FacebookOutlined />, url: 'https://web.facebook.com/profile.php?id=61550503867498' },
    { icon: <TwitterOutlined />, url: 'https://twitter.com/aezop' },
    { icon: <InstagramOutlined />, url: 'https://instagram.com/aezop' },
    { icon: <LinkedinOutlined />, url: 'https://www.linkedin.com/feed/update/urn:li:activity:7363799728691507200/' },
    { icon: <YoutubeOutlined />, url: 'www.youtube.com/@Aezop481' },
  ];

  const languageMenu = (
    <Menu>
      <Menu.Item key="1">Amharic</Menu.Item>
      <Menu.Item key="2">English</Menu.Item>
      <Menu.Item key="3">Español</Menu.Item>
      <Menu.Item key="4">Français</Menu.Item>
    </Menu>
  );

  const footerSections = {
    forFreelancers: [
      { text: 'How to Find Work', url: '/how-to-find-work' },
      { text: 'Creating a Profile', url: '/creating-a-profile' },
      { text: 'Getting Paid', url: '/getting-paid' },
    ],
    forClients: [
      { text: 'How to Hire', url: '/how-to-hire' },
      { text: 'Talent Marketplace', url: '/talent-marketplace' },
      { text: 'Payment Protection', url: '/payment-protection' },
    ],
    resources: [
      { text: 'Help & Support', url: '/help-support' },
      { text: 'Blog', url: '/blog' },
      { text: 'Events', url: '/events' },
    ],
  };

  // Updated legal links to point to files in the public directory
  const legalLinks = [
    { text: 'Terms', url: '/terms.html' },
    { text: 'Privacy', url: '/privacy.html' },
    { text: 'Cookie ', url: '/cookies.html' },
    { text: 'Accessibility', url: '/accessibility.html' },
  ];

  const desktopLogoStyle = {
    height: '80px',
    width: 'auto',
    marginBottom: '16px',
  };

  const mobileLogoStyle = {
    height: '100px',
    width: 'auto',
    marginBottom: '-20px',
  };

  const footerColumnStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  };

  const linkStyle = {
    color: '#1e1d1dd7',
    fontSize: '16px',
  };

  const titleStyle = {
    marginBottom: '0px',
    fontSize: '18px',
    fontWeight: 'bold',
  };

  const socialIconWrapperStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '30px',
    height: '30px',
    color: '#090909d8',
    fontSize: '20px',
    margin: '0 5px',
  };

  const aboutColumnStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: isMobile ? 'center' : 'flex-start',
    textAlign: isMobile ? 'center' : 'left',
  };
  
  const renderDesktopColumns = () => (
    <Row gutter={[32, 48]}>
      <Col xs={24} sm={24} md={12} lg={6} style={aboutColumnStyle}>
        <img src={logo} alt="Aezop Logo" style={desktopLogoStyle} />
       
        <Text
          style={{
            lineHeight: '1.3',
            fontSize: '16px',
            display: 'block',
            marginBottom: '24px',
          }}
        >
          Aezop connects businesses with top freelance talent from around the
          world. Our mission is to create economic opportunities for everyone.
        </Text>
        <Space size="medium">
          {socialMedia.map((social, index) => (
            <Link
              key={index}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              style={socialIconWrapperStyle}
            >
              {social.icon}
            </Link>
          ))}
        </Space>
      </Col>
      <Col xs={12} sm={8} md={6} lg={5}>
        <Title level={5} style={{...titleStyle, marginBottom: '20px'}}>
          Categories
        </Title>
        {loading ? (
          <Spin />
        ) : (
          <div style={footerColumnStyle}>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                onClick={() => handleCategoryClick(cat)}
                style={{ ...linkStyle, cursor: 'pointer' }}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}
      </Col>
      <Col xs={12} sm={8} md={6} lg={5}>
        <Title level={5} style={{...titleStyle, marginBottom: '20px'}}>
          For Freelancers
        </Title>
        <div style={footerColumnStyle}>
          {footerSections.forFreelancers.map((item) => (
            <Link key={item.text} href={item.url} style={linkStyle}>
              {item.text}
            </Link>
          ))}
        </div>
      </Col>
      <Col xs={12} sm={8} md={6} lg={4}>
        <Title level={5} style={{...titleStyle, marginBottom: '20px'}}>
          For Clients
        </Title>
        <div style={footerColumnStyle}>
          {footerSections.forClients.map((item) => (
            <Link key={item.text} href={item.url} style={linkStyle}>
              {item.text}
            </Link>
          ))}
        </div>
      </Col>
      <Col xs={12} sm={8} md={6} lg={4}>
        <Title level={5} style={{...titleStyle, marginBottom: '20px'}}>
          Resources
        </Title>
        <div style={footerColumnStyle}>
          {footerSections.resources.map((item) => (
            <Link key={item.text} href={item.url} style={linkStyle}>
              {item.text}
            </Link>
          ))}
        </div>
      </Col>
    </Row>
  );

  const renderMobileCollapse = () => (
    <Collapse
      accordion
      ghost
      expandIcon={({ isActive }) => <DownOutlined rotate={isActive ? 180 : 0} />}
      expandIconPosition="end"
    >
      <Panel header={<Title level={5} style={titleStyle}>About Aezop</Title>} key="5">
         <div style={{...footerColumnStyle, alignItems: 'flex-start', gap: '20px'}}>
            <Text style={{  lineHeight: '1.7', fontSize: '16px', textAlign: 'left' }}>
                 Aezop is a premier freelance marketplace connecting talented professionals 
                    with businesses seeking top-quality work. We're committed to empowering 
                    the future of work.
            </Text>
         </div>
      </Panel>
      <Panel header={<Title level={5} style={titleStyle}>Categories</Title>} key="1">
        {loading ? (
          <Spin />
        ) : (
          <div style={footerColumnStyle}>
            {categories.map((cat) => (
              <Link key={cat.id} onClick={() => handleCategoryClick(cat)} style={{ ...linkStyle, cursor: 'pointer' }}>
                {cat.name}
              </Link>
            ))}
          </div>
        )}
      </Panel>
      <Panel header={<Title level={5} style={titleStyle}>For Freelancers</Title>} key="2">
        <div style={footerColumnStyle}>
          {footerSections.forFreelancers.map((item) => (
            <Link key={item.text} href={item.url} style={linkStyle}>
              {item.text}
            </Link>
          ))}
        </div>
      </Panel>
      <Panel header={<Title level={5} style={titleStyle}>For Clients</Title>} key="3">
        <div style={footerColumnStyle}>
          {footerSections.forClients.map((item) => (
            <Link key={item.text} href={item.url} style={linkStyle}>
              {item.text}
            </Link>
          ))}
        </div>
      </Panel>
      <Panel header={<Title level={5} style={titleStyle}>Resources</Title>} key="4">
        <div style={footerColumnStyle}>
          {footerSections.resources.map((item) => (
            <Link key={item.text} href={item.url} style={linkStyle}>
              {item.text}
            </Link>
          ))}
        </div>
      </Panel>
    </Collapse>
  );

  return (
    <AntFooter
  style={{
    backgroundImage: 'linear-gradient(135deg, rgb(179, 218, 248) 0%, rgb(247, 242, 225) 100%)',
    padding: '48px 9%',
  }}
>
  <div>
    {isMobile ? renderMobileCollapse() : renderDesktopColumns()}

    <Divider
      style={{
        borderColor: 'rgba(44, 155, 253, 0.2)',
        margin: '40px 0 24px',
      }}
    />

        {isMobile ? (
          <Row justify="center" align="middle" gutter={[16, 24]} style={{textAlign: 'center'}}>
            
            <Col span={24}>
              <Text style={{  fontSize: '14px' }}>
                © 2025 Aezop. All rights reserved.
              </Text>
            </Col>

            <Col span={24}>
              <div 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center',
                  flexWrap: 'nowrap', 
                  gap: '10px', 
                  overflowX: 'auto', 
                  padding: '4px 0',
                }}
              >
                {legalLinks.map((item) => (
                  <Link 
                    key={item.text} 
                    href={item.url} 
                    style={{ ...linkStyle, fontSize: '14px', whiteSpace: 'nowrap' }}
                  >
                    {item.text}
                  </Link>
                ))}
              </div>
            </Col>

            <Col span={24}>
              <Space size="medium">
                {socialMedia.map((social, index) => (
                  <Link key={index} href={social.url} target="_blank" rel="noopener noreferrer" style={socialIconWrapperStyle}>
                    {social.icon}
                  </Link>
                ))}
              </Space>
            </Col>
            <Col span={24}>
              <Dropdown overlay={languageMenu} trigger={['click']}>
                <Link style={{ ...linkStyle, fontSize: '14px' }}>
                  <Space>
                    <GlobalOutlined /> English 
                    <DownOutlined style={{ fontSize: '12px' }} />
                  </Space>
                </Link>
              </Dropdown>
            </Col>
          </Row>
        ) : (
          <Row justify="space-between" align="middle">
            <Col xs={24} md={8}>
              <Text style={{ fontSize: '14px' }}>
                © 2025 Aezop. All rights reserved.
              </Text>
            </Col>
            <Col xs={24} md={16}>
              <Space size="large" wrap style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Dropdown overlay={languageMenu} trigger={['click']}>
                  <Link style={{ ...linkStyle, fontSize: '14px', marginLeft: '-100%'  }}>
                    <Space>
                      <GlobalOutlined /> English <DownOutlined style={{ fontSize: '12px' }} />
                    </Space>
                  </Link>
                </Dropdown>
                {legalLinks.map((item) => (
                  <Link key={item.text} href={item.url} style={{ ...linkStyle, fontSize: '14px' }}>
                    {item.text}
                  </Link>
                ))}
                
              </Space>
            </Col>
          </Row>
        )}
      </div>
    </AntFooter>
  );
};

export default Footer;