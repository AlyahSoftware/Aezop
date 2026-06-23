import React from 'react';
import { Card, Row, Col, Typography, Space, Progress, Alert, Tag, Image } from 'antd';
import {
  SafetyCertificateFilled,
  CreditCardFilled,
  TrophyOutlined,
  RocketOutlined,
  IdcardOutlined,
  FileDoneOutlined,
  StarFilled
} from '@ant-design/icons';
import ProfileStatCard from './ProfileStatCard';
import VerificationItem from './VerificationItem';
import SkillTag from './SkillTag';

const { Title, Text } = Typography;

const ProfileSidebar = ({ profile, isOwner, profileCompleteness, skillVerifications, onVerifySkill, coins }) => {
  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      {/* Stats Card */}
      <Row gutter={[16, 16]}>
        <Col xs={12}>
          <ProfileStatCard
            title="Hourly Rate"
            value={profile.hourlyRate || 'N/A'}
            prefix="$"
            valueStyle={{ color: '#3f8600' }}
            icon={<CreditCardFilled style={{ color: '#3f8600', fontSize: 20 }} />}
          />
        </Col>
        <Col xs={12}>
          <ProfileStatCard
            title="Rating"
            value={profile.rating || 0}
            precision={2}
            suffix="/5"
            valueStyle={{ color: '#1890ff' }}
            icon={<StarFilled style={{ color: '#faad14', fontSize: 20 }} />}
          />
        </Col>
      </Row>
      
      {/* Profile Completeness */}
      {isOwner && (
        <Card style={{ 
          borderRadius: 12, 
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
          border: 'none'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Title level={5} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <RocketOutlined />
              Profile Completeness
            </Title>
            <Text strong>{profileCompleteness}%</Text>
          </div>
          <Progress
            percent={profileCompleteness}
            showInfo={false}
            strokeColor={{
              '0%': '#faad14',
              '100%': '#52c41a',
            }}
            style={{ marginBottom: 16 }}
          />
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
      <Card style={{ 
        borderRadius: 12, 
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        border: 'none'
      }}>
        <Title level={4} style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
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
        </Space>
      </Card>
      
      {/* Skills */}
      <Card style={{ 
        borderRadius: 12, 
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        border: 'none'
      }}>
        <Title level={4} style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <TrophyOutlined />
          Skills & Expertise
        </Title>
        <div style={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: '8px', 
          alignItems: 'flex-start' 
        }}>
          {(profile.skills || []).map((skill) => (
            <SkillTag 
              key={skill.id || skill.name} 
              skill={skill} 
              isOwner={isOwner}
              onVerify={onVerifySkill}
              skillVerifications={skillVerifications}
            />
          ))}
          {(profile.skills || []).length === 0 && (
            <Text type="secondary">No skills added yet.</Text>
          )}
        </div>
      </Card>
    </Space>
  );
};

export default ProfileSidebar;