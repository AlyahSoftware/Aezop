import React from 'react';
import { Card, Statistic, Space, Typography } from 'antd';

const { Text } = Typography;

const ProfileStatCard = ({ title, value, prefix, suffix, valueStyle, icon }) => (
  <Card 
    style={{ 
      borderRadius: 12, 
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
      height: '100%',
      border: 'none'
    }}
    bodyStyle={{ padding: '16px' }}
  >
    <Space direction="vertical" size="small" style={{ width: '100%' }}>
      <Text type="secondary" style={{ fontSize: '14px' }}>{title}</Text>
      <Space align="center" size="middle">
        {icon}
        <Statistic
          value={value}
          prefix={prefix}
          suffix={suffix}
          valueStyle={{ 
            fontSize: '24px', 
            fontWeight: 600, 
            ...valueStyle 
          }}
        />
      </Space>
    </Space>
  </Card>
);

export default ProfileStatCard;