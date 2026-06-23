import React from 'react';
import { Layout, Card, Row, Col, Skeleton, Divider, Space } from 'antd';

const { Content } = Layout;

const FreelancerProfileSkeleton = () => (
  <Layout style={{ background: '#fafafa', padding: '24px' }}>
    <Content style={{ maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      <Card style={{ borderRadius: 12 }}>
        <Row gutter={[24, 24]} align="middle">
          <Col xs={24} sm={6} style={{ textAlign: 'center' }}>
            <Skeleton.Avatar active size={128} shape="circle" />
          </Col>
          <Col xs={24} sm={18}>
            <Skeleton active title={{ width: '60%' }} paragraph={{ rows: 2, width: ['80%', '50%'] }} />
          </Col>
        </Row>
        <Divider />
        <Skeleton active paragraph={{ rows: 1 }} />
      </Card>
      
      <Card style={{ marginTop: 24, borderRadius: 12 }}>
        <Skeleton active paragraph={{ rows: 4 }} />
      </Card>
      
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={17}>
          <Card style={{ borderRadius: 12 }}>
            <Skeleton active paragraph={{ rows: 6 }} />
          </Card>
        </Col>
        <Col xs={24} lg={7}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Card style={{ borderRadius: 12 }}>
              <Skeleton active paragraph={{ rows: 2 }} />
            </Card>
            <Card style={{ borderRadius: 12 }}>
              <Skeleton active paragraph={{ rows: 3 }} />
            </Card>
            <Card style={{ borderRadius: 12 }}>
              <Skeleton active paragraph={{ rows: 2 }} />
            </Card>
          </Space>
        </Col>
      </Row>
    </Content>
  </Layout>
);

export default FreelancerProfileSkeleton;