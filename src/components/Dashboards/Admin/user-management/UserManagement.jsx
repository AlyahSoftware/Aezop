/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Spin, Card, Space, Popconfirm, Tag, Row, Col, Statistic } from 'antd';
import {
  fetchUsers,
  createUser,
  updateUser,
  deleteUser,
  verifyUserEmail,
  fetchRoles,
  toggleUserStatus,
  bulkDeleteUsers,
  bulkToggleUserStatus,
  bulkVerifyUserEmail,
  fetchAllFreelancerProfiles, // <-- Added import
} from '../../../../services/api';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  PoweroffOutlined,
  SearchOutlined,
  DeleteOutlined,
  UserOutlined,
  TeamOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons';

const { Option } = Select;

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [messageApi, contextHolder] = message.useMessage();
  const [searchText, setSearchText] = useState('');
  const [filteredRoles, setFilteredRoles] = useState([]);
  const [filteredStatuses, setFilteredStatuses] = useState([]);
  const [filteredVerified, setFilteredVerified] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [phoneMap, setPhoneMap] = useState({}); // <-- New state: user_id -> phone_number
  const [userStats, setUserStats] = useState({
    totalUsers: 0,
    totalFreelancers: 0,
    totalClients: 0,
    activeUsers: 0,
    verifiedUsers: 0,
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
    pageSizeOptions: ['10', '20', '50'],
    showSizeChanger: true,
    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} users`,
  });

  // ---------- Fetch freelancer profiles to map phone numbers ----------
  const fetchPhoneMap = useCallback(async () => {
    try {
      const response = await fetchAllFreelancerProfiles(1, 1000); // fetch all (adjust if many)
      const profiles = response.data || [];
      const map = {};
      profiles.forEach((profile) => {
        if (profile.user_id && profile.phone_number) {
          map[profile.user_id] = profile.phone_number;
        }
      });
      setPhoneMap(map);
    } catch (error) {
      console.error('Error fetching freelancer profiles for phone numbers:', error);
      // Non‑critical – keep existing map
    }
  }, []);

  // Calculate user statistics
  const calculateUserStats = useCallback((usersData) => {
    if (!usersData || !Array.isArray(usersData)) return;

    const stats = {
      totalUsers: usersData.length,
      totalFreelancers: usersData.filter((user) => user.role?.name === 'aezop-freelance').length,
      totalClients: usersData.filter((user) => user.role?.name === 'aezop-client').length,
      activeUsers: usersData.filter((user) => user.status === 'active').length,
      verifiedUsers: usersData.filter((user) => user.email_verified_at).length,
    };

    setUserStats(stats);
  }, []);

  // Fetch users with pagination support
  const fetchUserData = useCallback(
    async (page = 1, pageSize = pagination.pageSize) => {
      setLoading(true);
      try {
        console.log(`Fetching users (page: ${page}, pageSize: ${pageSize})...`);
        const response = await fetchUsers({ page, per_page: pageSize });
        const { data, total, current_page, per_page } = response;
        console.log('Fetched users:', data);

        // Sort by id descending to show most recent users first
        const sortedData = (data || []).sort((a, b) => b.id - a.id);
        setUsers(sortedData);

        calculateUserStats(sortedData || []);

        setPagination((prev) => ({
          ...prev,
          current: current_page || page,
          pageSize: per_page || pageSize,
          total: total || data.length,
        }));
        setSelectedRowKeys([]);

        // After users are fetched, fetch freelancer profiles to get phone numbers
        await fetchPhoneMap();
      } catch (error) {
        console.error('Error fetching users:', error);
        messageApi.error('Failed to fetch users');
        setUsers([]);
        setUserStats({
          totalUsers: 0,
          totalFreelancers: 0,
          totalClients: 0,
          activeUsers: 0,
          verifiedUsers: 0,
        });
        setPagination((prev) => ({ ...prev, total: 0 }));
      } finally {
        setLoading(false);
      }
    },
    [pagination.pageSize, calculateUserStats, messageApi, fetchPhoneMap]
  );

  // Fetch roles
  const fetchRoleData = async () => {
    try {
      console.log('Fetching roles...');
      const response = await fetchRoles();
      console.log('Fetched roles:', response);
      setRoles(response || []);
    } catch (error) {
      console.error('Error fetching roles:', error);
      messageApi.error('Failed to fetch roles. Role-related actions are disabled.');
      setRoles([]);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchUserData(pagination.current, pagination.pageSize);
    fetchRoleData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchUserData, pagination.current, pagination.pageSize]);

  // Compute filtered users (includes phone number from map)
  const filteredUsers = users.filter((user) => {
    const phone = phoneMap[user.id] || '';
    const matchesSearch =
      user.name.toLowerCase().includes(searchText.toLowerCase()) ||
      user.email.toLowerCase().includes(searchText.toLowerCase()) ||
      phone.includes(searchText);
    const matchesRole = filteredRoles.length === 0 || filteredRoles.includes(user.role?.id);
    const matchesStatus = filteredStatuses.length === 0 || filteredStatuses.includes(user.status);
    const matchesVerified =
      filteredVerified === null ||
      (filteredVerified === 'verified' ? !!user.email_verified_at : !user.email_verified_at);
    return matchesSearch && matchesRole && matchesStatus && matchesVerified;
  });

  // Handle pagination change
  const handleTableChange = (newPagination) => {
    setPagination((prev) => ({
      ...prev,
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    }));
  };

  // Show modal for creating or editing user
  const showModal = (user = null) => {
    if (!roles.length && !isEditMode) {
      messageApi.warning('Cannot add new user: No roles available.');
      return;
    }
    setIsModalVisible(true);
    setIsEditMode(!!user);
    setCurrentUser(user);
    if (user) {
      form.setFieldsValue({
        name: user.name,
        email: user.email,
        phone: phoneMap[user.id] || '', // prefill from map if exists
        role_id: user.role_id,
        status: user.status,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ status: 'active' });
    }
  };

  // Handle form submission
  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      if (isEditMode) {
        await updateUser(currentUser.id, values);
        messageApi.success('User updated successfully');
      } else {
        await createUser(values);
        messageApi.success('User created successfully');
      }
      fetchUserData(pagination.current, pagination.pageSize);
      setIsModalVisible(false);
      form.resetFields();
    } catch (error) {
      console.error('Error submitting form:', error);
      messageApi.error(`Failed to ${isEditMode ? 'update' : 'create'} user`);
    } finally {
      setLoading(false);
    }
  };

  // Bulk and single actions (unchanged)
  const handleBulkDelete = async () => {
    setLoading(true);
    try {
      await bulkDeleteUsers({ ids: selectedRowKeys });
      fetchUserData(pagination.current, pagination.pageSize);
      messageApi.success('Selected users deleted successfully');
    } catch (error) {
      console.error('Error deleting users:', error);
      messageApi.error('Failed to delete selected users');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkToggleStatus = async (status) => {
    setLoading(true);
    try {
      await bulkToggleUserStatus({ ids: selectedRowKeys, status });
      fetchUserData(pagination.current, pagination.pageSize);
      messageApi.success(
        `Selected users ${status === 'active' ? 'activated' : 'deactivated'} successfully`
      );
    } catch (error) {
      console.error(`Error ${status === 'active' ? 'activating' : 'deactivating'} users:`, error);
      messageApi.error(
        `Failed to ${status === 'active' ? 'activate' : 'deactivate'} selected users`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBulkVerifyEmail = async () => {
    setLoading(true);
    try {
      await bulkVerifyUserEmail({ ids: selectedRowKeys });
      fetchUserData(pagination.current, pagination.pageSize);
      messageApi.success("Selected users' emails verified successfully");
    } catch (error) {
      console.error('Error verifying emails:', error);
      messageApi.error('Failed to verify emails for selected users');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setLoading(true);
    try {
      await deleteUser(id);
      fetchUserData(pagination.current, pagination.pageSize);
      messageApi.success('User deleted successfully');
    } catch (error) {
      console.error('Error deleting user:', error);
      messageApi.error('Failed to delete user');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async (id) => {
    setLoading(true);
    try {
      await verifyUserEmail(id);
      fetchUserData(pagination.current, pagination.pageSize);
      messageApi.success('Email verified successfully');
    } catch (error) {
      console.error('Error verifying email:', error);
      messageApi.error('Failed to verify email');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id) => {
    setLoading(true);
    try {
      await toggleUserStatus(id);
      fetchUserData(pagination.current, pagination.pageSize);
      messageApi.success('User status updated successfully');
    } catch (error) {
      console.error('Error toggling user status:', error);
      messageApi.error('Failed to toggle user status');
    } finally {
      setLoading(false);
    }
  };

  // Table row selection
  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedKeys) => {
      setSelectedRowKeys(selectedKeys);
    },
  };

  // Table columns – Phone column uses phoneMap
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
      key: 'phone',
      width: 150,
      render: (_, record) => phoneMap[record.id] || 'N/A',
    },
    {
      title: 'Role',
      dataIndex: ['role', 'name'],
      key: 'role',
      width: 150,
      render: (role) => role || 'N/A',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'N/A'}
        </Tag>
      ),
    },
    {
      title: 'Email Verified',
      dataIndex: 'email_verified_at',
      key: 'email_verified_at',
      width: 150,
      render: (verified, record) => (
        <Space>
          <Tag color={verified ? 'green' : 'red'}>
            {verified ? 'Verified' : 'Unverified'}
          </Tag>
          {!verified && (
            <Popconfirm
              title="Are you sure you want to verify this email?"
              onConfirm={() => handleVerifyEmail(record.id)}
              okText="Yes"
              cancelText="No"
            >
              <Button type="link" icon={<CheckCircleOutlined />} title="Verify Email" />
            </Popconfirm>
          )}
        </Space>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center',
      width: 250,
      render: (_, record) => (
        <Space>
          <Button type="primary" size="small" onClick={() => showModal(record)}>
            Edit
          </Button>
          <Popconfirm
            title="Are you sure you want to delete this user?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button danger size="small">
              Delete
            </Button>
          </Popconfirm>
          <Popconfirm
            title={`Are you sure you want to ${record.status === 'active' ? 'deactivate' : 'activate'} this user?`}
            onConfirm={() => handleToggleStatus(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="link"
              icon={<PoweroffOutlined />}
              title={record.status === 'active' ? 'Deactivate' : 'Activate'}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      <h1 style={{ marginBottom: '16px', fontSize: '20px', fontWeight: 'bold' }}>
        User Management
      </h1>

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Users"
              value={userStats.totalUsers}
              prefix={<UserOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Freelancers"
              value={userStats.totalFreelancers}
              prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Clients"
              value={userStats.totalClients}
              prefix={<UsergroupAddOutlined style={{ color: '#fa8c16' }} />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Active Users"
              value={userStats.activeUsers}
              suffix={`/ ${userStats.totalUsers}`}
              prefix={
                <CheckCircleOutlined
                  style={{ color: userStats.activeUsers > 0 ? '#52c41a' : '#d9d9d9' }}
                />
              }
              valueStyle={{ color: userStats.activeUsers > 0 ? '#52c41a' : '#d9d9d9' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Additional Stats Row */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title="Verified Users"
              value={userStats.verifiedUsers}
              suffix={`/ ${userStats.totalUsers}`}
              prefix={
                <CheckCircleOutlined
                  style={{ color: userStats.verifiedUsers > 0 ? '#52c41a' : '#d9d9d9' }}
                />
              }
              valueStyle={{ color: userStats.verifiedUsers > 0 ? '#52c41a' : '#d9d9d9' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title="Verification Rate"
              value={
                userStats.totalUsers > 0
                  ? ((userStats.verifiedUsers / userStats.totalUsers) * 100).toFixed(1)
                  : 0
              }
              suffix="%"
              valueStyle={{
                color: userStats.verifiedUsers / userStats.totalUsers > 0.5 ? '#52c41a' : '#fa8c16',
              }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <Statistic
              title="Active Rate"
              value={
                userStats.totalUsers > 0
                  ? ((userStats.activeUsers / userStats.totalUsers) * 100).toFixed(1)
                  : 0
              }
              suffix="%"
              valueStyle={{
                color: userStats.activeUsers / userStats.totalUsers > 0.5 ? '#52c41a' : '#fa8c16',
              }}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters and Search */}
      <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
        <Col xs={24} sm={12} md={6}>
          <Input
            placeholder="Search by name, email or phone"
            prefix={<SearchOutlined />}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Select
            mode="multiple"
            allowClear
            placeholder="Filter by role"
            onChange={setFilteredRoles}
            style={{ width: '100%' }}
            disabled={!roles.length}
          >
            {roles.map((role) => (
              <Option key={role.id} value={role.id}>
                {role.name}
              </Option>
            ))}
          </Select>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Select
            mode="multiple"
            allowClear
            placeholder="Filter by status"
            onChange={setFilteredStatuses}
            style={{ width: '100%' }}
          >
            <Option value="active">Active</Option>
            <Option value="deactive">Deactive</Option>
          </Select>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Select
            allowClear
            placeholder="Filter by email verified"
            onChange={(value) => setFilteredVerified(value)}
            style={{ width: '100%' }}
          >
            <Option value="verified">Verified</Option>
            <Option value="unverified">Unverified</Option>
          </Select>
        </Col>
      </Row>

      {/* Action Buttons */}
      <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
        <Col xs={24}>
          <Space>
            <Button type="primary" onClick={() => showModal()} disabled={!roles.length}>
              Add User
            </Button>
            {selectedRowKeys.length > 0 && (
              <Space>
                <Popconfirm
                  title={`Are you sure you want to delete ${selectedRowKeys.length} user(s)?`}
                  onConfirm={handleBulkDelete}
                  okText="Yes"
                  cancelText="No"
                >
                  <Button danger icon={<DeleteOutlined />}>
                    Delete Selected ({selectedRowKeys.length})
                  </Button>
                </Popconfirm>
                <Popconfirm
                  title={`Are you sure you want to activate ${selectedRowKeys.length} user(s)?`}
                  onConfirm={() => handleBulkToggleStatus('active')}
                  okText="Yes"
                  cancelText="No"
                >
                  <Button icon={<PoweroffOutlined />}>
                    Activate Selected ({selectedRowKeys.length})
                  </Button>
                </Popconfirm>
                <Popconfirm
                  title={`Are you sure you want to deactivate ${selectedRowKeys.length} user(s)?`}
                  onConfirm={() => handleBulkToggleStatus('deactive')}
                  okText="Yes"
                  cancelText="No"
                >
                  <Button icon={<PoweroffOutlined />}>
                    Deactivate Selected ({selectedRowKeys.length})
                  </Button>
                </Popconfirm>
                <Popconfirm
                  title={`Are you sure you want to verify emails for ${selectedRowKeys.length} user(s)?`}
                  onConfirm={handleBulkVerifyEmail}
                  okText="Yes"
                  cancelText="No"
                >
                  <Button icon={<CheckCircleOutlined />}>
                    Verify Emails ({selectedRowKeys.length})
                  </Button>
                </Popconfirm>
              </Space>
            )}
          </Space>
        </Col>
      </Row>

      {/* Users Table */}
      <Card>
        <Spin spinning={loading} size="large">
          <Table
            rowSelection={rowSelection}
            columns={columns}
            dataSource={filteredUsers}
            rowKey="id"
            scroll={{ x: 'max-content' }}
            pagination={pagination}
            onChange={handleTableChange}
          />
        </Spin>
      </Card>

      {/* Add/Edit User Modal */}
      <Modal
        title={isEditMode ? 'Edit User' : 'Add User'}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={window.innerWidth < 768 ? '90%' : 520}
      >
        <Form form={form} onFinish={handleSubmit} layout="vertical">
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please enter the name' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, message: 'Please enter the email', type: 'email' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="Phone Number" rules={[{ required: false }]}>
            <Input />
          </Form.Item>
          {!isEditMode && (
            <>
              <Form.Item
                name="password"
                label="Password"
                rules={[{ required: true, message: 'Please enter the password' }]}
              >
                <Input.Password />
              </Form.Item>
              <Form.Item
                name="password_confirmation"
                label="Confirm Password"
                rules={[
                  { required: true, message: 'Please confirm the password' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('Passwords do not match'));
                    },
                  }),
                ]}
              >
                <Input.Password />
              </Form.Item>
            </>
          )}
          <Form.Item
            name="role_id"
            label="Role"
            rules={[{ required: true, message: 'Please select a role' }]}
          >
            <Select placeholder="Select a role" disabled={!roles.length}>
              {roles.length > 0 ? (
                roles.map((role) => (
                  <Option key={role.id} value={role.id}>
                    {role.name}
                  </Option>
                ))
              ) : (
                <Option disabled>No roles available</Option>
              )}
            </Select>
          </Form.Item>
          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: 'Please select a status' }]}
          >
            <Select placeholder="Select a status">
              <Option value="active">Active</Option>
              <Option value="deactive">Deactive</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              {isEditMode ? 'Update' : 'Create'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default UserManagement;