// src/components/sections/PopularGigs.jsx
import React from 'react';
import { Card, Typography, Row, Col } from 'antd';

const { Title } = Typography;

const gigs = [
  { title: 'Logo Design', price: '$50', category: 'Graphics' },
  { title: 'React App Fix', price: '$100', category: 'Web Development' },
  { title: 'Social Media Marketing', price: '$80', category: 'Marketing' },
];

const PopularGigs = () => (
  <section className="py-16 px-6 max-w-7xl mx-auto">
    <Title level={2} className="text-center mb-10">Popular Gigs</Title>
    <Row gutter={[24, 24]} justify="center">
      {gigs.map((gig, index) => (
        <Col xs={24} sm={12} md={8} key={index}>
          <Card hoverable className="transition-shadow shadow-md">
            <Title level={4}>{gig.title}</Title>
            <p className="text-sm text-gray-500">{gig.category}</p>
            <p className="mt-2 font-semibold">{gig.price}</p>
          </Card>
        </Col>
      ))}
    </Row>
  </section>
);

export default PopularGigs;
