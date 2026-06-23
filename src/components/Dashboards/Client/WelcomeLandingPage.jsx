/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, Row, Col, Typography, Button, Statistic, List, Avatar, message } from 'antd';
import {
  UserOutlined,
  FileDoneOutlined,
  MessageFilled,
  PlusCircleFilled,
  RightOutlined,
  QuestionCircleOutlined,
  StarOutlined,
  RiseOutlined,
  ShoppingOutlined,
  ProfileOutlined,
  MessageOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { fetchJobs } from '../../../services/api';
import PremiumAdCard from '../../PremiumAdCard';
const { Title, Text, Paragraph } = Typography;

const WelcomeLandingPage = ({ currentUser, navigate }) => {
  const [messageApi, contextHolder] = message.useMessage();
  const [activeJobsCount, setActiveJobsCount] = useState(0);
  const [inProgressGigsCount, setInProgressGigsCount] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [loading, setLoading] = useState({ jobs: false, gigs: false, messages: false });
  const [isAdVisible, setIsAdVisible] = useState(true);
  const gettingStartedData = [
    {
      title: 'Complete Your Profile',
      description: 'A complete profile attracts more proposals.',
      icon: <UserOutlined style={{ color: '#4682b4' }} />,
      completed: false,
      link: '/aezop-client/profile',
    },
    {
      title: 'Post Your First Job',
      description: 'Get your project started by posting a job.',
      icon: <PlusCircleFilled style={{ color: '#2e8b57' }} />,
      completed: true,
      link: '/aezop-client/jobs',
    },
    {
      title: 'Explore Top Talent',
      description: 'Find the perfect freelancer for your gig.',
      icon: <StarOutlined style={{ color: '#d4a017' }} />,
      completed: false,
      link: '/aezop-client/all-jobs',
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      // Fetch active jobs
      setLoading(prev => ({ ...prev, jobs: true }));
      try {
        const response = await fetchJobs(1);
        const jobs = response?.data || [];
        const activeJobs = jobs.filter(job => job.status === 'active').length;
        setActiveJobsCount(activeJobs);
      } catch (error) {
        console.error('Error fetching active jobs:', error, 'Response:', error.response?.data);
        messageApi.error(error.response?.data?.message || 'Failed to load active jobs');
        setActiveJobsCount(0);
      } finally {
        setLoading(prev => ({ ...prev, jobs: false }));
      }

      // Fetch in-progress gigs
      setLoading(prev => ({ ...prev, gigs: true }));
      try {
        const response = await axios.get('/client/purchased-gigs', {
          params: { status: 'in-progress' },
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const data = response.data?.data || response.data;
        const inProgressGigs = Array.isArray(data) ? data.length : 0;
        setInProgressGigsCount(inProgressGigs);
      } catch (error) {
        console.error('Error fetching in-progress gigs:', error, 'Response:', error.response?.data);
        messageApi.error(error.response?.data?.message || 'Failed to load gigs in progress');
        setInProgressGigsCount(0);
      } finally {
        setLoading(prev => ({ ...prev, gigs: false }));
      }

      // Fetch unread messages
      setLoading(prev => ({ ...prev, messages: true }));
      try {
        const { data } = await axios.get('/api/chats?page=1&per_page=10', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const unreadCount = data.chats.reduce((sum, chat) => sum + (chat.unread_count || 0), 0);
        setUnreadMessages(unreadCount);
      } catch (error) {
        console.error('Failed to fetch chats:', error, 'Response:', error.response?.data);
        messageApi.error(error.response?.data?.message || 'Failed to load messages');
        setUnreadMessages(0);
      } finally {
        setLoading(prev => ({ ...prev, messages: false }));
      }
    };

    if (currentUser) {
      fetchData();
    } else {
      messageApi.warning('Please log in to view your dashboard.');
    }
  }, [messageApi, currentUser]);

   const handleCloseAd = () => {
    setIsAdVisible(false);
  };
  return (
    <div className="welcome-landing-page">
      {contextHolder}
      <style>
        {`
          .welcome-landing-page {
            background: #f7f9fc;
            padding: 0px;
            min-height: 100vh;
            font-family: 'Georgia', serif;
          }

          @media (max-width: 768px) {
            .welcome-landing-page {
              padding: 8px;
            }
          }

          .hero-section {
            background: linear-gradient(135deg, #4682b4 0%, #d4a017 100%);
            border-radius: 16px;
            padding: 16px;
            margin-bottom: 16px;
            position: relative;
            overflow: hidden;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
            transition: transform 0.3s ease;
          }

          .hero-section:hover {
            transform: translateY(-4px);
          }

          .hero-section::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.2), transparent);
            opacity: 0.5;
            z-index: 1;
          }

          .hero-content {
            position: relative;
            z-index: 2;
            text-align: center;
            color: #fff;
          }

          .hero-title {
            font-size: 2.5rem;
            font-weight: 600;
            margin-bottom: 16px;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          }

          .hero-subtitle {
            font-size: 1.2rem;
            font-style: italic;
            opacity: 0.9;
            margin-bottom: 24px;
            max-width: 600px;
            margin-left: auto;
            margin-right: auto;
          }

          .hero-button {
            background: #d4a017;
            border-color: #d4a017;
            color: #1a1a1a;
            font-weight: 500;
            padding: 12px 24px;
            border-radius: 8px;
            transition: background 0.3s ease, transform 0.2s ease;
          }

          .hero-button:hover {
            background: #e6b800;
            transform: scale(1.05);
          }

          .quick-stats .ant-card {
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            background: #fff;
          }

          .quick-stats .ant-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
          }

          .quick-stats .ant-statistic-title {
            color: #4a4a4a;
            font-size: 1.1rem;
            font-weight: 500;
          }

          .quick-stats .ant-statistic-content {
            font-size: 1.8rem;
            font-weight: 600;
          }

          .quick-actions-title {
            font-size: 1.8rem;
            color: #2f4f4f;
            margin-bottom: 24px;
            font-weight: 600;
          }

          .quick-action-card {
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            background: linear-gradient(145deg, #ffffff, #f0f2f5);
            cursor: pointer;
            width: 100%;
            flex: 1;
            padding: 16px;
            margin-bottom: 16px;
          }

          .quick-action-card:last-child {
            margin-bottom: 4;
          }

          .quick-action-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
          }

          .quick-action-card .anticon {
            font-size: 1.8rem;
            margin-right: 12px;
          }

          .quick-action-card .ant-typography {
            color: #2f4f4f;
          }

          .quick-action-card .ant-typography-level-5 {
            font-size: 1.1rem;
            font-weight: 500;
            white-space: normal;
          }

          .quick-action-card .ant-typography-secondary {
            font-size: 0.85rem;
            opacity: 0.8;
            white-space: normal;
          }

          .getting-started-card {
            border-radius: 12px;
            background: #fff;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            padding: 24px;
          }

          .getting-started-title {
            font-size: 1.6rem;
            color: #2f4f4f;
            margin-bottom: 16px;
          }

          .getting-started-item .ant-list-item-meta-title {
            font-size: 1.1rem;
            color: #2f4f4f;
            font-weight: 500;
          }

          .getting-started-item .ant-list-item-meta-description {
            font-size: 0.9rem;
            color: #6b7280;
          }

          .getting-started-item .ant-btn-link {
            color: #4682b4;
          }

          .support-card {
            border-radius: 12px;
            background: linear-gradient(145deg, #f0f2f5, #ffffff);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            padding: 24px;
            text-align: center;
            margin-top: 24px;
          }

          .support-card .anticon {
            font-size: 2.5rem;
            color: #4682b4;
            margin-bottom: 16px;
          }

          .support-card .ant-typography-level-5 {
            font-size: 1.2rem;
            color: #2f4f4f;
            font-weight: 500;
          }

          .support-card .ant-typography {
            font-size: 0.9rem;
            color: #6b7280;
          }

          .support-card .ant-btn-default {
            border-color: #4682b4;
            color: #4682b4;
            border-radius: 8px;
            transition: background 0.3s ease, color 0.3s ease;
          }

          .support-card .ant-btn-default:hover {
            background: #4682b4;
            color: #fff;
          }

          .support-card .ant-btn-link {
            color: #4682b4;
          }

          .ant-message-notice-content {
            border-radius: 8px;
            background: #4682b4;
            color: #fff;
          }

          @media (max-width: 768px) {
            .quick-action-card {
              padding: 12px;
              margin-bottom: 12px;
            }

            .quick-action-card:last-child {
              margin-bottom: 0;
            }

            .quick-action-card .anticon {
              font-size: 1.5rem;
              margin-right: 10px;
            }

            .quick-action-card .ant-typography-level-5 {
              font-size: 1rem;
            }

            .quick-action-card .ant-typography-secondary {
              font-size: 0.8rem;
            }
          }
        `}
      </style>

      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <Title level={2} className="hero-title">Welcome back, {currentUser?.name || 'Client'}!</Title>
          <Paragraph className="hero-subtitle">
            "The journey of a thousand projects begins with a single idea." Post a job and connect with visionaries to bring your dreams to life.
          </Paragraph>
          <Button
            type="primary"
            size="large"
            icon={<PlusCircleFilled />}
            onClick={() => navigate('/aezop-client/jobs')}
            className="hero-button"
          >
            Post a New Job
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <Row gutter={[24, 24]} className="quick-stats">
        <Col xs={24} sm={8} md={8}>
          <Card className="quick-stats-card">
            <Statistic
              title="Active Jobs"
              value={activeJobsCount}
              prefix={<FileDoneOutlined />}
              valueStyle={{ color: '#2e8b57' }}
              loading={loading.jobs}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8} md={8}>
          <Card className="quick-stats-card">
            <Statistic
              title="Gigs in Progress"
              value={inProgressGigsCount}
              prefix={<RiseOutlined />}
              valueStyle={{ color: '#cf1322' }}
              loading={loading.gigs}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8} md={8}>
          <Card className="quick-stats-card">
            <Statistic
              title="Unread Messages"
              value={unreadMessages}
              prefix={<MessageFilled />}
              valueStyle={{ color: '#4682b4' }}
              loading={loading.messages}
            />
          </Card>
        </Col>
      </Row>
<PremiumAdCard visible={isAdVisible} onClose={handleCloseAd} />
      <Row gutter={[32, 32]} style={{ marginTop: '32px' }}>
        {/* Main Content */}
        <Col xs={24} lg={16}>
          <Title level={3} className="quick-actions-title">Quick Actions</Title>
          <Row gutter={[16, 16]}>
            <Col xs={24}>
              <Card
                hoverable
                className="quick-action-card"
                onClick={() => navigate('/aezop-client/all-jobs')}
              >
                <div className="flex items-center">
                  <FileDoneOutlined className="quick-action-icon" />
                  <div>
                    <Title level={5} className="quick-action-title">Browse All Jobs</Title>
                    <Text type="secondary">Discover opportunities to fuel your next project. Here you can view and manage all the jobs posted on Aezop.</Text>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
          <Row gutter={[16, 16]}>
            <Col xs={24}>
              <Card
                hoverable
                className="quick-action-card"
                onClick={() => navigate('/aezop-client/gig-management')}
              >
                <div className="flex items-center">
                  <ShoppingOutlined className="quick-action-icon" />
                  <div>
                    <Title level={5} className="quick-action-title">Manage Your Gigs</Title>
                    <Text type="secondary">Oversee your active and past collaborations. Track the progress of gigs you have purchased from talented freelancers.</Text>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
          <Row gutter={[16, 16]}>
            <Col xs={24}>
              <Card
                hoverable
                className="quick-action-card"
                onClick={() => navigate('/aezop-client/messages')}
              >
                <div className="flex items-center">
                  <MessageOutlined className="quick-action-icon" />
                  <div>
                    <Title level={5} className="quick-action-title">Check Your Messages</Title>
                    <Text type="secondary">Engage with freelancers to shape your vision. Stay connected with applicants and collaborators in your inbox.</Text>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
          <Row gutter={[16, 16]}>
            <Col xs={24}>
              <Card
                hoverable
                className="quick-action-card"
                onClick={() => navigate('/aezop-client/profile')}
              >
                <div className="flex items-center">
                  <ProfileOutlined className="quick-action-icon" />
                  <div>
                    <Title level={5} className="quick-action-title">Update Your Profile</Title>
                    <Text type="secondary">Craft a profile that inspires collaboration. A well-defined profile helps attract the right talent to your projects.</Text>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
        </Col>

        {/* Getting Started Sidebar */}
        <Col xs={24} lg={8}>
          <Card className="getting-started-card">
            <Title level={4} className="getting-started-title">Begin Your Journey</Title>
            <List
              itemLayout="horizontal"
              dataSource={gettingStartedData}
              renderItem={(item, index) => (
                <List.Item
                  className="getting-started-item"
                  actions={[
                    <Button type="link" onClick={() => navigate(item.link)} icon={<RightOutlined />} />
                  ]}
                >
                  <List.Item.Meta
                    avatar={<Avatar icon={item.icon} style={{ backgroundColor: 'transparent' }} />}
                    title={<Text strong>{item.title}</Text>}
                    description={item.description}
                  />
                  {item.completed && <CheckCircleOutlined style={{ color: '#2e8b57', fontSize: '20px' }} />}
                </List.Item>
              )}
            />
          </Card>

          <Card className="support-card">
            <QuestionCircleOutlined />
            <Title level={5}>Need Guidance?</Title>
            <Text>Our support team is here to illuminate your path.</Text>
            <div style={{ marginTop: '16px' }}>
              <Button type="default" className="mr-2">Contact Support</Button>
              <Button type="link">Explore FAQs</Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default WelcomeLandingPage;