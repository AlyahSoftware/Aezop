import React from 'react';
import { Tag, Button, Badge, Typography, Tooltip } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';

const { Text } = Typography;

const SkillTag = ({ skill, isOwner, onVerify, skillVerifications }) => {
  const verification = skillVerifications?.find((v) => v.skill_id === skill.id);
  const isPending = verification?.status === 'pending';

  return (
    <div style={{ textAlign: 'center', position: 'relative', margin: '4px' }}>
      {skill.verified ? (
        <Tooltip title="Verified Skill">
          <Badge.Ribbon 
            text="Verified" 
            color="green"
            placement="end"
            style={{ fontSize: '10px', padding: '0 4px', height: '18px' }}
          >
            <Tag 
              color="green" 
              style={{ 
                padding: '6px 12px', 
                margin: 0,
                borderRadius: 6,
                fontSize: '14px'
              }}
            >
              {skill.name}
            </Tag>
          </Badge.Ribbon>
        </Tooltip>
      ) : (
        <>
          <Tag 
            color="default" 
            style={{ 
              padding: '6px 12px', 
              margin: 0,
              borderRadius: 6,
              fontSize: '14px'
            }}
          >
            {skill.name}
          </Tag>
          {isOwner && (
            <div style={{ marginTop: '4px' }}>
              {isPending ? (
                <Text type="secondary" style={{ fontSize: '11px' }}>
                  (Verification pending)
                </Text>
              ) : (
                <Button
                  type="link"
                  size="small"
                  onClick={() => onVerify(skill)}
                  style={{ 
                    padding: 0, 
                    fontSize: '11px', 
                    height: '16px',
                    color: '#1890ff'
                  }}
                  icon={<CheckCircleOutlined />}
                >
                  Verify
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SkillTag;