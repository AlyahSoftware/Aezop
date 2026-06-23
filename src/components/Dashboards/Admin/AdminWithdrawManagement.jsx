/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Table,
  Typography,
  Tag,
  Spin,
  Empty,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Row,
  Col,
  Statistic,
  Layout,
  Tooltip,
  Alert,
  Space,
  Avatar
} from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  CheckCircleOutlined,
  LoadingOutlined,
  EyeOutlined,
  DollarCircleOutlined,
  UserOutlined,
  WalletOutlined,
  StopOutlined,
  SearchOutlined,
  FilePdfOutlined,
  PlusOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { fetchWithdrawals, updateWithdrawal, deleteWithdrawal, updateWithdrawalStatus, fetchEscrowWallets, fetchUser } from '../../../services/api';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Header } = Layout;

const AdminDashboard = () => {
  const [withdrawals, setWithdrawals] = useState([]);
  const [escrowWallets, setEscrowWallets] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [currentWithdrawal, setCurrentWithdrawal] = useState(null);
  const [form] = Form.useForm();
  const [statusForm] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  const loadData = useCallback(async () => {
    try {
      const [withdrawalResponse, escrowResponse] = await Promise.all([
        fetchWithdrawals(),
        fetchEscrowWallets(),
      ]);
      setWithdrawals(withdrawalResponse.data || []);
      setEscrowWallets(escrowResponse.data || []);
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        setError(error.response?.data?.message || 'Unauthorized: Access denied');
        navigate('/');
      } else {
        setError(error.response?.data?.message || 'Failed to fetch data');
      }
    }
  }, [navigate]);

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchUser();
        const userData = data && data.user ? data.user : data;
        if (userData && userData.name && userData.email && userData.role?.name === 'aezop-admin') {
          setUser(userData);
          await loadData();
        } else {
          setError('Unauthorized: Only admins can access this dashboard');
          navigate('/');
        }
      } catch (error) {
        setUser(null);
        if (error.response?.status === 401 || error.response?.status === 403) {
          setError(error.response?.data?.message || 'Unauthorized: Access denied');
          navigate('/');
        } else {
          setError(error.response?.data?.message || 'Failed to verify authentication');
          navigate('/');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate, loadData]);

  const handleEditWithdrawal = (record) => {
    setCurrentWithdrawal(record);
    form.setFieldsValue({
      withdrawal_amount: record.withdrawal_amount,
      payment_method: record.payment_method,
      telebirr_number: record.telebirr_number,
      bank_name: record.bank_name,
      account_number: record.account_number,
      account_name: record.account_name,
      stripe_account: record.stripe_account,
      withdrawal_counts: record.withdrawal_counts,
    });
    setEditModalOpen(true);
  };

  const handleDeleteWithdrawal = (id) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this withdrawal?',
      content: 'This action cannot be undone.',
      okText: 'Yes, delete it',
      okType: 'danger',
      cancelText: 'No, keep it',
      onOk: async () => {
        try {
          await deleteWithdrawal(id);
          messageApi.success('Withdrawal deleted successfully');
          setWithdrawals(withdrawals.filter((w) => w.id !== id));
        } catch (error) {
          messageApi.error(error.response?.data?.message || 'Failed to delete withdrawal');
        }
      },
    });
  };

  const handleStatusChange = (record) => {
    setCurrentWithdrawal(record);
    statusForm.setFieldsValue({ status: record.status });
    setStatusModalOpen(true);
  };

  const handleEditSubmit = async (values) => {
    try {
      const response = await updateWithdrawal(currentWithdrawal.id, values);
      messageApi.success('Withdrawal updated successfully');
      setWithdrawals(withdrawals.map((w) => (w.id === currentWithdrawal.id ? response.withdrawal : w)));
      setEditModalOpen(false);
      form.resetFields();
    } catch (error) {
      messageApi.error(error.response?.data?.message || 'Failed to update withdrawal');
    }
  };

  const handleStatusSubmit = async (values) => {
    try {
      const response = await updateWithdrawalStatus(currentWithdrawal.id, values);
      messageApi.success('Withdrawal status updated successfully');
      setWithdrawals(withdrawals.map((w) => (w.id === currentWithdrawal.id ? response.withdrawal : w)));
      setStatusModalOpen(false);
      statusForm.resetFields();
    } catch (error) {
      messageApi.error(error.response?.data?.message || 'Failed to update withdrawal status');
    }
  };

  const handleViewWithdrawalDetails = (record) => {
    setCurrentWithdrawal(record);
    setDetailsModalOpen(true);
  };

  const handleEditEscrow = (id) => {
    messageApi.info(`Edit escrow wallet ${id} (implement form/modal)`);
  };

  const deleteEscrowWallet = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/escrow-wallets/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      messageApi.success('Escrow wallet deleted successfully');
      await loadData();
    } catch (error) {
      messageApi.error(error.response?.data?.message || 'Failed to delete escrow wallet');
      throw error;
    }
  };

  const deactivateEscrowWallet = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/escrow-wallets/${id}/deactivate`, {}, { headers: { Authorization: `Bearer ${token}` } });
      messageApi.success('Escrow wallet deactivated successfully');
      await loadData();
    } catch (error) {
      messageApi.error(error.response?.data?.message || 'Failed to deactivate escrow wallet');
      throw error;
    }
  };

  const handleDeleteEscrow = (id) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this escrow wallet?',
      content: 'This will permanently remove the wallet. This action cannot be undone.',
      okText: 'Yes, delete it',
      okType: 'danger',
      cancelText: 'No, keep it',
      onOk: () => deleteEscrowWallet(id).catch(() => {}),
    });
  };

  const handleDeactivateEscrow = (id) => {
    Modal.confirm({
      title: 'Are you sure you want to deactivate this escrow wallet?',
      content: 'Deactivating will prevent further transactions.',
      okText: 'Yes, deactivate',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => deactivateEscrowWallet(id).catch(() => {}),
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
      case 'released':
      case 'active':
        return 'success';
      case 'pending':
      case 'held':
        return 'processing';
      case 'approved':
        return 'cyan';
      case 'rejected':
        return 'warning';
      case 'failed':
      case 'disputed':
        return 'error';
      default:
        return 'default';
    }
  };

  const withdrawalColumns = [
    {
      title: 'Freelancer',
      key: 'freelancer',
      render: (_, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          <div>
            <Text strong>{record.freelancer_name}</Text>
            <br />
            <Text type="secondary">{record.freelancer_email}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'withdrawal_amount',
      key: 'withdrawal_amount',
      render: (amount) => `$${parseFloat(amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      sorter: (a, b) => a.withdrawal_amount - b.withdrawal_amount,
      align: 'right',
    },
    {
      title: 'Method',
      dataIndex: 'payment_method',
      key: 'payment_method',
      filters: [
        { text: 'Telebirr', value: 'telebirr' },
        { text: 'Bank', value: 'bank' },
        { text: 'Stripe', value: 'stripe' },
        { text: 'Aezop Wallet', value: 'aezop_wallet' },
      ],
      onFilter: (value, record) => record.payment_method === value,
      render: (method) => <Tag color="blue">{method.replace('_', ' ').toUpperCase()}</Tag>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <Tag color={getStatusColor(status)}>{status ? status.toUpperCase() : 'N/A'}</Tag>,
      filters: [
        { text: 'Pending', value: 'pending' },
        { text: 'Approved', value: 'approved' },
        { text: 'Success', value: 'success' },
        { text: 'Rejected', value: 'rejected' },
        { text: 'Failed', value: 'failed' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Requested',
      dataIndex: 'requested_at',
      key: 'requested_at',
      render: (date) => (date ? new Date(date).toLocaleString() : 'N/A'),
      sorter: (a, b) => new Date(a.requested_at) - new Date(b.requested_at),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View Details">
            <Button size="small" icon={<EyeOutlined />} onClick={() => handleViewWithdrawalDetails(record)} />
          </Tooltip>
          <Tooltip title="Edit">
            <Button size="small" icon={<EditOutlined />} onClick={() => handleEditWithdrawal(record)} />
          </Tooltip>
          <Tooltip title="Change Status">
            <Button size="small" icon={<CheckCircleOutlined />} onClick={() => handleStatusChange(record)} />
          </Tooltip>
          <Tooltip title="Delete">
            <Button size="small" icon={<DeleteOutlined />} danger onClick={() => handleDeleteWithdrawal(record.id)} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const escrowColumns = [
    {
      title: 'Job Title',
      dataIndex: 'job_title',
      key: 'job_title',
      render: (title) => <Text strong>{title || 'N/A'}</Text>,
    },
    {
      title: 'Client',
      dataIndex: 'client_name',
      key: 'client_name',
      render: (name) => name || 'N/A',
    },
    {
      title: 'Freelancer',
      dataIndex: 'freelancer_name',
      key: 'freelancer_name',
      render: (name) => name || 'N/A',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      render: (amount) => `$${parseFloat(amount || 0).toFixed(2)}`,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <Tag color={getStatusColor(status)}>{status ? status.toUpperCase() : 'UNKNOWN'}</Tag>,
    },
    {
      title: 'Wallet Status',
      dataIndex: 'wallet_status',
      key: 'wallet_status',
      render: (wallet_status) => <Tag color={getStatusColor(wallet_status)}>{wallet_status ? wallet_status.toUpperCase() : 'UNKNOWN'}</Tag>,
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => (date ? new Date(date).toLocaleDateString() : 'N/A'),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Edit">
            <Button size="small" type="link" icon={<EditOutlined />} onClick={() => handleEditEscrow(record.id)} />
          </Tooltip>
          {record.wallet_status === 'active' && (
            <Tooltip title="Deactivate">
              <Button size="small" type="link" icon={<StopOutlined />} style={{ color: '#faad14' }} onClick={() => handleDeactivateEscrow(record.id)} />
            </Tooltip>
          )}
          <Tooltip title="Delete">
            <Button size="small" type="link" danger icon={<DeleteOutlined />} onClick={() => handleDeleteEscrow(record.id)} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const totalWithdrawals = withdrawals.reduce((sum, w) => sum + (w.status === 'success' ? parseFloat(w.withdrawal_amount) : 0), 0);
  const totalEscrow = escrowWallets.reduce((sum, w) => sum + parseFloat(w.amount), 0);
  const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending').length;

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Spin indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />} />
      </div>
    );
  }

  return (
    <>
      {contextHolder}
      <Header style={{ 
        background: '#fff', 
        padding: '16px', 
        borderBottom: '1px solid #f0f0f0', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        width: '100%'
      }}>
        <Title level={3} style={{ margin: 0 }}>Financial Management</Title>
        {user && <Text>Welcome, <Text strong>{user.name}</Text></Text>}
      </Header>
      <div style={{ padding: '16px', width: '100%' }}>
        {error && (
          <Alert
            message="Error"
            description={error}
            type="error"
            showIcon
            closable
            style={{ marginBottom: 16 }}
            action={
              <Button size="small" type="primary" onClick={() => navigate('/')}>
                Go to Login
              </Button>
            }
          />
        )}
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="Total Successful Withdrawals"
                value={totalWithdrawals}
                precision={2}
                prefix={<DollarCircleOutlined />}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="Total in Escrow"
                value={totalEscrow}
                precision={2}
                prefix={<WalletOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="Pending Withdrawal Requests"
                value={pendingWithdrawals}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#d48806' }}
              />
            </Card>
          </Col>
        </Row>
        
        <Card
          title={<Title level={4}>Withdrawals Management</Title>}
          extra={
            <Space direction={window.innerWidth < 768 ? 'vertical' : 'horizontal'} style={{ width: '100%' }}>
              <Input placeholder="Search..." prefix={<SearchOutlined />} style={{ width: window.innerWidth < 768 ? '100%' : 'auto' }} />
              <Button icon={<FilePdfOutlined />}>Export PDF</Button>
            </Space>
          }
        >
          <Table
            dataSource={withdrawals}
            columns={withdrawalColumns}
            rowKey="id"
            pagination={{ pageSize: 10, showSizeChanger: true, responsive: true }}
            scroll={{ x: true }}
            locale={{ emptyText: <Empty description="No withdrawal requests found." /> }}
            size="small"
          />
        </Card>

        <Card
          title={<Title level={4}>Escrow Wallets Management</Title>}
          extra={
            <Space direction={window.innerWidth < 768 ? 'vertical' : 'horizontal'} style={{ width: '100%' }}>
              <Input placeholder="Search..." prefix={<SearchOutlined />} style={{ width: window.innerWidth < 768 ? '100%' : 'auto' }} />
              <Button type="primary" icon={<PlusOutlined />}>New Escrow</Button>
            </Space>
          }
        >
          <Table
            dataSource={escrowWallets}
            columns={escrowColumns}
            rowKey="id"
            pagination={{ pageSize: 10, showSizeChanger: true, responsive: true }}
            scroll={{ x: true }}
            locale={{ emptyText: <Empty description="No escrow wallets found." /> }}
            size="small"
          />
        </Card>
      </div>

      <Modal
        title="Edit Withdrawal"
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        footer={null}
        destroyOnClose
        centered
        width={window.innerWidth < 768 ? '90%' : 600}
      >
        <Form form={form} layout="vertical" onFinish={handleEditSubmit} style={{ marginTop: 16 }}>
          <Form.Item name="withdrawal_amount" label="Withdrawal Amount (USD)" rules={[{ required: true }]}>
            <InputNumber min={0.01} style={{ width: '100%' }} precision={2} />
          </Form.Item>
          <Form.Item name="payment_method" label="Payment Method" rules={[{ required: true }]}>
            <Select>
              <Option value="telebirr">Telebirr</Option>
              <Option value="bank">Bank</Option>
              <Option value="stripe">Stripe</Option>
              <Option value="aezop_wallet">Aezop Wallet</Option>
            </Select>
          </Form.Item>
          <Form.Item name="telebirr_number" label="Telebirr Number"><Input /></Form.Item>
          <Form.Item name="bank_name" label="Bank Name"><Input /></Form.Item>
          <Form.Item name="account_number" label="Account Number"><Input /></Form.Item>
          <Form.Item name="account_name" label="Account Name"><Input /></Form.Item>
          <Form.Item name="stripe_account" label="Stripe Account Email" rules={[{ type: 'email' }]}><Input /></Form.Item>
          <Form.Item style={{ textAlign: 'right', marginTop: 16 }}>
            <Button onClick={() => setEditModalOpen(false)} style={{ marginRight: 8 }}>Cancel</Button>
            <Button type="primary" htmlType="submit">Save Changes</Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Change Withdrawal Status"
        open={statusModalOpen}
        onCancel={() => setStatusModalOpen(false)}
        footer={null}
        destroyOnClose
        centered
        width={window.innerWidth < 768 ? '90%' : 'auto'}
      >
        <Form form={statusForm} layout="vertical" onFinish={handleStatusSubmit} style={{ marginTop: 16 }}>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select>
              <Option value="pending">Pending</Option>
              <Option value="approved">Approved</Option>
              <Option value="success">Success</Option>
              <Option value="rejected">Rejected</Option>
              <Option value="failed">Failed</Option>
            </Select>
          </Form.Item>
          <Form.Item style={{ textAlign: 'right', marginTop: 16 }}>
            <Button onClick={() => setStatusModalOpen(false)} style={{ marginRight: 8 }}>Cancel</Button>
            <Button type="primary" htmlType="submit">Update Status</Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Withdrawal Details"
        open={detailsModalOpen}
        onCancel={() => setDetailsModalOpen(false)}
        footer={[<Button key="close" onClick={() => setDetailsModalOpen(false)}>Close</Button>]}
        centered
        width={window.innerWidth < 768 ? '90%' : 'auto'}
      >
        {currentWithdrawal && (
          <div style={{ marginTop: 16 }}>
            <Paragraph><strong>Freelancer:</strong> {currentWithdrawal.freelancer_name} ({currentWithdrawal.freelancer_email})</Paragraph>
            <Paragraph><strong>Withdrawal Amount:</strong> ${parseFloat(currentWithdrawal.withdrawal_amount || 0).toFixed(2)}</Paragraph>
            <Paragraph><strong>Payment Method:</strong> {currentWithdrawal.payment_method?.replace('_', ' ').toUpperCase() || 'N/A'}</Paragraph>
            {currentWithdrawal.telebirr_number && <Paragraph><strong>Telebirr Number:</strong> {currentWithdrawal.telebirr_number}</Paragraph>}
            {currentWithdrawal.bank_name && <Paragraph><strong>Bank Name:</strong> {currentWithdrawal.bank_name}</Paragraph>}
            {currentWithdrawal.account_number && <Paragraph><strong>Account Number:</strong> {currentWithdrawal.account_number}</Paragraph>}
            {currentWithdrawal.account_name && <Paragraph><strong>Account Name:</strong> {currentWithdrawal.account_name}</Paragraph>}
            {currentWithdrawal.stripe_account && <Paragraph><strong>Stripe Account:</strong> {currentWithdrawal.stripe_account}</Paragraph>}
            <Paragraph><strong>Status:</strong> <Tag color={getStatusColor(currentWithdrawal.status)}>{currentWithdrawal.status ? currentWithdrawal.status.toUpperCase() : 'N/A'}</Tag></Paragraph>
            <Paragraph><strong>Requested At:</strong> {currentWithdrawal.requested_at ? new Date(currentWithdrawal.requested_at).toLocaleString() : 'N/A'}</Paragraph>
            <Paragraph><strong>Withdrawal Counts:</strong> {currentWithdrawal.withdrawal_counts || 'N/A'}</Paragraph>
          </div>
        )}
      </Modal>
    </>
  );
};

export default AdminDashboard;