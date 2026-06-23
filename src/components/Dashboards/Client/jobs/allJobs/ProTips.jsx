import React from 'react';
import { Card, Typography } from 'antd';
import { RocketOutlined, StarFilled, CheckCircleFilled } from '@ant-design/icons';

const { Text } = Typography;

const ProTips = () => {
  return (
    <Card
      title={<span style={{ fontWeight: 600, color: '#1f2937', fontSize: '18px' }}>Pro Tips for Success</span>}
      className="shadow-lg rounded-xl border-0"
      style={{
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        transition: 'transform 0.3s ease',
      }}
      headStyle={{ borderBottom: '1px solid #e5e7eb', padding: '16px 24px' }}
      bodyStyle={{ padding: '24px' }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div
          style={{
            padding: '16px',
            background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
            borderRadius: '8px',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          }}
          className="hover:shadow-md hover:-translate-y-1"
        >
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <div
              style={{
                background: '#bfdbfe',
                padding: '8px',
                borderRadius: '50%',
                marginRight: '12px',
              }}
            >
              <RocketOutlined style={{ color: '#1d4ed8' }} />
            </div>
            <div>
              <Text strong style={{ display: 'block', color: '#1f2937' }}>
                Customize Each Proposal
              </Text>
              <Text style={{ color: '#6b7280', fontSize: '13px' }}>
                Personalized proposals get 60% more responses
              </Text>
            </div>
          </div>
        </div>
        <div
          style={{
            padding: '16px',
            background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
            borderRadius: '8px',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          }}
          className="hover:shadow-md hover:-translate-y-1"
        >
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <div
              style={{
                background: '#a7f3d0',
                padding: '8px',
                borderRadius: '50%',
                marginRight: '12px',
              }}
            >
              <StarFilled style={{ color: '#15803d' }} />
            </div>
            <div>
              <Text strong style={{ display: 'block', color: '#1f2937' }}>
                Build Your Portfolio
              </Text>
              <Text style={{ color: '#6b7280', fontSize: '13px' }}>
                Showcase your best work to attract clients
              </Text>
            </div>
          </div>
        </div>
        <div
          style={{
            padding: '16px',
            background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)',
            borderRadius: '8px',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          }}
          className="hover:shadow-md hover:-translate-y-1"
        >
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <div
              style={{
                background: '#ddd6fe',
                padding: '8px',
                borderRadius: '50%',
                marginRight: '12px',
              }}
            >
              <CheckCircleFilled style={{ color: '#6d28d9' }} />
            </div>
            <div>
              <Text strong style={{ display: 'block', color: '#1f2937' }}>
                Set Clear Expectations
              </Text>
              <Text style={{ color: '#6b7280', fontSize: '13px' }}>
                Detailed project scope prevents misunderstandings
              </Text>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ProTips;