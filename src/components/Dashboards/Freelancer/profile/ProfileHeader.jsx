import React from 'react';
import { Row, Col, Avatar, Typography, Button, Tag, Divider, Space, Tooltip, Badge } from 'antd';
import {
  UserOutlined,
  MailOutlined,
  CrownOutlined,
  EditOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import AezopCoin from '../../../common/AezopCoin';
import VerifiedBadge from './VerifiedBadge';

const { Title, Text } = Typography;

const ProfileHeader = ({ profile, isOwner, coins, onEditProfile, navigate }) => {
  const topVerifiedSkills = (profile.skills || []).filter((skill) => skill.verified).slice(0, 5);

  return (
    <Card style={{ 
      borderRadius: 12, 
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)', 
      position: 'relative',
      border: 'none'
    }}>
      {isOwner && (
        <Tooltip title="Edit Profile">
          <Button
            type="primary"
            shape="circle"
            icon={<EditOutlined />}
            onClick={onEditProfile}
            style={{ position: 'absolute', top: '24px', right: '24px', zIndex: 10 }}
          />
        </Tooltip>
      )}
      
      <Row gutter={[24, 24]} align="middle">
        <Col xs={24} sm={6} style={{ textAlign: 'center' }}>
          <div style={{ position: 'relative', width: 128, margin: '0 auto' }}>
            <Avatar 
              size={128} 
              src={profile.avatarUrl} 
              icon={<UserOutlined />} 
              style={{ 
                border: '4px solid #fff', 
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                backgroundColor: '#f0f0f0'
              }}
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
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: 8 }}>
            <Title level={2} style={{ margin: 0, wordBreak: 'break-word' }}>
              {profile.name}
            </Title>
            {profile?.verifications?.identity && (
              <Tooltip title="This freelancer's identity has been verified.">
                <Badge color="green" text="Verified" />
              </Tooltip>
            )}
          </div>
          
          <Title level={4} type="secondary" style={{ margin: '0 0 16px 0' }}>
            {profile.title || 'Professional Freelancer'}
          </Title>
          
          <Space direction="horizontal" wrap size={[12, 8]} style={{ marginBottom: 16 }}>
            <Tag icon={<EnvironmentOutlined />} color="blue" style={{ fontSize: '14px', padding: '6px 12px', borderRadius: 6 }}>
              {profile.location || 'Location not specified'}
            </Tag>
            {isOwner && profile.phone_number && (
              <Tag icon={<PhoneOutlined />} color="cyan" style={{ fontSize: '14px', padding: '6px 12px', borderRadius: 6 }}>
                {profile.phone_number}
              </Tag>
            )}
            <Tag color="green" icon={<CalendarOutlined />} style={{ fontSize: '14px', padding: '6px 12px', borderRadius: 6 }}>
              {profile.availability || 'Availability not specified'}
            </Tag>
          </Space>
        </Col>
      </Row>
      
      <Divider style={{ margin: '16px 0' }} />
      
      <Row justify="space-between" align="middle" gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Space wrap align="center">
            <Text strong style={{ fontSize: '16px' }}>Top Skills:</Text>
            {topVerifiedSkills.length > 0 ? (
              topVerifiedSkills.map((skill) => (
                <div key={skill.id || skill.name} style={{ position: 'relative', margin: '4px' }}>
                  <Tag color="blue" style={{ padding: '6px 12px', fontSize: '14px', borderRadius: 6 }}>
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
        
        <Col xs={24} md={12} style={{ textAlign: 'right' }}>
          <Space size="large" align="center" wrap>
            <Button 
              type="primary" 
              size="large" 
              icon={<MailOutlined />}
              style={{ 
                borderRadius: 8,
                height: 40,
                padding: '0 20px',
                fontWeight: 600
              }}
            >
              Contact Me
            </Button>
            {isOwner && (
              <Tooltip title="Your Aezop Coin Balance">
                <Space 
                  align="center" 
                  size="middle" 
                  style={{ 
                    border: '1px solid #e8e8e8', 
                    padding: '8px 16px', 
                    borderRadius: 8,
                    background: '#fff'
                  }}
                >
                  <AezopCoin size={24} />
                  <Text strong style={{ color: '#a2790d', fontSize: '20px' }}>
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
  );
};

export default ProfileHeader;