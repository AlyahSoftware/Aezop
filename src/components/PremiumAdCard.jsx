/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { Card, Button, Typography, Space } from 'antd';
import { CrownOutlined,CloseOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

/**
 * @component PremiumAdCard
 * @description A reusable floating advertisement card with a lightning effect to promote premium membership.
 * @param {boolean} visible - Controls whether the card is visible.
 * @param {function} onClose - Callback to handle closing the card.
 */
const PremiumAdCard = ({ visible, onClose }) => {
  const navigate = useNavigate();

  if (!visible) return null;

  const handleUpgradeToPremium = () => {
    navigate('/aezop-client/subscription');
  };

  return (
    <Card
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        width:250,
        zIndex: 1000,
        borderRadius: 8,
      //  boxShadow: '0 4px 12px rgba(0,0,0,0.2), 0 0 10px rgba(36, 34, 30, 0.5)',
       
        background: 'linear-gradient(135deg, #fefcbf, #e2cd12ff)',
      }}
      bodyStyle={{ padding: '12px' }}
      className="floating-ad-card"
    >
      
      <Button
        shape="circle"
        icon={<CloseOutlined />}
        size="small"
        onClick={onClose}
        style={{ position: 'absolute', top: 8, right: 8 }}
      />
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        <Title level={5} style={{ margin: 0, color: '#1f2937' }}>
          <CrownOutlined style={{ marginRight: 8, color: '#f59e0b' }} />
          Go Premium!
        </Title>
        <Text style={{ color: '#374151' }}>
          Unlock exclusive features and priority support.
        </Text>
        <Button
          type="primary"
          icon={<CrownOutlined />}
          onClick={handleUpgradeToPremium}
          style={{ backgroundColor: '#4f46e5', borderColor: '#4f46e5', width: '100%' }}
        >
          Explore Plans
        </Button>
      </Space>
    </Card>
  );
};

export default PremiumAdCard;