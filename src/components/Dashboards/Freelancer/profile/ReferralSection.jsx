/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Button, Card, List, Typography, message, Input, Space, Spin, Divider } from 'antd';
import { CopyOutlined, ShareAltOutlined } from '@ant-design/icons';
import { fetchReferralLink, fetchReferralHistory } from '../../../../services/api';

const { Title, Text } = Typography;

const ReferralSection = ({ userId, isOwner }) => {
  const [referralLink, setReferralLink] = useState('');
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    if (isOwner) {
      setLoading(true);
      Promise.all([fetchReferralLink(), fetchReferralHistory()])
        .then(([linkData, historyData]) => {
          if (!linkData.referral_link || linkData.referral_link.endsWith('ref=')) {
            console.error('Invalid referral link received:', linkData);
           // messageApi.error('Failed to load a valid referral link.');
            setReferralLink('');
          } else {
            console.log('Referral link loaded:', linkData.referral_link);
            setReferralLink(linkData.referral_link);
          }
          setReferrals(historyData.referrals || []);
        })
        .catch((err) => {
          console.error('Failed to load referral data:', err);
          messageApi.error('Failed to load referral data.');
        })
        .finally(() => setLoading(false));
    }
  }, [isOwner, messageApi]);

  const handleCopyLink = () => {
    if (!referralLink) {
      messageApi.error('No referral link available to copy.');
      return;
    }
    navigator.clipboard
      .writeText(referralLink)
      .then(() => messageApi.success('Referral link copied to clipboard!'))
      .catch(() => messageApi.error('Failed to copy referral link.'));
  };

  const handleShareLink = () => {
    if (!referralLink) {
      messageApi.error('No referral link available to share.');
      return;
    }
    if (navigator.share) {
      navigator
        .share({
          title: 'Join Aezop Marketplace',
          text: 'Join Aezop Marketplace and start connecting with freelancers and clients!',
          url: referralLink,
        })
        .catch(() => messageApi.error('Failed to share referral link.'));
    } else {
      messageApi.info('Share feature not supported in this browser. Please copy the link.');
    }
  };

  if (!isOwner) return null;

  return (
    <>
      {contextHolder}
      <Card style={{ marginTop: 24 }}>
        <Title level={4}>Refer a Friend</Title>
        {loading ? (
          <Spin />
        ) : (
          <>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Text>Invite friends to Aezop Marketplace and earn 10 Aezop Coins for each verified signup!</Text>
              <Input
                value={referralLink}
                readOnly
                placeholder="Your referral link will appear here"
                addonAfter={
                  <Space>
                    <Button icon={<CopyOutlined />} onClick={handleCopyLink} disabled={!referralLink}>
                      Copy
                    </Button>
                    <Button icon={<ShareAltOutlined />} onClick={handleShareLink} disabled={!referralLink}>
                      Share
                    </Button>
                  </Space>
                }
                style={{ marginTop: 16 }}
              />
            </Space>
            <Divider />
            <Title level={5}>Referral History</Title>
            <List
              dataSource={referrals}
              renderItem={(item) => (
                <List.Item>
                  <Text>
                    {item.referee_name} ({item.referee_email}) - Joined {item.created_at}
                  </Text>
                </List.Item>
              )}
              locale={{ emptyText: 'No referrals yet. Start inviting friends!' }}
            />
          </>
        )}
      </Card>
    </>
  );
};

export default ReferralSection;