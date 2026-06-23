import React from 'react';
import { Card, Carousel, Typography, Button } from 'antd';
import { StarFilled, TrophyOutlined, FireFilled, ArrowRightOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const promotions = [
  {
    title: "Elevate Your Presence",
    description: "Unlock triple visibility and direct connections with clients through a Premium Membership.",
    icon: <StarFilled className="promotion-icon" />,
    cta: "Upgrade Now",
    bg: "linear-gradient(135deg, #4682b4 0%, #d4a017 100%)",
  },
  {
    title: "Pursue Elite Projects",
    description: "Access exclusive, high-budget opportunities to fuel your ambitions.",
    icon: <TrophyOutlined className="promotion-icon" />,
    cta: "View Projects",
    bg: "linear-gradient(135deg, #4682b4 0%, #d4a017 100%)",
  },
  {
    title: "Seize Urgent Opportunities",
    description: "Jump into trending projects with immediate hiring needs.",
    icon: <FireFilled className="promotion-icon" />,
    cta: "Apply Now",
    bg: "linear-gradient(135deg, #4682b4 0%, #d4a017 100%)",
  },
];

const PromotionalCarousel = () => {
  return (
    <Card
      className="promotional-carousel"
      bodyStyle={{ padding: 0 }}
    >
      <style>
        {`
          .promotional-carousel {
            font-family: 'Georgia', serif;
            background: #f7f9fc;
            border-radius: 16px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            transition: transform 0.3s ease;
            margin:12px;
           margin-left:0px
          }

          .promotional-carousel:hover {
            transform: translateY(-4px);
          }

          .carousel-slide {
            padding: 32px;
            border-radius: 12px;
            min-height: 240px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            position: relative;
            overflow: hidden;
          }

          .carousel-slide::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.2), transparent);
            opacity: 0.5;
            z-index: 1;
          }

          .carousel-content {
            position: relative;
            z-index: 2;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            color: #fff;
          }

          .carousel-title {
            font-size: 1.8rem;
            font-weight: 600;
            margin-bottom: 12px;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          }

          @media (max-width: 768px) {
            .carousel-title {
              font-size: 1.4rem;
            }
          }

          .carousel-description {
            font-size: 1rem;
            font-style: italic;
            opacity: 0.9;
            line-height: 1.6;
            max-width: 70%;
          }

          @media (max-width: 768px) {
            .carousel-description {
              font-size: 0.9rem;
              max-width: 100%;
            }
          }

          .promotion-icon {
            font-size: 2.5rem;
            color: #d4a017;
            transition: transform 0.3s ease;
          }

          .promotion-icon:hover {
            transform: scale(1.2);
          }

          .carousel-button {
            background: #d4a017;
            border-color: #d4a017;
            color: #1a1a1a;
            font-weight: 500;
            padding: 0 24px;
            height: 40px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            transition: background 0.3s ease, transform 0.2s ease;
          }

          .carousel-button:hover {
            background: #e6b800;
            transform: scale(1.05);
          }

          .ant-carousel .slick-dots li button {
            background: #4682b4;
            opacity: 0.5;
            border-radius: 8px;
            width: 10px;
            height: 10px;
          }

          .ant-carousel .slick-dots li.slick-active button {
            background: #d4a017;
            opacity: 1;
          }

          @media (max-width: 768px) {
            .carousel-slide {
              padding: 24px;
              min-height: 200px;
            }
          }
        `}
      </style>

      <Carousel autoplay effect="fade" dotPosition="bottom">
        {promotions.map((promo, index) => (
          <div
            key={index}
            className="carousel-slide"
            style={{ background: promo.bg }}
          >
            <div className="carousel-content">
              <div>
                <Title level={4} className="carousel-title">
                  {promo.title}
                </Title>
                <Text className="carousel-description">
                  {promo.description}
                </Text>
              </div>
              <div className="promotion-icon-wrapper">
                {promo.icon}
              </div>
            </div>
            <Button
              type="primary"
              shape="round"
              className="carousel-button"
            >
              {promo.cta} <ArrowRightOutlined style={{ marginLeft: '8px' }} />
            </Button>
          </div>
        ))}
      </Carousel>
    </Card>
  );
};

export default PromotionalCarousel;