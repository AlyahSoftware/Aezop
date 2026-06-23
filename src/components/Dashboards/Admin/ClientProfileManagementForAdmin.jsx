/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useMemo } from 'react';
import { Table, Typography, message, Spin, Card, Tag, Space, Button, Tooltip, Popconfirm, Row, Col, Statistic } from 'antd';
import { EyeOutlined, UserOutlined, GiftOutlined, CheckCircleOutlined, CloseCircleOutlined, IdcardOutlined, CreditCardOutlined } from '@ant-design/icons';
import { fetchAllClientProfiles, fetchCompletionRewardCount, verifyClientIdentity, verifyClientPayment } from '../../../services/api';

const { Title, Text } = Typography;

const ClientProfileManagementForAdmin = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [completionRewardCount, setCompletionRewardCount] = useState(0);
  const [messageApi, contextHolder] = message.useMessage();

  //================================= Fetch all client profiles with pagination ==================================
  const fetchProfiles = async (page = 1) => {
    setLoading(true);
    try {
      const response = await fetchAllClientProfiles(page);
      setProfiles(response.data);
      setPagination({
        current: response.current_page,
        pageSize: response.per_page,
        total: response.total,
      });
    } catch (error) {
      console.error('Error fetching client profiles:', error.response?.status, error.response?.data || error.message);
      messageApi.error('Failed to fetch client profiles');
    } finally {
      setLoading(false);
    }
  };

  // ======================================== Fetch completion reward count ====================================
  const fetchRewardCount = async () => {
    try {
      const response = await fetchCompletionRewardCount();
      setCompletionRewardCount(response.completion_reward_count || 0);
    } catch (error) {
      console.error('Error fetching completion reward count:', error);
      messageApi.error('Failed to fetch completion reward count');
    }
  };

  useEffect(() => {
    fetchProfiles();
    fetchRewardCount();
  }, []);

  // Handle table pagination change
  const handleTableChange = (newPagination) => {
    fetchProfiles(newPagination.current);
  };

  // Handle identity verification
  const handleVerifyIdentity = async (userId, verified) => {
    try {
      await verifyClientIdentity(userId, verified);
      messageApi.success(`Identity ${verified ? 'verified' : 'unverified'} successfully`);
      fetchProfiles(pagination.current); // Refresh table
    } catch (error) {
      console.error('Failed to verify identity:', error);
      messageApi.error('Failed to update identity verification');
    }
  };

  // Handle payment verification
  const handleVerifyPayment = async (userId, verified) => {
    try {
      await verifyClientPayment(userId, verified);
      messageApi.success(`Payment method ${verified ? 'verified' : 'unverified'} successfully`);
      fetchProfiles(pagination.current); // Refresh table
    } catch (error) {
      console.error('Failed to verify payment:', error);
      messageApi.error('Failed to update payment verification');
    }
  };

  // Memoized summary stats for cards
  const summaryStats = useMemo(() => ({
    total: pagination.total,
    completionRewarded: completionRewardCount,
    verifiedIdentities: profiles.filter((profile) => profile.identity_status === 'verified').length,
    verifiedPayments: profiles.filter((profile) => profile.payment_status === 'verified').length,
  }), [completionRewardCount, pagination.total, profiles]);

  // =================================  Table columns  ==============================================
  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: 200,
    },
    {
      title: 'Phone',
      dataIndex: 'phone_number',
      key: 'phone_number',
      width: 150,
      render: (phone) => phone || 'N/A',
    },
    {
      title: 'Location',
      key: 'location',
      width: 200,
      render: (_, record) =>
        record.location?.country
          ? `${record.location.city || 'N/A'}, ${record.location.country}`
          : 'N/A',
    },
    {
      title: 'Identity Status',
      dataIndex: 'identity_status',
      key: 'identity_status',
      width: 180,
      render: (status, record) => (
        <Space>
          <Tag color={status === 'verified' ? 'green' : 'red'}>
            {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'N/A'}
          </Tag>
          <Popconfirm
            title={`Are you sure you want to ${status === 'verified' ? 'unverify' : 'verify'} this identity?`}
            onConfirm={() => handleVerifyIdentity(record.user_id, status !== 'verified')}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="link"
              icon={status === 'verified' ? <CloseCircleOutlined style={{ color: 'red' }} /> : <CheckCircleOutlined style={{ color: 'green' }} />}
              title={status === 'verified' ? 'Unverify Identity' : 'Verify Identity'}
            />
          </Popconfirm>
        </Space>
      ),
    },
    {
      title: 'Payment Status',
      dataIndex: 'payment_status',
      key: 'payment_status',
      width: 180,
      render: (status, record) => (
        <Space>
          <Tag color={status === 'verified' ? 'green' : 'red'}>
            {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'N/A'}
          </Tag>
          <Popconfirm
            title={`Are you sure you want to ${status === 'verified' ? 'unverify' : 'verify'} this payment method?`}
            onConfirm={() => handleVerifyPayment(record.user_id, status !== 'verified')}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="link"
              icon={status === 'verified' ? <CloseCircleOutlined style={{ color: 'red' }} /> : <CheckCircleOutlined style={{ color: 'green' }} />}
              title={status === 'verified' ? 'Unverify Payment' : 'Verify Payment'}
            />
          </Popconfirm>
        </Space>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center',
      fixed: 'right',
      width: 100,
      render: (_, record) => (
        <Tooltip title="View Profile">
          <Button
            type="primary"
            shape="circle"
            icon={<EyeOutlined />}
            href={`/client-profile/${record.user_id}`}
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      <Title level={2} style={{ marginBottom: '24px' }}>
        Client Profile Management
      </Title>

      {/* Summary Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Clients"
              value={summaryStats.total}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Reward Awarded"
              value={summaryStats.completionRewarded}
              prefix={<GiftOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Verified Identities"
              value={summaryStats.verifiedIdentities}
              prefix={<IdcardOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Verified Payments"
              value={summaryStats.verifiedPayments}
              prefix={<CreditCardOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <Spin spinning={loading} size="large">
          <Table
            columns={columns}
            dataSource={profiles}
            rowKey="user_id"
            pagination={pagination}
            onChange={handleTableChange}
            scroll={{ x: 'max-content' }}
          />
        </Spin>
      </Card>
    </>
  );
};

export default ClientProfileManagementForAdmin;