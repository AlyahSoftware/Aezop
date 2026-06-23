import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Row,
  Col,
  Space,
  Button,
  Avatar,
  Card,
} from 'antd';
import {
  UsergroupAddOutlined,
  RocketOutlined,
} from '@ant-design/icons';

const { Title, Paragraph } = Typography;

export const JoinCommunity = ({ screens }) => {
  const navigate = useNavigate();
  return (
    <div style={{ borderRadius: 16, border: 'none', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', padding: screens.xs ? '32px 24px' : '48px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
        <Title level={2} style={{ margin: 0, marginBottom: 8 }}>Join Our Growing Community</Title>
        <Paragraph style={{ fontSize: 16, maxWidth: 600, margin: '0 auto 32px' }}>Whether you need a project completed or you're ready to showcase your skills, you're in the right place.</Paragraph>
        <Row gutter={[24, 24]} justify="center" align="stretch">
          <Col xs={24} md={10}>
            <Card hoverable style={{ borderRadius: 16, background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)', height: '100%' }} bodyStyle={{ padding: '24px' }}>
              <Space direction="vertical" align="center" size="middle" style={{ width: '100%' }}>
                <Avatar size={64} icon={<UsergroupAddOutlined />} style={{ background: 'rgba(250, 173, 20, 0.15)', color: '#faad14', fontSize: 32 }} />
                <Title level={4} style={{ color: '#2d3748', margin: 0 }}>Become a Freelancer</Title>
                <Paragraph style={{ color: '#4a5568', textAlign: 'center' }}>Join our network of professionals and start earning on your own terms.</Paragraph>
                <Button type="primary" size="large" shape="round" style={{ background: 'linear-gradient(135deg, #faad14 0%, #d48806 100%)', border: 'none', fontWeight: 600 }} onClick={() => navigate('/')}>Start Selling</Button>
              </Space>
            </Card>
          </Col>
          <Col xs={24} md={10}>
            <Card hoverable style={{ borderRadius: 16, background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)', height: '100%' }} bodyStyle={{ padding: '24px' }}>
              <Space direction="vertical" align="center" size="middle" style={{ width: '100%' }}>
                <Avatar size={64} icon={<RocketOutlined />} style={{ background: 'rgba(250, 173, 20, 0.15)', color: '#faad14', fontSize: 32 }} />
                <Title level={4} style={{ color: '#2d3748', margin: 0 }}>Hire a Professional</Title>
                <Paragraph style={{ color: '#4a5568', textAlign: 'center' }}>Find the perfect talent to bring your vision to life, on time and on budget.</Paragraph>
                <Button size="large" shape="round" style={{ background: 'transparent', borderColor: '#faad14', color: '#faad14', fontWeight: 500 }} onClick={() => navigate('/')}>Post a Job</Button>
              </Space>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};