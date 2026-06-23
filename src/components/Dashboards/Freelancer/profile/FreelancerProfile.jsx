import React, { useEffect, useState, useMemo, lazy, Suspense, useCallback } from 'react';
import {
  Layout,
  Row,
  Col,
  Avatar,
  Typography,
  Button,
  Statistic,
  Card,
  Tag,
  Divider,
  Tabs,
  List,
  Rate,
  Timeline,
  Tooltip,
  Space,
  message,
  Progress,
  Alert,
  Skeleton,
  Image,
  Badge,
} from 'antd';
import {
  UserOutlined,
  MailOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  StarFilled,
  CrownOutlined,
  CheckCircleFilled,
  SafetyCertificateFilled,
  FileDoneOutlined,
  CreditCardFilled,
  EditOutlined,
  TeamOutlined,
  StarOutlined,
  FileTextOutlined,
  FundProjectionScreenOutlined,
  PlusOutlined,
  PhoneOutlined,
  IdcardOutlined,
  TrophyOutlined,
  RocketOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import {
  fetchFreelancerProfile,
  fetchUser,
  storeFreelancerCoin,
  fetchFreelancerCoins,
  fetchSkillVerifications,
} from '../../../../services/api';
import AezopCoin from '../../../common/AezopCoin';

// Lazy-loaded components
const FreelancerProfileForm = lazy(() => import('./FreelancerProfileForm'));
const FreelancerSkillVerifyForm = lazy(() => import('./FreelancerSkillVerifyForm'));
const FreelancerCoinManagement = lazy(() => import('./FreelancerCoinManagement'));
const ReferralSection = lazy(() => import('./ReferralSection'));

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

// Simple in-memory cache
const cache = new Map();

// Reusable components

/**
 * Component to make Ant Design Text blink/pulse by toggling opacity.
 */
const BlinkingText = ({ onClick, children, style }) => {
  const [isBlinking, setIsBlinking] = useState(true);

  useEffect(() => {
    // Toggle state every 1000ms (1 second)
    const interval = setInterval(() => {
      setIsBlinking(prev => !prev);
    }, 1000); 

    // Cleanup interval on component unmount
    return () => clearInterval(interval);
  }, []);

  const combinedStyle = {
    ...style,
    // Toggle opacity between 1 and 0.4 (pulsating effect)
    opacity: isBlinking ? 1 : 0.4,
    // Add a smooth transition for the effect
    transition: 'opacity 0.5s ease-in-out',
    cursor: 'pointer',
  };

  return (
    <Text
      onClick={onClick}
      style={combinedStyle}
    >
      {children}
    </Text>
  );
};


const VerifiedBadge = ({ style }) => (
  <Tooltip title="Verified Skill">
    <Tag
      color="success"
      style={{
        position: 'absolute',
        top: '-10px',
        right: '-15px',
        fontSize: '10px',
        padding: '1px 5px',
        border: 'none',
        transform: 'rotate(10deg)',
        fontWeight: 'bold',
        ...style,
      }}
    >
      Verified
    </Tag>
  </Tooltip>
);

const SectionSkeleton = () => (
  <Card style={{ marginTop: 24, borderRadius: 12, boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}>
    <Skeleton active paragraph={{ rows: 4 }} />
  </Card>
);

const ProfileStatCard = ({ title, value, prefix, suffix, valueStyle, icon }) => (
  <Card
    style={{
      borderRadius: 12,
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
      height: '100%',
    }}
    bodyStyle={{ padding: '16px' }}
  >
    <Space direction="vertical" size="small" style={{ width: '100%' }}>
      <Text type="secondary">{title}</Text>
      <Space align="center">
        {icon}
        <Statistic
          value={value}
          prefix={prefix}
          suffix={suffix}
          valueStyle={{ fontSize: '24px', fontWeight: 600, ...valueStyle }}
        />
      </Space>
    </Space>
  </Card>
);

const VerificationItem = ({ verified, text, icon }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '8px 0',
      borderBottom: '1px solid #f0f0f0',
    }}
  >
    <span
      style={{
        color: verified ? '#52c41a' : '#d9d9d9',
        fontSize: '20px',
        width: 24,
      }}
    >
      {icon}
    </span>
    <Text strong style={{ flex: 1 }}>{text}: </Text>
    <Tag color={verified ? 'success' : 'default'} style={{ margin: 0 }}>
      {verified ? 'Verified' : 'Not Verified'}
    </Tag>
  </div>
);

