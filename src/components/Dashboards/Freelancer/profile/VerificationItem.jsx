import React from 'react';
import { Tag, Typography } from 'antd';

const { Text } = Typography;

const VerificationItem = ({ verified, text, icon }) => (
  <div style={{ 
    display: 'flex', 
    alignItems: 'center', 
    gap: '12px', 
    padding: '8px 0',
    borderBottom: '1px solid #f0f0f0'
  }}>
    <span style={{ 
      color: verified ? '#52c41a' : '#d9d9d9', 
      fontSize: '20px',
      width: 24
    }}>
      {icon}
    </span>
    <Text strong style={{ flex: 1 }}>{text}: </Text>
    <Tag 
      color={verified ? "success" : "default"} 
      style={{ 
        margin: 0,
        borderRadius: 6
      }}
    >
      {verified ? 'Verified' : 'Not Verified'}
    </Tag>
  </div>
);

export default VerificationItem;