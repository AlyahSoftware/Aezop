import React from 'react';
import { Tag, Tooltip } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';

const VerifiedBadge = ({ style }) => (
  <Tooltip title="Verified Skill">
    <Tag
      color="success"
      icon={<CheckCircleOutlined />}
      style={{
        position: 'absolute',
        top: '-8px',
        right: '-12px',
        fontSize: '10px',
        padding: '2px 6px',
        border: 'none',
        borderRadius: 12,
        fontWeight: 'bold',
        ...style,
      }}
    >
      Verified
    </Tag>
  </Tooltip>
);

export default VerifiedBadge;