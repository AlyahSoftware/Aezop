// src/components/sections/Testimonials.jsx
import React from 'react';
import { Typography, Card, Row, Col, Avatar } from 'antd';

const { Title } = Typography;

const testimonials = [
  {
    name: 'Samuel T.',
    feedback: 'Aezop helped me hire an expert developer in hours. Highly recommended!',
  },
  {
    name: 'Helen B.',
    feedback: 'A game-changer for freelancers! The platform is smooth and transparent.',
  },
];

const Testimonials = () => (
  <section className="py-16 px-6 max-w-6xl mx-auto bg-white">
    <Title level={2} className="text-center mb-12">What Our Users Say</Title>
    <Row gutter={[24, 24]} justify="center">
      {testimonials.map((item, idx) => (
        <Col xs={24} md={12} key={idx}>
          <Card className="shadow-sm hover:shadow-md transition">
            <div className="flex items-center gap-4 mb-3">
              <Avatar>{item.name.charAt(0)}</Avatar>
              <span className="font-medium">{item.name}</span>
            </div>
            <p className="text-gray-600 italic">"{item.feedback}"</p>
          </Card>
        </Col>
      ))}
    </Row>
  </section>
);

export default Testimonials;
