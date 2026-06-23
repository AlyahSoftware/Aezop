/**
 * @file ClientProfileManagement.js
 * @description Renders the client's profile page, supporting both profile viewing and editing.
 * It is designed to be highly performant by using a multi-stage loading process with skeleton placeholders.
 * This ensures the UI layout is rendered immediately while the component first identifies the user and
 * then fetches their profile data, preventing premature error messages.
 *
 * @requires React
 * @requires antd - For UI components like Layout, Card, Skeleton, etc.
 * @requires react-router-dom - To get the user ID from URL parameters.
 * @requires ../../services/api - A module for API calls.
 *
 * External Dependencies:
 * - AezopCoin: A custom component to display the Aezop Coin icon and balance.
 * - ClientProfileForm: A modal form for creating or editing the client profile.
 *
 * Features:
 * - Robust, multi-stage loading: (1) Identifies user, (2) Fetches data.
 * - Displays client profile information, profile completeness, and Aezop Coin balance.
 * - Allows the profile owner to edit their profile via a modal.
 * - Gracefully handles loading states with skeletons and final error states with clear messages.
 * - Fully responsive layout.
 */

/* eslint-disable no-unused-vars */
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Layout,
  Row,
  Col,
  Avatar,
  Typography,
  Button,
  Card,
  Divider,
  Tabs,
  List,
  Tooltip,
  Space,
  message,
  Progress,
  Alert,
  Tag,
  Skeleton,
} from 'antd';
import {
  UserOutlined,
  MailOutlined,
  EnvironmentOutlined,
  CreditCardFilled,
  EditOutlined,
  FileTextOutlined,
  FileDoneOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchClientProfile, saveClientProfile, fetchUser, fetchFreelancerCoins, storeFreelancerCoin, fetchCsrfToken } from '../../../../services/api';
import ClientProfileForm from './ClientProfileForm';
import AezopCoin from '../../../common/AezopCoin';
import PremiumAdCard from '../../../PremiumAdCard'; 

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

//================================================================================
// Skeleton Loader Component
//================================================================================

/**
 * Renders a skeleton placeholder for the profile page, providing an immediate
 * visual layout while data is being fetched in the background.
 */
const ProfileSkeleton = () => (
  <Row gutter={[24, 24]}>
    <Col xs={24} lg={17}>
      <Card>
        <Row gutter={[24, 24]} align="middle">
          <Col xs={24} sm={6} style={{ textAlign: 'center' }}>
            <Skeleton.Avatar active size={128} />
          </Col>
          <Col xs={24} sm={18}>
            <Skeleton.Input active style={{ width: '200px', height: '38px', marginBottom: '8px' }} />
            <Skeleton.Input active style={{ width: '250px', height: '24px' }} />
          </Col>
        </Row>
        <Divider />
        <Skeleton active paragraph={{ rows: 1, width: '60%' }} />
      </Card>
      <Card style={{ marginTop: 24 }}>
        <Skeleton active paragraph={{ rows: 4 }} />
      </Card>
    </Col>
    <Col xs={24} lg={7}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card>
          <Skeleton active paragraph={{ rows: 2 }} />
        </Card>
        <Card>
          <Skeleton active paragraph={{ rows: 1 }} />
        </Card>
      </Space>
    </Col>
  </Row>
);

//================================================================================
// Main Component
//================================================================================

