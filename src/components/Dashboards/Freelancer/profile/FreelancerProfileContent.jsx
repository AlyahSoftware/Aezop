import React, { lazy, Suspense } from 'react';
import {
  Row,
  Col,
  Card,
  Typography,
  Divider,
  Button,
  Space,
  Alert,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import AezopCoin from '../../../common/AezopCoin';
import ProfileHeader from './ProfileHeader';
import ProfileSidebar from './ProfileSidebar';
import ProfileTabs from './ProfileTabs';

const { Title, Text, Paragraph } = Typography;

const ReferralSection = lazy(() => import('./ReferralSection'));
const FreelancerCoinManagement = lazy(() => import('./FreelancerCoinManagement'));

const FreelancerProfileContent = ({
  profile,
  currentUser,
  skillVerifications,
  coins,
  isOwner,
  error,
  profileCompleteness,
  onEditProfile,
  onVerifySkill,
  userId
}) => {
  const navigate = useNavigate();

  if (error || !profile) {
    return (
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
        <Card style={{ borderRadius: 12 }}>
          <Row justify="center" align="middle" style={{ minHeight: '300px', textAlign: 'center' }}>
            <Col>
              <Title level={3}>Profile Not Found</Title>
              <Text type="secondary">{error || 'This freelancer profile could not be loaded or does not exist.'}</Text>
              {isOwner && currentUser?.role?.name === 'aezop-freelance' && (
                <>
                  <Divider />
                  <Paragraph>Ready to get started? Create your professional profile to attract clients.</Paragraph>
                  <Button type="primary" icon={<PlusOutlined />} onClick={onEditProfile} size="large">
                    Create Your Profile
                  </Button>
                </>
              )}
            </Col>
          </Row>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={17}>
          {/* Main Profile Card */}
          <ProfileHeader
            profile={profile}
            isOwner={isOwner}
            coins={coins}
            onEditProfile={onEditProfile}
            navigate={navigate}
          />
          
          {/* Content Tabs */}
          <Card style={{ 
            marginTop: 24, 
            borderRadius: 12, 
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' 
          }}>
            <ProfileTabs
              profile={profile}
              isOwner={isOwner}
              userId={userId}
            />
          </Card>
          
          {isOwner && (
            <Suspense fallback={<div>Loading referral section...</div>}>
              <ReferralSection userId={userId} isOwner={isOwner} />
            </Suspense>
          )}
        </Col>
        
        {/* Sidebar */}
        <Col xs={24} lg={7}>
          <ProfileSidebar
            profile={profile}
            isOwner={isOwner}
            profileCompleteness={profileCompleteness}
            skillVerifications={skillVerifications}
            onVerifySkill={onVerifySkill}
            coins={coins}
          />
        </Col>
      </Row>
    </div>
  );
};

export default FreelancerProfileContent;