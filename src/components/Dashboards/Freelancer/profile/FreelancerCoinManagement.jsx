/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import { Card, List, Typography, Space, Button, Tooltip, message } from 'antd';
import { BankOutlined, GiftOutlined, UserAddOutlined } from '@ant-design/icons';
import { fetchFreelancerCoins } from '../../../../services/api';
import AezopCoin from '../../../common/AezopCoin';

const { Title, Text, Paragraph } = Typography;

const FreelancerCoinManagement = ({ userId, isOwner }) => {
  const [coins, setCoins] = useState(0);
  const [coinHistory, setCoinHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    const fetchCoins = async () => {
      setLoading(true);
      try {
        const data = await fetchFreelancerCoins(userId);
        setCoins(data.totalCoins || 0);
        setCoinHistory(
          data.history.map((item, index) => ({
            id: item.id,
            reason: item.reason,
            amount: item.amount,
            date: new Date(item.created_at).toLocaleDateString(),
            icon: item.reason === 'Profile Completion Reward' ? (
              <GiftOutlined style={{ color: '#D4AF37', fontSize: '24px' }} />
            ) : item.reason === 'Invitation' ? (
              <UserAddOutlined style={{ color: '#52c41a', fontSize: '24px' }} />
            ) : (
              <BankOutlined style={{ color: '#1890ff', fontSize: '24px' }} />
            ),
          }))
        );
      } catch (error) {
        messageApi.error('Failed to fetch coin data: ' + error.message);
      } finally {
        setLoading(false);
      }
    };

    if (userId && isOwner) {
      fetchCoins();
    }
  }, [userId, isOwner, messageApi]);

  return (
    <>
      {contextHolder}
      <Card loading={loading}>
        <Title level={4}>Aezop Coin History</Title>
        <Paragraph type="secondary">A record of all the coins you've earned on the platform.</Paragraph>
        <Space align="center" style={{ marginBottom: 16 }}>
          <Tooltip title="Your Aezop Coin Balance">
            <Space align="center" size="middle">
              <AezopCoin size={24} />
              <Text strong style={{ color: '#a2790d', fontSize: '18px' }}>{coins}</Text>
            </Space>
          </Tooltip>
          <Button type="link" style={{border:'1px solid blue'}}><span style={{color:'black', fontFamily:'cursive'}}>wants more?</span>Buy</Button>
        </Space>
        <List
          itemLayout="horizontal"
          dataSource={coinHistory}
          renderItem={item => (
            <List.Item>
              <List.Item.Meta
                avatar={item.icon}
                title={<Text strong>{item.reason}</Text>}
                description={`Date: ${item.date}`}
              />
              <Text strong style={{ color: '#3f8600', fontSize: '16px', whiteSpace: 'nowrap' }}>
                + {item.amount} Coins
              </Text>
            </List.Item>
          )}
        />
      </Card>
    </>
  );
};

export default FreelancerCoinManagement;