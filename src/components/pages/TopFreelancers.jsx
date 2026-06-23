// src/components/sections/TopFreelancers.jsx
import React from 'react';
import { Card, Avatar, Typography, Row, Col, Rate } from 'antd';

const { Title } = Typography;

const freelancers = [
  { name: 'Maya H.', title: 'UI/UX Designer', rating: 4.8 },
  { name: 'Joseph K.', title: 'Full Stack Developer', rating: 5 },
  { name: 'Lina M.', title: 'Copywriter', rating: 4.9 },
];

const TopFreelancers = () => (
  <section className="py-20 px-6 max-w-7xl mx-auto bg-gradient-to-b from-white to-gray-50">
    {/* Heading */}
    <div className="text-center mb-14">
      <h2 className="text-4xl font-extrabold text-gray-900 mb-3">
        Top Freelancers
      </h2>
      <p className="text-lg text-gray-600">
        Handpicked professionals delivering high-quality work
      </p>
    </div>

    {/* Freelancers Grid */}
    <Row gutter={[32, 32]} justify="center">
      {freelancers.map((user, index) => (
        <Col xs={24} sm={12} md={8} key={index}>
          <Card
            className="rounded-2xl shadow-md hover:shadow-2xl transition-transform transform hover:-translate-y-2 duration-300 text-center border border-gray-100"
            bodyStyle={{ padding: "2rem 1.5rem" }}
          >
            {/* Avatar with gradient border */}
            <div className="relative inline-block mb-5">
              <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 p-[2px]">
                <span className="block h-full w-full rounded-full bg-white"></span>
              </span>
              <Avatar
                size={80}
                className="relative z-10 bg-indigo-100 text-indigo-700 font-semibold"
              >
                {user.name.charAt(0)}
              </Avatar>
            </div>

            {/* Name & Title */}
            <Title level={4} className="!mb-1">
              {user.name}
            </Title>
            <p className="text-gray-500 mb-4">{user.title}</p>

            {/* Rating */}
            <div className="flex flex-col items-center">
              <Rate disabled defaultValue={user.rating} allowHalf />
              <p className="text-sm text-gray-400 mt-1">
                {user.rating} / 5.0
              </p>
            </div>
          </Card>
        </Col>
      ))}
    </Row>
  </section>
);

export default TopFreelancers;
