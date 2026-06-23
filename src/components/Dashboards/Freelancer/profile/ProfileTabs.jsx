import React, { lazy, Suspense, useCallback, useState } from 'react';
import { Tabs, List, Timeline, Rate, Typography, Card, Skeleton, Image } from 'antd';
import {
  FileTextOutlined,
  FundProjectionScreenOutlined,
  TeamOutlined,
  StarOutlined,
} from '@ant-design/icons';
import { fetchFreelancerProfile } from '../../../../services/api';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

// Simple cache for tab data
const tabCache = new Map();

// Debounce function
const debounce = (func, wait) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

const SectionSkeleton = () => (
  <Card style={{ marginTop: 24, borderRadius: 12 }}>
    <Skeleton active paragraph={{ rows: 4 }} />
  </Card>
);

const ProfileTabs = ({ profile, activeTab, onTabChange, isOwner, userId }) => {
  const [loadingPortfolio, setLoadingPortfolio] = useState(false);
  const [loadingExperience, setLoadingExperience] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [tabProfile, setTabProfile] = useState(profile);

  const fetchTabData = useCallback(async (tabKey) => {
    if (!profile?.id) return;

    const cacheKey = `${tabKey}_${userId}`;
    if (tabCache.has(cacheKey)) {
      const cachedData = tabCache.get(cacheKey);
      setTabProfile((prev) => {
        if (tabKey === '2') return { ...prev, portfolio: cachedData };
        if (tabKey === '3') return { ...prev, experience: cachedData };
        if (tabKey === '4') return { ...prev, reviews: cachedData.reviews, reviewsCount: cachedData.total };
        return prev;
      });
      return;
    }

    try {
      if (tabKey === '2') {
        setLoadingPortfolio(true);
        const portfolioData = await fetchFreelancerProfile(userId, 'portfolio');
        const portfolioItems = portfolioData.portfolio || [];
        setTabProfile((prev) => ({ ...prev, portfolio: portfolioItems }));
        tabCache.set(cacheKey, portfolioItems);
      } else if (tabKey === '3') {
        setLoadingExperience(true);
        const experienceData = await fetchFreelancerProfile(userId, 'experience');
        const experienceItems = experienceData.experience || [];
        setTabProfile((prev) => ({ ...prev, experience: experienceItems }));
        tabCache.set(cacheKey, experienceItems);
      } else if (tabKey === '4') {
        setLoadingReviews(true);
        const reviewsData = await fetchFreelancerProfile(userId, 'reviews');
        const reviews = reviewsData.reviews || [];
        const reviewsCount = reviewsData.total || 0;
        setTabProfile((prev) => ({ ...prev, reviews, reviewsCount }));
        tabCache.set(cacheKey, { reviews, total: reviewsCount });
      }
    } catch (err) {
      console.error(`Failed to load ${tabKey === '2' ? 'portfolio' : tabKey === '3' ? 'experience' : 'reviews'}:`, err);
    } finally {
      if (tabKey === '2') setLoadingPortfolio(false);
      if (tabKey === '3') setLoadingExperience(false);
      if (tabKey === '4') setLoadingReviews(false);
    }
  }, [profile, userId]);

  const debouncedFetchTabData = useCallback(debounce(fetchTabData, 300), [fetchTabData]);

  const handleTabChange = (key) => {
    onTabChange(key);
    if (key === '2' || key === '3' || key === '4') {
      debouncedFetchTabData(key);
    }
  };

  return (
    <Tabs 
      defaultActiveKey="1" 
      activeKey={activeTab}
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
        <Title level={4} style={{ marginBottom: 16 }}>About Me</Title>
        <Paragraph style={{ 
          fontSize: 16, 
          lineHeight: 1.8, 
          whiteSpace: 'pre-wrap',
          color: '#434343'
        }}>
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
            <Title level={4} style={{ marginBottom: 24 }}>My Work</Title>
            <List
              grid={{ gutter: 24, xs: 1, sm: 2, md: 2, lg: 3 }}
              dataSource={tabProfile.portfolio || []}
              renderItem={(item) => (
                <List.Item>
                  <Card
                    hoverable
                    style={{ borderRadius: 8, overflow: 'hidden' }}
                    cover={
                      <div style={{ height: 200, overflow: 'hidden' }}>
                        <img 
                          alt={item.title} 
                          src={item.imageUrl} 
                          style={{ 
                            width: '100%', 
                            height: '100%', 
                            objectFit: 'cover',
                            transition: 'transform 0.3s'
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
                          style={{ color: '#8c8c8c', marginBottom: 0 }}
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
            <Title level={4} style={{ marginBottom: 24 }}>Professional Experience</Title>
            <Timeline mode="left" style={{ marginTop: '24px' }}>
              {(tabProfile.experience || []).map((item, index) => (
                <Timeline.Item 
                  key={index} 
                  label={item.period}
                  color="blue"
                  style={{ paddingBottom: 32 }}
                >
                  <Title level={5} style={{ marginTop: 0, marginBottom: 8 }}>
                    {item.role}
                  </Title>
                  <Text strong style={{ color: '#1890ff', fontSize: 15 }}>
                    {item.company}
                  </Text>
                  <Paragraph 
                    style={{ 
                      marginTop: 8, 
                      color: '#434343',
                      whiteSpace: 'pre-wrap'
                    }}
                  >
                    {item.description || 'No description provided'}
                  </Paragraph>
                </Timeline.Item>
              ))}
            </Timeline>
            {(tabProfile.experience || []).length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <FileTextOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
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
            Reviews ({tabProfile.reviewsCount || 0})
          </span>
        } 
        key="4"
      >
        {loadingReviews ? (
          <SectionSkeleton />
        ) : (
          <>
            <Title level={4} style={{ marginBottom: 24 }}>Client Testimonials</Title>
            <List
              itemLayout="horizontal"
              dataSource={tabProfile.reviews || []}
              renderItem={(item, index) => (
                <List.Item 
                  key={index}
                  style={{ 
                    padding: '16px 0',
                    borderBottom: '1px solid #f0f0f0'
                  }}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar 
                        src={item.avatar} 
                        size={48} 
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
                          style={{ marginBottom: 8, fontSize: 16 }} 
                        />
                        <Paragraph 
                          style={{ 
                            margin: 0, 
                            color: '#434343',
                            whiteSpace: 'pre-wrap'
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
            {/* Coin management will be handled by parent component */}
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Text>Coin management content will be loaded separately</Text>
            </div>
          </Suspense>
        </TabPane>
      )}
    </Tabs>
  );
};

export default ProfileTabs;