const SkillTag = ({ skill, isOwner, onVerify, skillVerifications }) => {
  const verification = skillVerifications.find((v) => v.skill_id === skill.id);
  const isPending = verification?.status === 'pending';

  return (
    <div style={{ textAlign: 'center', position: 'relative' }}>
      {skill.verified ? (
        <Badge.Ribbon
          text="Verified"
          color="green"
          placement="end"
          style={{ fontSize: '10px', padding: '0 4px', height: '18px' }}
        >
          <Tag color="green" style={{ padding: '6px 12px', margin: '4px' }}>
            {skill.name}
          </Tag>
        </Badge.Ribbon>
      ) : (
        <>
          <Tag color="default" style={{ padding: '6px 12px', margin: '4px' }}>
            {skill.name}
          </Tag>
          {isOwner && (
            <div style={{ marginTop: '2px' }}>
              {isPending ? (
                <Text type="secondary" style={{ fontSize: '11px' }}>
                  (Verification in progress)
                </Text>
              ) : (
                <Button
                  type="link"
                  size="small"
                  onClick={() => onVerify(skill)}
                  style={{ padding: 0, fontSize: '11px', height: '16px' }}
                >
                  Verify Skill
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

const FreelancerProfileSkeleton = () => (
  <Card style={{ borderRadius: 12, boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}>
    <Row gutter={[16, 16]} align="middle">
      <Col xs={24} sm={6} style={{ textAlign: 'center' }}>
        <Skeleton.Avatar active size={96} shape="circle" />
      </Col>
      <Col xs={24} sm={18}>
        <Skeleton active title={{ width: '60%' }} paragraph={{ rows: 2, width: ['80%', '50%'] }} />
      </Col>
    </Row>
    <Divider />
    <Skeleton active paragraph={{ rows: 1 }} />
  </Card>
);

const FreelancerProfile = ({ userId: propUserId }) => {
  const { userId: paramUserId } = useParams();
  const userId = paramUserId || propUserId;
  const [profile, setProfile] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [skillVerifications, setSkillVerifications] = useState([]);
  const [coins, setCoins] = useState(0);
  const [completionRewardGiven, setCompletionRewardGiven] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const [loadingPortfolio, setLoadingPortfolio] = useState(false);
  const [loadingExperience, setLoadingExperience] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [error, setError] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [verifyModalVisible, setVerifyModalVisible] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [activeTab, setActiveTab] = useState('1');
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();
  const isOwner = useMemo(() => currentUser && currentUser.id === parseInt(userId), [currentUser, userId]);

  // Debounce function to limit rapid API calls
  const debounce = (func, wait) => {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  };

  // Fetch portfolio, experience, or reviews based on tab
  const fetchTabData = useCallback(
    async (tabKey) => {
      if (!profile?.id) return;

      const cacheKey = `${tabKey}_${userId}`;
      if (cache.has(cacheKey)) {
        if (tabKey === '2') setProfile((prev) => ({ ...prev, portfolio: cache.get(cacheKey) }));
        if (tabKey === '3') setProfile((prev) => ({ ...prev, experience: cache.get(cacheKey) }));
        if (tabKey === '4') setProfile((prev) => ({ ...prev, reviews: cache.get(cacheKey).reviews, reviewsCount: cache.get(cacheKey).total }));
        return;
      }

      try {
        if (tabKey === '2') {
          setLoadingPortfolio(true);
          const portfolioData = await fetchFreelancerProfile(userId, 'portfolio');
          setProfile((prev) => ({ ...prev, portfolio: portfolioData.portfolio || [] }));
          cache.set(cacheKey, portfolioData.portfolio || []);
        } else if (tabKey === '3') {
          setLoadingExperience(true);
          const experienceData = await fetchFreelancerProfile(userId, 'experience');
          setProfile((prev) => ({ ...prev, experience: experienceData.experience || [] }));
          cache.set(cacheKey, experienceData.experience || []);
        } else if (tabKey === '4') {
          setLoadingReviews(true);
          const reviewsData = await fetchFreelancerProfile(userId, 'reviews');
          setProfile((prev) => ({ ...prev, reviews: reviewsData.reviews || [], reviewsCount: reviewsData.total || 0 }));
          cache.set(cacheKey, { reviews: reviewsData.reviews || [], total: reviewsData.total || 0 });
        }
      } catch (err) {
        messageApi.error(`Failed to load ${tabKey === '2' ? 'portfolio' : tabKey === '3' ? 'experience' : 'reviews'}`);
      } finally {
        if (tabKey === '2') setLoadingPortfolio(false);
        if (tabKey === '3') setLoadingExperience(false);
        if (tabKey === '4') setLoadingReviews(false);
      }
    },
    [profile, userId, messageApi]
  );

  const debouncedFetchTabData = useMemo(() => debounce(fetchTabData, 300), [fetchTabData]);

  useEffect(() => {
    const fetchInitialData = async () => {
      if (!userId) {
        setError('User ID is not available');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      const cacheKey = `profile_${userId}`;
      if (cache.has(cacheKey)) {
        const cachedData = cache.get(cacheKey);
        setProfile(cachedData.profile);
        setCurrentUser(cachedData.currentUser);
        setSkillVerifications(cachedData.skillVerifications);
        setCoins(cachedData.coins);
        setCompletionRewardGiven(cachedData.completionRewardGiven);
        setLoading(false);
        return;
      }

      try {
        const [profileData, userData, verifications, coinData] = await Promise.all([
          fetchFreelancerProfile(userId),
          fetchUser(),
          fetchSkillVerifications(userId),
          fetchFreelancerCoins(userId),
        ]);

        setProfile(profileData);
        setCurrentUser(userData?.user || null);
        setSkillVerifications(Array.isArray(verifications) ? verifications : []);
        setCoins(coinData.totalCoins || 0);
        setCompletionRewardGiven(profileData.completionRewardGiven || false);

        cache.set(cacheKey, {
          profile: profileData,
          currentUser: userData?.user || null,
          skillVerifications: Array.isArray(verifications) ? verifications : [],
          coins: coinData.totalCoins || 0,
          completionRewardGiven: profileData.completionRewardGiven || false,
        });
      } catch (err) {
        setError(err.message);
        messageApi.error(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [userId, messageApi]);

  const calculateProfileCompleteness = useMemo(
    () => {
      return (profileData) => {
        if (!profileData) return 0;
        const fields = [
          { key: 'title', weight: 10 },
          { key: 'location', weight: 5 },
          { key: 'phone_number', weight: 5 },
          { key: 'availability', weight: 5 },
          { key: 'hourlyRate', weight: 10 },
          { key: 'about', weight: 15 },
          { key: 'skills', weight: 15, isArray: true },
          { key: 'portfolio', weight: 20, isArray: true },
          { key: 'experience', weight: 20, isArray: true },
          { key: 'paymentMethods', weight: 10, isArray: true },
          { key: 'nationalIdImageUrl', weight: 5 },
        ];
        let completenessScore = 0;
        fields.forEach((field) => {
          const value = profileData[field.key];
          if (field.isArray) {
            if (value && value.length > 0) completenessScore += field.weight;
          } else if (value) {
            completenessScore += field.weight;
          }
        });
        return Math.min(100, completenessScore);
      };
    },
    []
  );

  const profileCompleteness = useMemo(() => calculateProfileCompleteness(profile), [profile, calculateProfileCompleteness]);

  useEffect(() => {
    if (profileCompleteness === 100 && isOwner && !completionRewardGiven && profile?.id) {
      const rewardAmount = 20;
      storeFreelancerCoin({
        user_id: parseInt(userId),
        amount: rewardAmount,
        reason: 'Profile Completion Reward',
      })
        .then(() => {
          setCoins((prev) => prev + rewardAmount);
          setCompletionRewardGiven(true);
          cache.set(`profile_${userId}`, {
            ...cache.get(`profile_${userId}`),
            coins: coins + rewardAmount,
            completionRewardGiven: true,
          });
        })
        .catch((err) => {
          if (err.response?.status !== 409) {
            messageApi.error('Failed to award coins: ' + err.message);
          }
          fetchFreelancerCoins(userId)
            .then((coinData) => {
              setCoins(coinData.totalCoins || 0);
              cache.set(`profile_${userId}`, {
                ...cache.get(`profile_${userId}`),
                coins: coinData.totalCoins || 0,
              });
            })
            .catch((coinErr) => messageApi.error('Failed to refresh coins'));
        });
    }
  }, [profileCompleteness, isOwner, completionRewardGiven, userId, messageApi, coins]);

  const handleEditProfile = () => setIsModalVisible(true);

  const handleModalCancel = () => setIsModalVisible(false);

  const handleModalOk = async () => {
    setIsModalVisible(false);
    if (userId) {
      setLoading(true);
      try {
        const [profileData, verifications, coinData] = await Promise.all([
          fetchFreelancerProfile(userId),
          fetchSkillVerifications(userId),
          fetchFreelancerCoins(userId),
        ]);
        setProfile(profileData);
        setSkillVerifications(Array.isArray(verifications) ? verifications : []);
        setCoins(coinData.totalCoins || 0);
        setCompletionRewardGiven(profileData.completionRewardGiven || false);
        cache.set(`profile_${userId}`, {
          profile: profileData,
          currentUser,
          skillVerifications: Array.isArray(verifications) ? verifications : [],
          coins: coinData.totalCoins || 0,
          completionRewardGiven: profileData.completionRewardGiven || false,
        });
      } catch (err) {
        setError(`Failed to refresh profile: ${err.message}`);
        messageApi.error(`Failed to refresh profile: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleVerifyClick = (skill) => {
    if (!skill.id) {
      messageApi.error('Skill ID not available. Please save the profile first.');
      return;
    }
    setSelectedSkill({ id: skill.id, name: skill.name });
    setVerifyModalVisible(true);
  };

  const handleVerifyModalOk = async () => {
    setVerifyModalVisible(false);
    setSelectedSkill(null);
    try {
      const verifications = await fetchSkillVerifications(profile.id);
      setSkillVerifications(Array.isArray(verifications) ? verifications : []);
      cache.set(`profile_${userId}`, {
        ...cache.get(`profile_${userId}`),
        skillVerifications: Array.isArray(verifications) ? verifications : [],
      });
    } catch (err) {
      messageApi.error('Failed to update verification status.');
    }
  };

  const handleVerifyModalCancel = () => {
    setVerifyModalVisible(false);
    setSelectedSkill(null);
  };

  const handleTabChange = (key) => {
    setActiveTab(key);
    if (key === '2' || key === '3' || key === '4') {
      debouncedFetchTabData(key);
    }
  };

  if (loading && !loadingTimeout) {
    return <FreelancerProfileSkeleton />;
  }

  if (error || !profile) {
    return (
      <Layout style={{ background: '#fafafa' }}>
        {contextHolder}
        {/* Adjusted style for mobile responsiveness */}
        <Content style={{ maxWidth: '100%', margin: '0 auto' }}>
          <Card style={{ borderRadius: 12, boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}>
            <Row justify="center" align="middle" style={{ minHeight: '200px', textAlign: 'center' }}>
              <Col>
                <Title level={3}>Profile Not Found</Title>
                <Text type="secondary">{error || 'This freelancer profile could not be loaded or does not exist.'}</Text>
                {isOwner && currentUser?.role?.name === 'aezop-freelance' && (
                  <>
                    <Divider />
                    <Paragraph>Ready to get started? Create your professional profile to attract clients.</Paragraph>
                    <Button type="primary" icon={<PlusOutlined />} onClick={handleEditProfile} size="large">
                      Create Your Profile
                    </Button>
                  </>
                )}
              </Col>
            </Row>
          </Card>
          {isOwner && (
            <Suspense fallback={<SectionSkeleton />}>
              <FreelancerProfileForm
                visible={isModalVisible}
                onOk={handleModalOk}
                onCancel={handleModalCancel}
                initialValues={null}
              />
            </Suspense>
          )}
        </Content>
      </Layout>
    );
  }

  const topVerifiedSkills = (profile.skills || []).filter((skill) => skill.verified).slice(0, 5);

  return (
    <Layout style={{ background: '#fafafa' }}>
      {contextHolder}
      <Suspense fallback={<FreelancerProfileSkeleton />}>
        {/* Removed style={{ padding: '16px' }} from Content for better mobile responsiveness */}
        <Content>
          {/* New div style for desktop centering (max-width) while allowing full width on mobile */}
          <div style={{ margin: '0 auto', maxWidth: 1200 }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={17}>
                {/* Main Profile Card */}
                <Card
                  style={{
                    borderRadius: 12,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                    position: 'relative',
                  }}
                >
                  {isOwner && (
                    <Tooltip title="Edit Profile">
                      <Button
                        type="primary"
                        shape="circle"
                        icon={<EditOutlined />}
                        onClick={handleEditProfile}
                        style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 10 }}
                      />
                    </Tooltip>
                  )}
                  <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={6} style={{ textAlign: 'center' }}>
                      <div style={{ position: 'relative', width: 96, margin: '0 auto' }}>
                        <Avatar
                          size={96}
                          src={profile.avatarUrl}
                          icon={<UserOutlined />}
                          style={{ border: '4px solid #fff', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)' }}
                        />
                        {profile.isFounder && (
                          <Tooltip title="Founder: One of the platform's first 100 members.">
                            <Tag
                              icon={<CrownOutlined />}
                              color="gold"
                              style={{
                                position: 'absolute',
                                bottom: 0,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                border: 'none',
                                padding: '4px 10px',
                                fontWeight: 'bold',
                                borderRadius: 12,
                              }}
                            >
                              Founder
                            </Tag>
                          </Tooltip>
                        )}
                      </div>
                    </Col>
                    <Col xs={24} sm={18}>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: 8 }}>
                        <Title level={2} style={{ margin: 0, fontSize: '24px', wordBreak: 'break-word' }}>
                          {profile.name}
                        </Title>
                        {profile?.verifications?.identity && (
                          <Tooltip title="This freelancer's identity has been verified.">
                            <CheckCircleFilled style={{ color: '#52c41a', fontSize: '20px' }} />
                          </Tooltip>
                        )}
                      </div>
                      <Title level={4} type="secondary" style={{ margin: '0 0 12px 0', fontSize: '18px' }}>
                        {profile.title || 'Professional Freelancer'}
                      </Title>
                      <Space direction="horizontal" wrap size={[8, 8]} style={{ marginBottom: 12 }}>
                        <Tag icon={<EnvironmentOutlined />} color="blue" style={{ fontSize: '12px', padding: '4px 8px', borderRadius: 6 }}>
                          {profile.location || 'Location not specified'}
                        </Tag>
                        {isOwner && profile.phone_number && (
                          <Tag icon={<PhoneOutlined />} color="cyan" style={{ fontSize: '12px', padding: '4px 8px', borderRadius: 6 }}>
                            {profile.phone_number}
                          </Tag>
                        )}
                        <Tag color="green" icon={<CalendarOutlined />} style={{ fontSize: '12px', padding: '4px 8px', borderRadius: 6 }}>
                          {profile.availability || 'Availability not specified'}
                        </Tag>
                      </Space>
                    </Col>
                  </Row>
                  <Divider style={{ margin: '12px 0' }} />
                  <Row justify="space-between" align="middle" gutter={[12, 12]}>
                    <Col xs={24} md={12}>
                      <Space wrap align="center">
                        <Text strong style={{ fontSize: '14px' }}>Top Skills:</Text>
                        {topVerifiedSkills.length > 0 ? (
                          topVerifiedSkills.map((skill) => (
                            <div key={skill.id || skill.name} style={{ position: 'relative', margin: '4px' }}>
                              <Tag color="blue" style={{ padding: '4px 8px', fontSize: '12px', borderRadius: 6 }}>
                                {skill.name}
                              </Tag>
                              <VerifiedBadge />
                            </div>
                          ))
                        ) : (
                          <Text type="secondary">No verified skills yet.</Text>
                        )}
                      </Space>
                    </Col>
                    <Col xs={24} md={12} style={{ textAlign: { xs: 'left', md: 'right' } }}>
                      <Space size="middle" align="center" wrap>
                        <Button
                          type="primary"
                          size="large"
                          icon={<MailOutlined />}
                          style={{
                            borderRadius: 8,
                            height: 36,
                            padding: '0 16px',
                            fontWeight: 600,
                          }}
                        >
                          Contact Me
                        </Button>
                        {isOwner && profileCompleteness < 100 && (
                          <BlinkingText
                            onClick={handleEditProfile}
                            style={{
                              color: '#ff4d4f',
                              fontWeight: 600,
                            }}
                          >
                            Complete your profile
                          </BlinkingText>
                        )}
                        {isOwner && (
                          <Tooltip title="Your Aezop Coin Balance">
                            <Space
                              align="center"
                              size="middle"
                              style={{
                                border: '1px solid #e8e8e8',
                                padding: '6px 12px',
                                borderRadius: 8,
                                background: '#fff',
                              }}
                            >
                              <AezopCoin size={20} />
                              <Text strong style={{ color: '#a2790d', fontSize: '18px' }}>
                                {coins}
                              </Text>
                              <Button
                                type="link"
                                onClick={() => navigate('/buy-coins')}
                                style={{ padding: 0, fontWeight: 500 }}
                              >
                                Get More
                              </Button>
                            </Space>
                          </Tooltip>
                        )}
                      </Space>
                    </Col>
                  </Row>
                </Card>
                {/* Content Tabs */}
                <Card
                  style={{
                    marginTop: 16,
                    borderRadius: 12,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                  }}
                >
                  <Tabs
                    defaultActiveKey="1"
                    size="large"
                    type="line"
                    onChange={handleTabChange}
                    style={{ fontWeight: 600 }}
                  >
                    <TabPane
                      tab={
                        <span>
                          <FileTextOutlined style={{ marginRight: 8 }} />
                          About
                        </span>
                      }
                      key="1"
                    >
                      <Title level={4} style={{ marginBottom: 12, fontSize: '18px' }}>
                        About Me
                      </Title>
                      <Paragraph
                        style={{
                          fontSize: 14,
                          lineHeight: 1.6,
                          whiteSpace: 'pre-wrap',
                          color: '#434343',
                        }}
                      >
                        {profile.about || 'No information provided about this freelancer.'}
                      </Paragraph>
                    </TabPane>
                    <TabPane
                      tab={
                        <span>
                          <FundProjectionScreenOutlined style={{ marginRight: 8 }} />
                          Portfolio
                        </span>
                      }
                      key="2"
                    >
                      {loadingPortfolio ? (
                        <SectionSkeleton />
                      ) : (
                        <>
                          <Title level={4} style={{ marginBottom: 16, fontSize: '18px' }}>
                            My Work
                          </Title>
                          <List
                            grid={{ gutter: 16, xs: 1, sm: 2, md: 2, lg: 3 }}
                            dataSource={profile.portfolio || []}
                            renderItem={(item) => (
                              <List.Item>
                                <Card
                                  hoverable
                                  style={{ borderRadius: 8, overflow: 'hidden' }}
                                  cover={
                                    <div style={{ height: 160, overflow: 'hidden' }}>
                                      <img
                                        alt={item.title}
                                        src={item.imageUrl}
                                        style={{
                                          width: '100%',
                                          height: '100%',
                                          objectFit: 'cover',
                                          transition: 'transform 0.3s',
                                        }}
                                        onMouseEnter={(e) => {
                                          e.currentTarget.style.transform = 'scale(1.05)';
                                        }}
                                        onMouseLeave={(e) => {
                                          e.currentTarget.style.transform = 'scale(1)';
                                        }}
                                      />
                                    </div>
                                  }
                                >
                                  <Card.Meta
                                    title={item.title}
                                    description={
                                      <Paragraph
                                        ellipsis={{ rows: 2, expandable: true, symbol: 'more' }}
                                        style={{ color: '#8c8c8c', marginBottom: 0, fontSize: 12 }}
                                      >
                                        {item.description || 'No description available'}
                                      </Paragraph>
                                    }
                                  />
                                </Card>
                              </List.Item>
                            )}
                            locale={{ emptyText: 'No portfolio items to display' }}
                          />
                        </>
                      )}
                    </TabPane>
                    <TabPane
                      tab={
                        <span>
                          <TeamOutlined style={{ marginRight: 8 }} />
                          Experience
                        </span>
                      }
                      key="3"
                    >
                      {loadingExperience ? (
                        <SectionSkeleton />
                      ) : (
                        <>
                          <Title level={4} style={{ marginBottom: 16, fontSize: '18px' }}>
                            Professional Experience
                          </Title>
                          <Timeline mode="left" style={{ marginTop: '16px' }}>
                            {(profile.experience || []).map((item, index) => (
                              <Timeline.Item
                                key={index}
                                label={item.period}
                                color="blue"
                                style={{ paddingBottom: 24 }}
                              >
                                <Title level={5} style={{ marginTop: 0, marginBottom: 8, fontSize: '16px' }}>
                                  {item.role}
                                </Title>
                                <Text strong style={{ color: '#1890ff', fontSize: 14 }}>
                                  {item.company}
                                </Text>
                                <Paragraph
                                  style={{
                                    marginTop: 8,
                                    color: '#434343',
                                    whiteSpace: 'pre-wrap',
                                    fontSize: 12,
                                  }}
                                >
                                  {item.description || 'No description provided'}
                                </Paragraph>
                              </Timeline.Item>
                            ))}
                          </Timeline>
                          {(profile.experience || []).length === 0 && (
                            <div style={{ textAlign: 'center', padding: '32px 0' }}>
                              <FileTextOutlined style={{ fontSize: 36, color: '#d9d9d9', marginBottom: 12 }} />
                              <Text type="secondary">No experience information available</Text>
                            </div>
                          )}
                        </>
                      )}
                    </TabPane>
                    <TabPane
                      tab={
                        <span>
                          <StarOutlined style={{ marginRight: 8 }} />
                          Reviews ({profile.reviewsCount || 0})
                        </span>
                      }
                      key="4"
                    >
                      {loadingReviews ? (
                        <SectionSkeleton />
                      ) : (
                        <>
                          <Title level={4} style={{ marginBottom: 16, fontSize: '18px' }}>
                            Client Testimonials
                          </Title>
                          <List
                            itemLayout="horizontal"
                            dataSource={profile.reviews || []}
                            renderItem={(item, index) => (
                              <List.Item
                                key={index}
                                style={{
                                  padding: '12px 0',
                                  borderBottom: '1px solid #f0f0f0',
                                }}
                              >
                                <List.Item.Meta
                                  avatar={
                                    <Avatar
                                      src={item.avatar}
                                      size={40}
                                      style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' }}
                                    />
                                  }
                                  title={
                                    <Space>
                                      <Text strong>{item.author}</Text>
                                      <Text type="secondary">- {item.project}</Text>
                                    </Space>
                                  }
                                  description={
                                    <>
                                      <Rate
                                        disabled
                                        allowHalf
                                        value={item.rating}
                                        style={{ marginBottom: 8, fontSize: 14 }}
                                      />
                                      <Paragraph
                                        style={{
                                          margin: 0,
                                          color: '#434343',
                                          whiteSpace: 'pre-wrap',
                                          fontSize: 12,
                                        }}
                                      >
                                        {item.content || 'No review content provided'}
                                      </Paragraph>
                                    </>
                                  }
                                />
                              </List.Item>
                            )}
                            locale={{ emptyText: 'No reviews yet' }}
                          />
                        </>
                      )}
                    </TabPane>
                    {isOwner && (
                      <TabPane
                        tab={
                          <span>
                            <AezopCoin size="14" style={{ marginRight: 8 }} />
                            Aezop Coins
                          </span>
                        }
                        key="5"
                      >
                        <Suspense fallback={<SectionSkeleton />}>
                          <FreelancerCoinManagement userId={userId} isOwner={isOwner} />
                        </Suspense>
                      </TabPane>
                    )}
                  </Tabs>
                </Card>
                {isOwner && (
                  <Suspense fallback={<SectionSkeleton />}>
                    <ReferralSection userId={userId} isOwner={isOwner} />
                  </Suspense>
                )}
              </Col>
              {/* Sidebar */}
              <Col xs={24} lg={7}>
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  {/* Stats Card */}
                  <Row gutter={[12, 12]}>
                    <Col xs={12}>
                      <ProfileStatCard
                        title="Hourly Rate"
                        value={profile.hourlyRate || 'N/A'}
                        prefix="$"
                        valueStyle={{ color: '#3f8600', fontSize: '20px' }}
                        icon={<CreditCardFilled style={{ color: '#3f8600', fontSize: 18 }} />}
                      />
                    </Col>
                    <Col xs={12}>
                      <ProfileStatCard
                        title="Rating"
                        value={profile.rating || 0}
                        precision={2}
                        suffix="/5"
                        valueStyle={{ color: '#1890ff', fontSize: '20px' }}
                        icon={<StarFilled style={{ color: '#faad14', fontSize: 18 }} />}
                      />
                    </Col>
                  </Row>
                  {/* Profile Completeness */}
                  {isOwner && (
                    <Card
                      style={{
                        borderRadius: 12,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <Title level={5} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontSize: '16px' }}>
                          <RocketOutlined />
                          Profile Completeness
                        </Title>
                        <Text strong>{profileCompleteness}%</Text>
                      </div>
                      <Tooltip title={`Completeness: ${profileCompleteness}%`}>
                        <Progress
                          percent={profileCompleteness}
                          showInfo={false}
                          strokeColor={{
                            '0%': '#faad14',
                            '100%': '#52c41a',
                          }}
                          style={{ marginBottom: 12 }}
                        />
                      </Tooltip>
                      {profileCompleteness < 100 && (
                        <Alert
                          message="Complete your profile to attract more clients!"
                          type="info"
                          showIcon
                          style={{ borderRadius: 8 }}
                        />
                      )}
                      {profileCompleteness === 100 && (
                        <Alert
                          message="Your profile is complete! Clients will find you more attractive."
                          type="success"
                          showIcon
                          style={{ borderRadius: 8 }}
                        />
                      )}
                    </Card>
                  )}
                  {/* Verifications */}
                  <Card
                    style={{
                      borderRadius: 12,
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                    }}
                  >
                    <Title level={4} style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8, fontSize: '18px' }}>
                      <SafetyCertificateFilled />
                      Verifications
                    </Title>
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <VerificationItem
                        verified={profile?.verifications?.identity}
                        text="Identity"
                        icon={<IdcardOutlined />}
                      />
                      <VerificationItem
                        verified={profile?.verifications?.payment}
                        text="Payment"
                        icon={<CreditCardFilled />}
                      />
                      <VerificationItem
                        verified={profile?.verifications?.nda}
                        text="NDA"
                        icon={<FileDoneOutlined />}
                      />
                      {isOwner && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '8px 0',
                            borderBottom: profile.nationalIdImageUrl ? '1px solid #f0f0f0' : 'none',
                          }}
                        >
                          <IdcardOutlined
                            style={{
                              color: profile.nationalIdImageUrl ? '#52c41a' : '#d9d9d9',
                              fontSize: '18px',
                              width: 24,
                            }}
                          />
                          <Text strong style={{ flex: 1 }}>National ID: </Text>
                          {profile.nationalIdImageUrl ? (
                            <Image
                              src={profile.nationalIdImageUrl}
                              alt="National ID"
                              width={60}
                              height={40}
                              preview
                              style={{
                                objectFit: 'cover',
                                borderRadius: '4px',
                                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)',
                              }}
                              onError={() => messageApi.error('Failed to load National ID image')}
                            />
                          ) : (
                            <Tag color="default">Not Uploaded</Tag>
                          )}
                        </div>
                      )}
                    </Space>
                  </Card>
                  {/* Skills */}
                  <Card
                    style={{
                      borderRadius: 12,
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                    }}
                  >
                    <Title level={4} style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8, fontSize: '18px' }}>
                      <TrophyOutlined />
                      Skills & Expertise
                    </Title>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'flex-start' }}>
                      {(profile.skills || []).map((skill) => (
                        <SkillTag
                          key={skill.id || skill.name}
                          skill={skill}
                          isOwner={isOwner}
                          onVerify={handleVerifyClick}
                          skillVerifications={skillVerifications}
                        />
                      ))}
                      {(profile.skills || []).length === 0 && (
                        <Text type="secondary">No skills added yet.</Text>
                      )}
                    </div>
                  </Card>
                  {/* Payment Methods */}
                  {isOwner && (
                    <Card
                      style={{
                        borderRadius: 12,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                      }}
                    >
                      <Title level={4} style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8, fontSize: '18px' }}>
                        <CreditCardFilled />
                        Payment Methods
                      </Title>
                      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                        {(profile.paymentMethods || []).map((method, index) => (
                          <div
                            key={index}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                              padding: '8px 0',
                              borderBottom: index < (profile.paymentMethods.length - 1) ? '1px solid #f0f0f0' : 'none',
                            }}
                          >
                            <CreditCardFilled style={{ color: '#1890ff', fontSize: '18px' }} />
                            <div style={{ flex: 1 }}>
                              <Text strong>{method.name}</Text>
                              {method.name !== 'Telebirr' && (
                                <div>
                                  <Text type="secondary" style={{ fontSize: '12px' }}>
                                    Account: {method.bank_account_number || 'Not provided'}
                                  </Text>
                                  <br />
                                  <Text type="secondary" style={{ fontSize: '12px' }}>
                                    Holder: {method.bank_account_holder_name || 'Not provided'}
                                  </Text>
                                </div>
                              )}
                              {method.name === 'Telebirr' && profile.phone_number && (
                                <Text type="secondary" style={{ fontSize: '12px' }}>
                                  Phone: {profile.phone_number}
                                </Text>
                              )}
                            </div>
                          </div>
                        ))}
                        {(profile.paymentMethods || []).length === 0 && (
                          <Text type="secondary">No payment methods added.</Text>
                        )}
                      </Space>
                    </Card>
                  )}
                </Space>
              </Col>
            </Row>
          </div>
          {isOwner && (
            <>
              <Suspense fallback={<SectionSkeleton />}>
                <FreelancerProfileForm
                  visible={isModalVisible}
                  onOk={handleModalOk}
                  onCancel={handleModalCancel}
                  initialValues={profile}
                />
              </Suspense>
              <Suspense fallback={<SectionSkeleton />}>
                <FreelancerSkillVerifyForm
                  visible={verifyModalVisible}
                  onOk={handleVerifyModalOk}
                  onCancel={handleVerifyModalCancel}
                  skill={selectedSkill}
                  freelancerId={userId}
                  freelancerProfileId={profile.id}
                />
              </Suspense>
            </>
          )}
        </Content>
      </Suspense>
    </Layout>
  );
};

export default FreelancerProfile;