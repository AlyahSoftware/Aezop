import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Table,
  Typography,
  Space,
  Tag,
  Spin,
  Alert,
  Button,
  Modal,
  Select,
  Dropdown,
} from 'antd';
import {
  FileTextOutlined,
  DollarOutlined,
  PhoneOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  DeleteOutlined,
  EyeOutlined,
  DownOutlined,
} from '@ant-design/icons';
import { fetchCsrfToken } from '../../../../services/api';
import axios from 'axios';
import moment from 'moment';

const { Title } = Typography;
const { Option } = Select;

const TransactionList = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alertInfo, setAlertInfo] = useState({ visible: false, message: '', type: 'success' });
  const [statusFilter, setStatusFilter] = useState('all');

  const showAlert = (message, type = 'success', duration = 4000) => {
    setAlertInfo({ visible: true, message, type });
    setTimeout(() => setAlertInfo({ visible: false, message: '', type: 'success' }), duration);
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      await fetchCsrfToken();
      const response = await axios.get('/api/admin/transactions', {
        headers: {
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        withCredentials: true,
      });
      setTransactions(response.data.data);
      applyStatusFilter(response.data.data, statusFilter);
    } catch (error) {
      console.error('Failed to fetch transactions:', error.response?.data || error.message);
      const message = error.response?.status === 403
        ? 'You do not have permission to view transactions. Please log in as an admin.'
        : error.response?.data?.message || 'Failed to load transactions.';
      showAlert(message, 'error');
      setTransactions([]);
      setFilteredTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteTransaction = async (id) => {
    setLoading(true);
    try {
      await fetchCsrfToken();
      const response = await axios.delete(`/api/admin/transactions/${id}`, {
        headers: {
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        withCredentials: true,
      });
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      applyStatusFilter(transactions.filter((t) => t.id !== id), statusFilter);
      showAlert(response.data.message || 'Transaction deleted successfully', 'success');
    } catch (error) {
      console.error('Failed to delete transaction:', error.response?.data || error.message);
      const message = error.response?.status === 403
        ? 'You do not have permission to delete this transaction. Please log in as an admin.'
        : error.response?.data?.message || 'Failed to delete transaction.';
      showAlert(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateTransactionStatus = async (id, status) => {
    setLoading(true);
    try {
      await fetchCsrfToken();
      const response = await axios.put(`/api/admin/transactions/${id}/status`, { status }, {
        headers: {
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        withCredentials: true,
      });
      setTransactions((prev) =>
        prev.map((t) => (t.id === id ? { ...t, transaction_status: status } : t))
      );
      applyStatusFilter(
        transactions.map((t) => (t.id === id ? { ...t, transaction_status: status } : t)),
        statusFilter
      );
      showAlert(response.data.message || 'Transaction status updated successfully', 'success');
    } catch (error) {
      console.error('Failed to update transaction status:', error.response?.data || error.message);
      const message = error.response?.status === 403
        ? 'You do not have permission to update this transaction. Please log in as an admin.'
        : error.response?.data?.message || 'Failed to update transaction status.';
      showAlert(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (id) => {
    Modal.confirm({
      title: 'Delete Transaction',
      content: `Are you sure you want to delete transaction #${id}? This action cannot be undone.`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => deleteTransaction(id),
    });
  };

  const applyStatusFilter = (data, status) => {
    if (status === 'all') {
      setFilteredTransactions(data);
    } else {
      setFilteredTransactions(data.filter((t) => t.transaction_status === status));
    }
  };

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    applyStatusFilter(transactions, value);
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const getStatusTag = (status) => {
    const statusMap = {
      pending: { color: 'gold', icon: <SyncOutlined spin />, text: 'Pending' },
      confirmed: { color: 'success', icon: <CheckCircleOutlined />, text: 'Confirmed' },
      failed: { color: 'red', icon: <CloseCircleOutlined />, text: 'Failed' },
      refunded: { color: 'orange', icon: <ExclamationCircleOutlined />, text: 'Refunded' },
    };

    const { color, icon, text } = statusMap[status] || {
      color: 'default',
      icon: <SyncOutlined />,
      text: status?.charAt(0).toUpperCase() + status?.slice(1),
    };

    return <Tag color={color} icon={icon}>{text}</Tag>;
  };

  const statusMenuItems = [
    { key: 'pending', label: 'Pending', icon: <SyncOutlined /> },
    { key: 'confirmed', label: 'Confirmed', icon: <CheckCircleOutlined /> },
    { key: 'failed', label: 'Failed', icon: <CloseCircleOutlined /> },
    { key: 'refunded', label: 'Refunded', icon: <ExclamationCircleOutlined /> },
  ];

  const columns = [
    {
      title: 'Transaction ID',
      dataIndex: 'id',
      key: 'id',
      render: (id) => <Link to={`/admin/transactions/${id}`}>{id}</Link>,
    },
    {
      title: 'Order ID',
      dataIndex: 'order_id',
      key: 'order_id',
    },
    {
      title: 'Gig Title',
      dataIndex: ['order', 'gig_title'],
      key: 'gig_title',
      render: (text) => text || 'N/A',
    },
    {
      title: 'User Name',
      dataIndex: ['order', 'user_name'],
      key: 'user_name',
      render: (text) => text || 'Unknown',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => (
        <Space>
          <DollarOutlined />
          ETB {amount}
        </Space>
      ),
    },
    {
      title: 'Phone Number',
      dataIndex: 'phone_number',
      key: 'phone_number',
      render: (phone) => (
        <Space>
          <PhoneOutlined />
          {phone || 'N/A'}
        </Space>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'transaction_status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
    {
      title: 'Transaction Date',
      dataIndex: 'transaction_date',
      key: 'transaction_date',
      render: (date) => moment(date).format('MMM Do YYYY, h:mm A'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Link to={`/admin/transactions/${record.id}`}>
            <Button icon={<EyeOutlined />} size="small">
              View
            </Button>
          </Link>
          <Dropdown
            menu={{
              items: statusMenuItems,
              onClick: ({ key }) => updateTransactionStatus(record.id, key),
              selectedKeys: [record.transaction_status],
            }}
            trigger={['click']}
            disabled={loading}
          >
            <Button icon={<DownOutlined />} size="small">
              Change Status
            </Button>
          </Dropdown>
          <Button
            icon={<DeleteOutlined />}
            size="small"
            danger
            onClick={() => confirmDelete(record.id)}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '16px', maxWidth: '1200px', margin: '0 auto' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Space style={{ justifyContent: 'space-between', width: '100%' }}>
          <Title level={2}>
            <FileTextOutlined /> Transaction List
          </Title>
          <Space>
            <Select
              defaultValue="all"
              style={{ width: 150 }}
              onChange={handleStatusFilterChange}
            >
              <Option value="all">All Statuses</Option>
              <Option value="pending">Pending</Option>
              <Option value="confirmed">Confirmed</Option>
              <Option value="failed">Failed</Option>
              <Option value="refunded">Refunded</Option>
            </Select>
            <Button
              type="primary"
              icon={<SyncOutlined />}
              onClick={fetchTransactions}
              loading={loading}
            >
              Refresh
            </Button>
          </Space>
        </Space>
        {alertInfo.visible && (
          <Alert
            message={alertInfo.message}
            type={alertInfo.type}
            showIcon
            closable
            onClose={() => setAlertInfo({ visible: false, message: '', type: 'success' })}
            style={{ marginBottom: '16px' }}
          />
        )}
        <Table
          columns={columns}
          dataSource={filteredTransactions}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Space>
    </div>
  );
};

export default TransactionList;