import React, { useEffect, useState } from 'react';
import {
  Card,
  Table,
  Tag,
  Button,
  message,
  Statistic,
  Row,
  Col,
  Typography,
  Space,
  Avatar,
} from 'antd';
import {
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
  UserOutlined,
} from '@ant-design/icons';
import axios from 'axios';
// import './Dashboard.css'; 

const { Title } = Typography;

const Subscription = () => {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ active: 0, expired: 0 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const res = await axios.get(`https://aezope.com//api/subscriptions?page=${page}`);
      const data = res.data;
      setSubs(data);

      const counts = { active: 0, expired: 0 };
      data.data.forEach((s) => counts[s.status]++);
      setStats(counts);
    } catch (error) {
      message.error('Failed to load subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const renew = async (id) => {
    try {
      await axios.post(`https://aezope.com/api/subscriptions/${id}/renew`);
      message.success('Subscription renewed successfully');
      fetchData();
    } catch {
      message.error('Renewal failed');
    }
  };

  const columns = [
    {
      title: 'User',
      dataIndex: 'user',
      key: 'user',
      render: (user) => (
        <Space>
          <Avatar size="small" icon={<UserOutlined />} />
          {user?.name}
        </Space>
      ),
    },
    {
      title: 'Package',
      dataIndex: ['package', 'name'],
      key: 'package',
      render: (name) => <strong>{name}</strong>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag icon={status === 'active' ? <CheckCircleOutlined /> : <ExclamationCircleOutlined />} color={status === 'active' ? 'green' : 'volcano'}>
          {status.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Start Date',
      dataIndex: 'start_date',
      key: 'start_date',
    },
    {
      title: 'End Date',
      dataIndex: 'end_date',
      key: 'end_date',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) =>
        record.status === 'expired' ? (
          <Button type="primary" icon={<ReloadOutlined />} onClick={() => renew(record.id)}>
            Renew
          </Button>
        ) : (
          <Tag color="blue">Active</Tag>
        ),
    },
  ];

  return (
    <div style={{ padding: '2rem' }}>
      <Title level={2} style={{ marginBottom: '1.5rem', fontWeight: 600 }}>📊 Subscription Management Dashboard</Title>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card bordered={false} style={{ background: '#f6ffed' }}>
            <Statistic
              title="Active Subscriptions"
              value={stats.active}
              valueStyle={{ color: '#52c41a' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card bordered={false} style={{ background: '#fff1f0' }}>
            <Statistic
              title="Expired Subscriptions"
              value={stats.expired}
              valueStyle={{ color: '#f5222d' }}
              prefix={<ExclamationCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card
        style={{ marginTop: '2rem', borderRadius: 12 }}
        bodyStyle={{ padding: 0 }}
        bordered={false}
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={subs.data}
          pagination={{
            total: subs.total,
            onChange: fetchData,
            pageSize: subs.per_page || 10,
            current: subs.current_page,
          }}
          loading={loading}
          bordered={false}
        />
      </Card>
    </div>
  );
};

export default Subscription;
