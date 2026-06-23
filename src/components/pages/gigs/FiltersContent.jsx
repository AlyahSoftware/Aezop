/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import {
  Button,
  Space,
  Typography,
  Select,
  Divider,
  Badge,
  Carousel,
  List,
  message,
  Spin,
} from 'antd';
import {
  CrownOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import axios from 'axios';
import { fetchCsrfToken, fetchUser } from '../../../services/api';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

// 🎨 Card gradient colors
const cardGradients = [
  'linear-gradient(135deg, #667eea, #764ba2)',
  'linear-gradient(135deg, #ff7e5f, #feb47b)',
  'linear-gradient(135deg, #43cea2, #185a9d)',
  'linear-gradient(135deg, #f7971e, #ffd200)',
  'linear-gradient(135deg, #00c6ff, #0072ff)',
];

// 🛠 Helper: format feature display
const formatFeatureValue = (value) => {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object') {
    // Convert {Unlimited:"Gigs"} -> "Unlimited Gigs"
    return Object.entries(value)
      .map(([k, v]) => `${k} ${v}`)
      .join(', ');
  }
  return value;
};

const HowItWorks = ({ onBack }) => {
  const howItWorksSteps = [
    { step: '1', title: 'Post a Gig', description: 'Describe your project and invite freelancers to bid.' },
    { step: '2', title: 'Select a Seller', description: 'Review profiles and choose the best fit.' },
    { step: '3', title: 'Collaborate', description: 'Work together seamlessly using our platform.' },
    { step: '4', title: 'Pay Securely', description: 'Release payment only when you\'re satisfied.' },
  ];

  return (
    <Space direction="vertical" size="large" style={{ width: '100%', padding: '16px 12px' }}>
      <Title level={2} style={{ textAlign: 'center', color: '#262626', marginBottom: 16 }}>
        How It Works
      </Title>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
        {howItWorksSteps.map((item, index) => (
          <div
            key={index}
            style={{
              position: 'relative',
              zIndex: 2,
              width: '100%',
              maxWidth: 360,
              display: 'flex',
              alignItems: 'center',
              padding: '12px 0',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateX(8px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateX(0)'; }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #faad14 0%, #d48806 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                marginRight: 16,
                border: '2px solid #667eea',
                color: '#fff',
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              {item.step}
            </div>
            <div style={{ flex: 1 }}>
              <Space align="center" size={8}>
                <Text strong style={{ fontSize: 16, color: '#262626' }}>{item.title}</Text>
              </Space>
              <Paragraph style={{ fontSize: 14, color: '#595959', margin: '4px 0 0', lineHeight: 1.5 }}>
                {item.description}
              </Paragraph>
            </div>
            {index < howItWorksSteps.length - 1 && (
              <div
                style={{
                  position: 'absolute',
                  left: 28,
                  top: '100%',
                  width: 2,
                  height: 32,
                  background: 'linear-gradient(180deg, #667eea 0%, #764ba2 100%)',
                  zIndex: 1,
                }}
              />
            )}
          </div>
        ))}
      </div>
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <Button
          type="primary"
          size="large"
          shape="round"
          onClick={onBack}
          style={{
            background: 'linear-gradient(135deg, #faad14 0%, #d48806 100%)',
            border: 'none',
            fontWeight: 600,
            padding: '0 32px',
            height: 44,
            fontSize: 16,
            boxShadow: '0 4px 12px rgba(250, 173, 20, 0.3)',
          }}
        >
          Back to Filters
        </Button>
      </div>
    </Space>
  );
};

const FiltersContent = ({
  categories,
  categoryFilter,
  deliveryFilter,
  deliveryOptions,
  onCategoryChange,
  onDeliveryChange,
  onApplyFilters,
  onPromotionClick,
  showHowItWorks,
  setShowHowItWorks,
}) => {
  const [freelancerPackages, setFreelancerPackages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch freelancer packages dynamically
  useEffect(() => {
    const fetchFreelancerPackages = async () => {
      setLoading(true);
      try {
        await fetchCsrfToken();
        await fetchUser();
        const response = await axios.get('/api/packages', { withCredentials: true });
        const filtered = response.data.filter(
          (pkg) => pkg.type.toLowerCase() === 'freelancer'
        );
        setFreelancerPackages(filtered);
      } catch (error) {
        console.error(error);
        message.error('Failed to load freelancer packages.');
      } finally {
        setLoading(false);
      }
    };

    fetchFreelancerPackages();
  }, []);

  if (showHowItWorks) {
    return <HowItWorks onBack={() => setShowHowItWorks(false)} />;
  }

  return (
    <Space direction="vertical" size="large" style={{ width: '100%', padding: '16px 12px' }}>
      <div>
        <Button
          type="primary"
          block
          size="large"
          onClick={onApplyFilters}
          style={{
            height: 48,
            borderRadius: 12,
            fontWeight: 600,
            background: 'linear-gradient(135deg, #faad14 0%, #d48806 100%)',
            border: 'none',
            boxShadow: '0 4px 15px rgba(250, 173, 20, 0.4)',
            transition: 'all 0.3s ease',
          }}
        >
          Apply Filters
        </Button>
      </div>
      <Divider style={{ margin: '16px 0', borderColor: '#f0f0f0' }} />
      <div>
        <Text strong style={{ fontSize: 16, color: '#262626', marginBottom: 12, display: 'block' }}>
          📂 Categories
        </Text>
        <Select
          value={categoryFilter}
          onChange={onCategoryChange}
          style={{ width: '100%', marginTop: 8 }}
          placeholder="Select category"
          optionFilterProp="children"
          showSearch
          size="large"
        >
          <Option key="all" value="all">
            <Space>
              <span style={{ fontSize: 16 }}>🌟</span>All Categories
            </Space>
          </Option>
          {categories.map((cat) => (
            <Option key={cat.id} value={cat.id}>
              <Space>
                <span style={{ fontSize: 16 }}>{cat.icon}</span>
                {cat.name}
              </Space>
            </Option>
          ))}
        </Select>
      </div>
      <div>
        <Text strong style={{ fontSize: 16, color: '#262626', marginBottom: 12, display: 'block' }}>
          ⚡ Delivery Time
        </Text>
        <Select
          value={deliveryFilter}
          onChange={onDeliveryChange}
          style={{ width: '100%', marginTop: 8 }}
          size="large"
        >
          {deliveryOptions.map((option) => (
            <Option key={option.value} value={option.value}>
              {option.label}
            </Option>
          ))}
        </Select>
      </div>
      <Divider style={{ margin: '20px 0', borderColor: '#f0f0f0' }} />
      <div>
        <Space align="center" style={{ marginBottom: 16 }}>
          <CrownOutlined style={{ fontSize: 18, color: '#667eea' }} />
          <Text strong style={{ fontSize: 16, color: '#262626' }}>Upgrade Your Experience</Text>
        </Space>
        <div style={{ marginTop: 16 }}>
          {loading ? (
            <Spin tip="Loading packages..." />
          ) : (
            <Carousel autoplay dots arrows>
              {freelancerPackages.map((pkg, index) => (
                <div key={pkg.id}>
                  <div
                    style={{
                      borderRadius: 16,
                      background: cardGradients[index % cardGradients.length],
                      color: 'white',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      margin: '0 8px',
                      padding: '24px',
                      position: 'relative',
                      overflow: 'hidden',
                      minHeight: 300,
                      boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
                    }}
                    onClick={() => onPromotionClick(pkg.name)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.02)';
                      e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.3)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.2)';
                    }}
                  >
                    {pkg.popular && <Badge.Ribbon text="Most Popular" color="volcano" />}
                    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                      <Space align="center">
                        {pkg.icon}
                        <div>
                          <Title level={4} style={{ color: 'white', margin: 0, fontSize: 18 }}>
                            {pkg.name}
                          </Title>
                          <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 16, fontWeight: 600 }}>
                            ${pkg.price}/month
                          </Text>
                        </div>
                      </Space>
                      <Paragraph style={{ color: 'rgba(255,255,255,0.9)', fontSize: 14, margin: 0 }}>
                        Duration: {pkg.duration_days} days
                      </Paragraph>
                      <List
                        dataSource={Object.entries(pkg.features).map(([key, value]) => ({
                          key: key.replace(/\b\w/g, (c) => c.toUpperCase()),
                          value: formatFeatureValue(value),
                        }))}
                        renderItem={(item) => (
                          <List.Item style={{ padding: '4px 0', border: 'none' }}>
                            <Space>
                              <CheckCircleOutlined style={{ color: '#fff', fontSize: 14 }} />
                              <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13 }}>
                                {item.value}
                              </Text>
                            </Space>
                          </List.Item>
                        )}
                        style={{ margin: '8px 0' }}
                      />
                      <Button
                        type="primary"
                        shape="round"
                        size="large"
                        style={{
                          background: 'linear-gradient(135deg, #faad14 0%, #d48806 100%)',
                          border: 'none',
                          color: 'white',
                          fontWeight: 600,
                          width: '100%',
                          height: 44,
                          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onPromotionClick(pkg.name);
                        }}
                      >
                        {pkg.action || 'Subscribe Now'}
                      </Button>
                    </Space>
                  </div>
                </div>
              ))}
            </Carousel>
          )}
        </div>
      </div>
    </Space>
  );
};

export default FiltersContent;
