// src/components/sections/Pathways.jsx
import React from 'react';
import { Typography, Card, Row, Col } from 'antd';
import { UserAddOutlined, RiseOutlined, TeamOutlined } from '@ant-design/icons';

const { Title } = Typography;

const pathways = [
  {
    icon: <UserAddOutlined className="text-3xl text-blue-600" />,
    title: 'Join as Freelancer',
    desc: 'Create a profile and showcase your skills.',
  },
  {
    icon: <TeamOutlined className="text-3xl text-blue-600" />,
    title: 'Post a Job',
    desc: 'Hire the best talent instantly.',
  },
  {
    icon: <RiseOutlined className="text-3xl text-blue-600" />,
    title: 'Grow Your Career',
    desc: 'Work with global clients and grow faster.',
  },
];

const Pathways = () => (
  <section className="py-16 bg-white px-6 max-w-7xl mx-auto">
    <Title level={2} className="text-center mb-12">Get Started Your Way</Title>
    <Row gutter={[24, 24]} justify="center">
      {pathways.map((item, idx) => (
        <Col xs={24} md={8} key={idx}>
          <Card className="text-center shadow hover:shadow-lg transition">
            <div className="mb-4">{item.icon}</div>
            <Title level={4}>{item.title}</Title>
            <p className="text-gray-600">{item.desc}</p>
          </Card>
        </Col>
      ))}
    </Row>
  </section>
);

export default Pathways;
