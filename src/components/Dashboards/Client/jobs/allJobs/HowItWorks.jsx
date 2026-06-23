import React from 'react';
import { Card, Steps, Typography } from 'antd';
import { SearchOutlined, RocketOutlined, CheckOutlined, SafetyCertificateOutlined } from '@ant-design/icons';

const { Step } = Steps;
const { Title } = Typography;

const biddingSteps = [
  {
    title: 'Discover Opportunities',
    description: 'Explore a vast array of projects tailored to your expertise and aspirations.',
    icon: <SearchOutlined className="step-icon" />,
  },
  {
    title: 'Shape Your Proposal',
    description: 'Craft a compelling offer with your unique skills and portfolio.',
    icon: <RocketOutlined className="step-icon" />,
  },
  {
    title: 'Secure Your Role',
    description: 'Engage with clients to become their chosen collaborator.',
    icon: <CheckOutlined className="step-icon" />,
  },
  {
    title: 'Create with Confidence',
    description: 'Work securely with protected payments and clear milestones.',
    icon: <SafetyCertificateOutlined className="step-icon" />,
  },
];

const HowItWorks = () => {
  return (
    <Card
      title={<Title level={4} className="card-title">How Your Journey Begins</Title>}
      className="how-it-works"
      headStyle={{ borderBottom: 'none', padding: '16px 24px' }}
      bodyStyle={{ padding: '24px' }}
    >
      <style>
        {`
          .how-it-works {
            font-family: 'Georgia', serif;
            background: #f7f9fc;
            border-radius: 16px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
            border: none;
            transition: transform 0.3s ease;
             margin:12px;
             margin-left:0px
          }

          .how-it-works:hover {
            transform: translateY(-4px);
          }

          .card-title {
            font-size: 1.6rem;
            color: #2f4f4f;
            font-weight: 600;
            margin: 0;
          }

          @media (max-width: 768px) {
            .card-title {
              font-size: 1.4rem;
            }
          }

          .ant-steps-vertical {
            margin: 0;
          }

          .ant-steps-item-container {
            padding-left: 12px;
            margin-bottom: 24px;
          }

          .ant-steps-item-title {
            font-size: 1.2rem;
            font-weight: 500;
            color: #2f4f4f;
            margin-bottom: 8px;
          }

          @media (max-width: 768px) {
            .ant-steps-item-title {
              font-size: 1.1rem;
            }
          }

          .ant-steps-item-description {
            font-size: 0.9rem;
            font-style: italic;
            color: #6b7280;
            line-height: 1.6;
          }

          @media (max-width: 768px) {
            .ant-steps-item-description {
              font-size: 0.85rem;
            }
          }

          .ant-steps-item-icon {
            width: 48px;
            height: 48px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background: linear-gradient(135deg, #4682b4 0%, #d4a017 100%);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
          }

          .ant-steps-item-icon:hover {
            transform: scale(1.1);
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
          }

          .step-icon {
            font-size: 1.5rem;
            color: #fff;
          }

          .ant-steps-item-content {
            margin-left: 16px;
          }

          @media (max-width: 768px) {
            .ant-steps-item-icon {
              width: 40px;
              height: 40px;
            }

            .step-icon {
              font-size: 1.2rem;
            }

            .ant-steps-item-content {
              margin-left: 12px;
            }
          }

          .ant-steps-item-tail::after {
            background: #4682b4;
            width: 2px;
          }
        `}
      </style>

      <Steps direction="vertical" current={-1}>
        {biddingSteps.map((step, index) => (
          <Step
            key={index}
            title={step.title}
            description={step.description}
            icon={step.icon}
          />
        ))}
      </Steps>
    </Card>
  );
};

export default HowItWorks;