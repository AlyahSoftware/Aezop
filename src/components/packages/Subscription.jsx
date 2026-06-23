import React, { useEffect, useState } from 'react';
import {
  Card, Table, Tag, Button, message, Statistic,
  Row, Col, Typography, Space, Input, Select, Avatar, Spin
} from 'antd';
import {
  CheckCircleOutlined, ExclamationCircleOutlined, ReloadOutlined,
  UserOutlined, SearchOutlined, CrownOutlined
} from '@ant-design/icons';
import { fetchCsrfToken } from '../../services/api';

const { Title } = Typography;
const { Option } = Select;

const Subscription = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [renewLoading, setRenewLoading] = useState(null);
  const [stats, setStats] = useState({ active: 0, expired: 0, pending: 0, total: 0 });
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      await fetchCsrfToken();
      const res = await fetch('/api/subscriptions/all', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) throw new Error('Failed to fetch subscriptions');
      const data = await res.json();
      let subs = data.subscriptions || [];

      // Apply filters client-side
      if (searchText) {
        subs = subs.filter(s => s.user?.name?.toLowerCase().includes(searchText.toLowerCase()));
      }
      if (statusFilter) {
        subs = subs.filter(s => s.status === statusFilter);
      }

      setSubscriptions(subs);

      const counts = { active: 0, expired: 0, pending: 0, total: subs.length };
      subs.forEach(s => {
        if (s.status === 'active') counts.active++;
        if (s.status === 'expired') counts.expired++;
        if (s.status === 'pending') counts.pending++;
      });
      setStats(counts);
    } catch (err) {
      console.error(err);
      message.error('Failed to fetch subscriptions.');
    } finally {
      setLoading(false);
    }
  };

  const renew = async (id) => {
    setRenewLoading(id);
    try {
      await fetchCsrfToken();
      const res = await fetch(`/api/subscriptions/${id}/renew`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) throw new Error('Renewal failed');
      message.success('Subscription renewed successfully');
      fetchData();
    } catch (err) {
      console.error(err);
      message.error('Failed to renew subscription.');
    } finally {
      setRenewLoading(null);
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchText, statusFilter]);

  const columns = [
    {
      title: 'User',
      dataIndex: ['user', 'name'],
      key: 'user',
      render: (_, record) => (
        <Space>
          <Avatar size="small" icon={<UserOutlined />} />
          {record.user ? `${record.user.name} (${record.user.email})` : 'N/A'}
        </Space>
      ),
    },
    {
      title: 'Package',
      dataIndex: ['package', 'name'],
      key: 'package',
      render: (name) => <strong>{name || 'N/A'}</strong>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag
          icon={status === 'active'
            ? <CheckCircleOutlined />
            : status === 'expired'
              ? <ExclamationCircleOutlined />
              : null}
          color={status === 'active' ? 'green' : status === 'expired' ? 'volcano' : 'blue'}
        >
          {status?.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Start Date',
      dataIndex: 'start_date',
      key: 'start_date',
      render: (date) => date ? new Date(date).toLocaleDateString() : 'N/A',
    },
    {
      title: 'End Date',
      dataIndex: 'end_date',
      key: 'end_date',
      render: (date) => date ? new Date(date).toLocaleDateString() : 'N/A',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) =>
        record.status === 'expired' ? (
          <Button
            type="primary"
            icon={<ReloadOutlined />}
            onClick={() => renew(record.id)}
            loading={renewLoading === record.id}
            style={{ height: 45, borderRadius: 8, fontWeight: 'bold' }}
          >
            Renew
          </Button>
        ) : (
          <Tag color="blue">Active</Tag>
        ),
    },
  ];

  return (
    <div style={{ padding: '40px 20px', backgroundColor: '#f0f2f5', minHeight: '100vh' }}>
      <Card style={{ borderRadius: '16px', maxWidth: '1200px', margin: '0 auto' }}>
        <Space style={{ justifyContent: 'space-between', width: '100%', marginBottom: 24 }}>
          <Title level={3}>
            <CrownOutlined style={{ marginRight: 8, color: '#f59e0b' }} />
            Subscription Management Dashboard
          </Title>
          <Button
            type="default"
            icon={<ReloadOutlined />}
            onClick={fetchData}
            loading={loading}
            style={{ height: 45, borderRadius: 8 }}
          >
            Refresh
          </Button>
        </Space>

        <Space style={{ marginBottom: 24 }}>
          <Input
            placeholder="Search by user name"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 300 }}
          />
          <Select
            placeholder="Filter by status"
            value={statusFilter}
            onChange={(value) => setStatusFilter(value)}
            style={{ width: 200 }}
            allowClear
          >
            <Option value="active">Active</Option>
            <Option value="expired">Expired</Option>
            <Option value="pending">Pending</Option>
          </Select>
        </Space>

        <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
          <Col xs={24} md={8}>
            <Card><Statistic title="Active" value={stats.active} valueStyle={{ color: '#52c41a' }} /></Card>
          </Col>
          <Col xs={24} md={8}>
            <Card><Statistic title="Expired" value={stats.expired} valueStyle={{ color: '#f5222d' }} /></Card>
          </Col>
          <Col xs={24} md={8}>
            <Card><Statistic title="Total" value={stats.total} valueStyle={{ color: '#1890ff' }} /></Card>
          </Col>
        </Row>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={subscriptions}
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default Subscription;
