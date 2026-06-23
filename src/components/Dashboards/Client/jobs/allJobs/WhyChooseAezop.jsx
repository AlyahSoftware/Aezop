import React from 'react';
import { Card, Typography } from 'antd';
import { CheckCircleFilled } from '@ant-design/icons';

const { Text } = Typography;

const WhyChooseAezop = () => {
  const reasons = [
    {
      title: 'Secure Payments',
      description: 'Funds held securely until work is approved',
    },
    {
      title: 'Global Opportunities',
      description: 'Access clients from around the world',
    },
    {
      title: 'Flexible Work',
      description: 'Choose projects that fit your schedule',
    },
    {
      title: 'Dedicated Support',
      description: '24/7 assistance for all your needs',
    },
  ];

  return (
    <Card
      title={<span style={{ fontWeight: 600, color: '#1f2937', fontSize: '18px' }}>Why Choose Aezop?</span>}
      className="shadow-lg rounded-xl border-0"
      style={{
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        transition: 'transform 0.3s ease',
      }}
      headStyle={{ borderBottom: '1px solid #e5e7eb', padding: '16px 24px' }}
      bodyStyle={{ padding: '24px' }}
    >
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {reasons.map((item, index) => (
          <li
            key={index}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              padding: '12px',
              borderRadius: '8px',
              background: index % 2 === 0 ? '#f9fafb' : '#ffffff',
              transition: 'background 0.3s ease',
            }}
            className="hover:bg-gray-100"
          >
            <CheckCircleFilled
              style={{ color: '#10b981', marginTop: '4px', marginRight: '12px', fontSize: '18px' }}
            />
            <div>
              <Text strong style={{ color: '#1f2937' }}>
                {item.title}
              </Text>
              <Text style={{ display: 'block', color: '#6b7280', fontSize: '13px' }}>
                {item.description}
              </Text>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default WhyChooseAezop;