import React from 'react';
import { Card, Row, Col, Statistic, Typography, Progress } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const GigStatsCard = ({ gigs }) => {
  const activeGigs = gigs.filter(g => g.status === 'active').length;
  const totalViews = gigs.reduce((sum, gig) => sum + gig.views, 0);
  const totalOrders = gigs.reduce((sum, gig) => sum + gig.orders, 0);
  const avgRating = gigs.length > 0 
    ? (gigs.reduce((sum, gig) => sum + gig.rating, 0) / gigs.length)
    : 0;

  return (
    <Card title="Gig Statistics">
      <Row gutter={16}>
        <Col span={6}>
          <Statistic
            title="Active Gigs"
            value={activeGigs}
            precision={0}
          />
        </Col>
        <Col span={6}>
          <Statistic
            title="Total Views"
            value={totalViews}
            precision={0}
          />
        </Col>
        <Col span={6}>
          <Statistic
            title="Total Orders"
            value={totalOrders}
            precision={0}
          />
        </Col>
        <Col span={6}>
          <div className="flex items-center">
            <Text strong className="mr-2">Average Rating:</Text>
            <Progress
              type="circle"
              percent={avgRating * 20}
              format={() => avgRating.toFixed(1)}
              width={50}
            />
          </div>
        </Col>
      </Row>
    </Card>
  );
};

export default GigStatsCard;