const ClientProfileManagement = ({ userId: propUserId }) => {
  //----------------------------------------------------------------
  // State Management
  //----------------------------------------------------------------
  
  const [profile, setProfile] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [coins, setCoins] = useState(0);
  const [completionRewardGiven, setCompletionRewardGiven] = useState(false);
  
  // Loading states
  const [isUserCheckLoading, setIsUserCheckLoading] = useState(true); // Tracks if we are still identifying the user.
  const [isProfileLoading, setIsProfileLoading] = useState(false); // Tracks the fetching of the profile data itself.

  const [error, setError] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isAdVisible, setIsAdVisible] = useState(true); // State for ad visibility
  
  const [messageApi, contextHolder] = message.useMessage();
  const { userId: paramUserId } = useParams();
  const navigate = useNavigate(); // Add useNavigate

  //----------------------------------------------------------------
  // Memoized Values
  //----------------------------------------------------------------

  const userId = useMemo(() => paramUserId || propUserId || (currentUser ? currentUser.id.toString() : null), [paramUserId, propUserId, currentUser]);
  const isOwner = useMemo(() => currentUser && userId && currentUser.id === parseInt(userId), [currentUser, userId]);
  const profileCompleteness = useMemo(() => calculateProfileCompleteness(profile), [profile]);
  
  //----------------------------------------------------------------
  // Data Fetching and Side Effects
  //----------------------------------------------------------------

  // Effect 1: Fetch the currently authenticated user on component mount.
  // This is the first step in identifying whose profile to load.
  useEffect(() => {
    const fetchCurrentUserData = async () => {
      try {
        const data = await fetchUser();
        setCurrentUser(data?.user || null);
      } catch (e) {
        console.error('Failed to fetch current user session:', e);
        setCurrentUser(null);
      } finally {
        // This signifies that the user identification stage is complete.
        setIsUserCheckLoading(false);
      }
    };
    fetchCurrentUserData();
  }, []);

  // Effect 2: Fetch the main profile data.
  // This effect runs only after the initial user check is complete.
  useEffect(() => {
    // Wait until we have finished checking for a logged-in user.
    if (isUserCheckLoading) {
      return;
    }

    // If, after the check, we still have no userId, it's a definitive error.
    if (!userId) {
      setError('Profile not found. No user ID was provided or could be determined from the session.');
      return;
    }

    const fetchProfileData = async () => {
      setIsProfileLoading(true);
      setError(null);
      try {
        const [profileData, coinData] = await Promise.all([
          fetchClientProfile(userId),
          fetchFreelancerCoins(userId)
        ]);
        setProfile(profileData);
        setCompletionRewardGiven(profileData?.completion_reward_given || false);
        setCoins(coinData.totalCoins || 0);
      } catch (e) {
        setError(e.message || 'Failed to load profile');
        setProfile(null);
      } finally {
        setIsProfileLoading(false);
      }
    };

    fetchProfileData();
  }, [userId, isUserCheckLoading]);

  // Effect 3: Award Aezop coins upon 100% profile completion.
  useEffect(() => {
    if (profileCompleteness === 100 && isOwner && !completionRewardGiven) {
      const rewardAmount = 20;
      storeFreelancerCoin({
        user_id: parseInt(userId),
        amount: rewardAmount,
        reason: 'Profile Completion Reward',
      })
      .then(() => {
        setCoins(prevCoins => prevCoins + rewardAmount);
        setCompletionRewardGiven(true);
        messageApi.success(`Profile complete! You've earned ${rewardAmount} Aezop Coins!`);
      })
      .catch(err => {
        if (err.response?.status !== 409) {
          messageApi.error('Failed to award coins for profile completion.');
        }
      });
    }
  }, [profileCompleteness, isOwner, completionRewardGiven, userId, messageApi]);

  //----------------------------------------------------------------
  // Helper Functions
  //----------------------------------------------------------------

  function calculateProfileCompleteness(profileData) {
    if (!profileData) return 0;
    const fields = [
      { key: 'name', weight: 15 }, { key: 'email', weight: 10 },
      { key: 'phone_number', weight: 10 }, { key: 'about', weight: 15 },
      { key: 'license_documents', weight: 15, isArray: true }, { key: 'location', weight: 15 },
      { key: 'payment_method', weight: 15 }, { key: 'descriptions', weight: 15 },
    ];
    let score = fields.reduce((acc, field) => {
      const value = profileData[field.key];
      const hasValue = field.isArray ? (value && value.length > 0) : !!value;
      return hasValue ? acc + field.weight : acc;
    }, 0);
    return Math.min(100, score);
  };

  //----------------------------------------------------------------
  // Event Handlers
  //----------------------------------------------------------------

  const handleEditProfile = () => setIsModalVisible(true);
  const handleModalCancel = () => setIsModalVisible(false);

  const handleModalOk = useCallback(async (values) => {
    const key = 'savingProfile';
    messageApi.loading({ content: 'Saving profile...', key });
    try {
      await fetchCsrfToken(); // Add CSRF token fetch
      console.log('Cookies after fetchCsrfToken:', document.cookie); // Log cookies

      const formData = new FormData();
      Object.entries(values).forEach(([k, v]) => {
        if (k === 'license_documents' && v) {
          v.forEach(file => file.originFileObj && formData.append('license_documents[]', file.originFileObj, file.name));
        } else if (k === 'location' && typeof v === 'object' && v) {
          if (v.country) formData.append('location[country]', v.country);
          if (v.region) formData.append('location[region]', v.region);
          if (v.city) formData.append('location[city]', v.city);
        } else if (v !== undefined && v !== null) {
          formData.append(k, v);
        }
      });

      const response = await saveClientProfile(userId, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        withCredentials: true, // Ensure cookies are sent
      });
      setProfile(response.data);
      messageApi.success({ content: 'Profile updated successfully', key });
      setIsModalVisible(false);
    } catch (err) {
      console.error('Save profile error:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
        headers: err.config?.headers,
      });
      messageApi.error({ content: err.response?.data?.message || 'Failed to save profile', key });
    }
  }, [userId, messageApi]);

  const handleCloseAd = () => {
    setIsAdVisible(false);
  };

  //----------------------------------------------------------------
  // Render Logic
  //----------------------------------------------------------------

  if (isUserCheckLoading || isProfileLoading) {
    return (
      <Layout style={{ background: '#f8f9fa' }}>
        <Content style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
          <ProfileSkeleton />
        </Content>
      </Layout>
    );
  }

  if (error || !profile) {
    return (
      <Layout style={{ background: '#f8f9fa' }}>
        {contextHolder}
        <Content style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
          <Card>
            <Row justify="center" align="middle" style={{ minHeight: '300px', textAlign: 'center' }}>
              <Col>
                <Title level={3}>Profile Not Found</Title>
                <Text type="secondary">{error || 'This client profile could not be loaded or does not exist.'}</Text>
                {isOwner && currentUser?.role?.name === 'aezop-client' && (
                  <>
                    <Divider />
                    <Paragraph>Ready to get started? Create your client profile to start hiring.</Paragraph>
                    <Button type="primary" icon={<PlusOutlined />} onClick={handleEditProfile} size="large">
                      Create Your Profile
                    </Button>
                  </>
                )}
              </Col>
            </Row>
          </Card>
        </Content>
        {/* Render form even on error if the user is the owner, to allow creation */}
   <ClientProfileForm
  open={isModalVisible}
  onOk={handleModalOk}
  onCancel={handleModalCancel}
  initialValues={profile}
  userData={currentUser ? { name: currentUser.name, email: currentUser.email } : null}
  userId={userId || currentUser?.id}   // ✅ ensure userId is passed
/>

      </Layout>
    );
  }

  // Main Profile View
  return (
    <Layout style={{ background: '#f8f9fa' }}>
      {contextHolder}
      <Content style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        {isOwner && <PremiumAdCard visible={isAdVisible} onClose={handleCloseAd} />}
        <Row gutter={[24, 24]}>
          <Col xs={24} lg={17}>
            <Card>
              {isOwner && <Tooltip title="Edit Profile"><Button type="primary" shape="circle" icon={<EditOutlined />} onClick={handleEditProfile} style={{ position: 'absolute', top: 24, right: 24, zIndex: 10 }} /></Tooltip>}
              <Row gutter={[24, 24]} align="middle">
                <Col xs={24} sm={6} style={{ textAlign: 'center' }}><Avatar size={128} src={profile.avatar_url} icon={<UserOutlined />} /></Col>
                <Col xs={24} sm={18}>
                  <Title level={2} style={{ marginBottom: 8, wordBreak: 'break-word' }}>{profile.name}</Title>
                  <Space wrap>{profile.location && <Tag icon={<EnvironmentOutlined />} style={{ fontSize: '14px', padding: '4px 8px' }}>{`${profile.location.city}, ${profile.location.region}, ${profile.location.country}`}</Tag>}</Space>
                </Col>
              </Row>
              <Divider />
              <Row justify="space-between" align="middle" gutter={[16, 16]}>
                <Col xs={24} md={12}>
                  <Space wrap align="center">
                    <Text strong>Contact:</Text>
                    {isOwner ? (<><Tag icon={<MailOutlined />} style={{ fontSize: '14px', padding: '4px 8px' }}>{profile.email}</Tag><Tag>{profile.phone_number}</Tag></>) : <Text type="secondary">Contact details hidden for privacy.</Text>}
                  </Space>
                </Col>
                {isOwner && (
                  <Col xs={24} md={12} style={{ textAlign: 'right' }}>
                    <Tooltip title="Your Aezop Coin Balance">
                      <Space align="center" size="middle" style={{ border: '1px solid #d9d9d9', padding: '4px 12px', borderRadius: '8px' }}>
                        <AezopCoin size={24} />
                        <Text strong style={{ color: '#a2790d', fontSize: '20px' }}>{coins}</Text>
                        <Button type="link" onClick={() => message.info('Redirecting to purchase page...')}><span style={{ color: 'black', fontFamily: 'cursive' }}>want more?</span> Buy</Button>
                      </Space>
                    </Tooltip>
                  </Col>
                )}
              </Row>
            </Card>
            <Card style={{ marginTop: 24 }}>
              <Tabs defaultActiveKey="1" size="large" type="line">
                <TabPane tab={<span><FileTextOutlined /> About</span>} key="1">
                  <Title level={4}>About</Title><Paragraph style={{ fontSize: 16, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{profile.about || 'No information provided.'}</Paragraph>
                </TabPane>
                <TabPane tab={<span><FileDoneOutlined /> License Documents</span>} key="2">
                  <Title level={4}>License Documents</Title><List dataSource={profile.license_documents || []} renderItem={(doc, i) => (<List.Item><a href={doc.url} target="_blank" rel="noopener noreferrer">{doc.name || `Document ${i + 1}`}</a></List.Item>)} />
                </TabPane>
                <TabPane tab={<span><FileTextOutlined /> Descriptions</span>} key="3">
                  <Title level={4}>Descriptions</Title><Paragraph style={{ fontSize: 16, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{profile.descriptions || 'No description provided.'}</Paragraph>
                </TabPane>
              </Tabs>
            </Card>
          </Col>
          <Col xs={24} lg={7}>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              {isOwner && (
                <Card>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <Title level={5} style={{ margin: 0 }}>Profile Completeness</Title><Text strong>{profileCompleteness}%</Text>
                  </div>
                  <Tooltip title={`Completeness: ${profileCompleteness}%`}><Progress percent={profileCompleteness} showInfo={false} strokeColor={{ '0%': '#faad14', '100%': '#52c41a' }} /></Tooltip>
                  {profileCompleteness < 100 && <Alert message="Complete your profile to earn rewards and attract more freelancers!" type="info" showIcon style={{ marginTop: 16 }} />}
                </Card>
              )}
              <Card>
                <Title level={4}>Payment Method</Title>
                <List dataSource={[profile.payment_method || 'Not Specified']} renderItem={method => (<List.Item><List.Item.Meta avatar={<CreditCardFilled style={{ fontSize: '18px', color: '#1890ff' }} />} title={<Text>{method}</Text>} /></List.Item>)} />
              </Card>
            </Space>
          </Col>
        </Row>
      </Content>
      <ClientProfileForm open={isModalVisible} onOk={handleModalOk} onCancel={handleModalCancel} initialValues={profile} userData={currentUser ? { name: currentUser.name, email: currentUser.email } : null} />
    </Layout>
  );
};

export default ClientProfileManagement;