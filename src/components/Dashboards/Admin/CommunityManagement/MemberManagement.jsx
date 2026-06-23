import React, { useState, useEffect } from 'react';
import { Table, Button, message, Tag, Space, Input, Select, Card, Statistic, Row, Col, Typography, Popconfirm } from 'antd';
import { DeleteOutlined, SearchOutlined, PauseCircleOutlined, PlayCircleOutlined, UserOutlined, CheckCircleOutlined, PauseCircleFilled } from '@ant-design/icons';
import axios from "../../../../api/axiosConfig";

const { Title } = Typography;

const MemberManagement = () => {
  const [joinRequests, setJoinRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pageSize, setPageSize] = useState(10);
  const [analytics, setAnalytics] = useState({
    totalRequests: 0,
    activeRequests: 0,
    pausedRequests: 0,
  });

  useEffect(() => {
    fetchJoinRequests();
  }, []);

  const fetchJoinRequests = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/admin/community/join-requests');
      const requests = response.data;
      setJoinRequests(requests);
      updateAnalytics(requests);
    } catch (error) {
      message.error('Failed to load member join requests.');
    } finally {
      setLoading(false);
    }
  };

  const updateAnalytics = (requests) => {
    setAnalytics({
      totalRequests: requests.length,
      activeRequests: requests.filter(req => req.status !== 'paused').length,
      pausedRequests: requests.filter(req => req.status === 'paused').length,
    });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/admin/community/join-requests/${id}`);
      message.success('Join request deleted successfully');
      fetchJoinRequests();
    } catch (error) {
      message.error('Failed to delete join request');
    }
  };

  const handleTogglePause = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'paused' ? 'active' : 'paused';
      await axios.put(`/admin/community/join-requests/${id}/status`, { status: newStatus });
      message.success(`Join request ${newStatus === 'paused' ? 'paused' : 'resumed'} successfully`);
      fetchJoinRequests();
    } catch (error) {
      message.error(`Failed to ${currentStatus === 'paused' ? 'resume' : 'pause'} join request`);
    }
  };

  const filteredRequests = joinRequests.filter(req =>
    (req.email?.toLowerCase().includes(searchText.toLowerCase()) ||
     req.role?.toLowerCase().includes(searchText.toLowerCase())) &&
    (statusFilter === 'all' || req.status === statusFilter)
  );

  const memberColumns = [
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      sorter: (a, b) => a.email.localeCompare(b.email),
      render: (email) => <span className="text-sm font-medium text-gray-800">{email}</span>,
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => <Tag color="blue" className="text-xs font-semibold rounded-full px-3 py-1">{role?.toUpperCase()}</Tag>,
    },
    {
      title: 'Interests',
      dataIndex: 'interests',
      key: 'interests',
      responsive: ['md'],
      render: (interests) => interests?.map(interest => (
        <Tag key={interest} color="cyan" className="text-xs rounded-full px-2 py-0.5 m-1">{interest}</Tag>
      )),
    },
    {
      title: 'Date Joined',
      dataIndex: 'created_at',
      key: 'created_at',
      responsive: ['sm'],
      render: (date) => new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag 
          color={status === 'paused' ? 'orange' : 'green'} 
          className="text-xs font-semibold rounded-full px-3 py-1"
        >
          {status?.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle" direction="horizontal">
          <Button
            type="text"
            icon={record.status === 'paused' ? <PlayCircleOutlined className="text-green-500" /> : <PauseCircleOutlined className="text-orange-500" />}
            onClick={() => handleTogglePause(record.id, record.status)}
            className="text-xs hover:bg-gray-100 rounded-full transition-all duration-200"
          >
            {record.status === 'paused' ? 'Resume' : 'Pause'}
          </Button>
          <Popconfirm
            title="Are you sure you want to delete this request?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              icon={<DeleteOutlined className="text-red-500" />}
              className="text-xs hover:bg-gray-100 rounded-full transition-all duration-200"
            >
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
      <Title level={3} className="mb-6 text-gray-800">Member Management</Title>
      
      <Row gutter={[16, 16]} className="mb-8">
        <Col xs={24} sm={12} md={8}>
          <Card
            bordered={false}
            className="shadow-sm rounded-lg bg-white hover:shadow-md transition-shadow duration-300"
            style={{ borderTop: '3px solid #1890ff' }}
          >
            <Statistic
              title="Total Requests"
              value={analytics.totalRequests}
              prefix={<UserOutlined className="text-blue-500" />}
              valueStyle={{ color: '#1890ff', fontSize: '24px' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card
            bordered={false}
            className="shadow-sm rounded-lg bg-white hover:shadow-md transition-shadow duration-300"
            style={{ borderTop: '3px solid #ff2d55' }}
          >
            <Statistic
              title="Active Requests"
              value={analytics.activeRequests}
              prefix={<CheckCircleOutlined className="text-pink-500" />}
              valueStyle={{ color: '#ff2d55', fontSize: '24px' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card
            bordered={false}
            className="shadow-sm rounded-lg bg-white hover:shadow-md transition-shadow duration-300"
            style={{ borderTop: '3px solid #faad14' }}
          >
            <Statistic
              title="Paused Requests"
              value={analytics.pausedRequests}
              prefix={<PauseCircleFilled className="text-yellow-500" />}
              valueStyle={{ color: '#faad14', fontSize: '24px' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        bordered={false}
        className="mb-6 shadow-sm rounded-lg bg-white"
        style={{ borderTop: '3px solid #e8ecef' }}
      >
        <Space direction="horizontal" size="large" className="w-full flex flex-row justify-between items-center p-4">
          <Input
            prefix={<SearchOutlined className="text-gray-400" />}
            placeholder="Search by email or role..."
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full sm:w-64 rounded-lg"
            allowClear
            size="large"
          />
          <Select
            value={statusFilter}
            onChange={(value) => setStatusFilter(value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'active', label: 'Active' },
              { value: 'paused', label: 'Paused' },
            ]}
            className="w-full sm:w-48"
            size="large"
            dropdownStyle={{ borderRadius: '8px' }}
          />
        </Space>
      </Card>

      <Card
        bordered={false}
        className="shadow-sm rounded-lg bg-white"
        style={{ borderTop: '3px solid #e8ecef' }}
      >
        <Table
          columns={memberColumns}
          dataSource={filteredRequests}
          loading={loading}
          rowKey="id"
          pagination={{ 
            pageSize,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            onShowSizeChange: (current, size) => setPageSize(size),
            className: 'mt-4',
            showTotal: (total) => `Total ${total} requests`,
          }}
          scroll={{ x: 'max-content' }}
          className="text-sm"
          rowClassName="hover:bg-gray-50 transition-colors duration-150"
        />
      </Card>
    </div>
  );
};

export default MemberManagement;