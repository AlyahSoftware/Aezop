/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Card, Table, Typography, Tag, Spin, Empty, Button, Modal, Select, message } from 'antd';
import { fetchWithdrawals, fetchEscrowWallets, fetchUser, updateWithdrawalStatus } from '../../../services/api';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const { Title } = Typography;
const { Option } = Select;

const AdminDashboard = () => {
  const [withdrawals, setWithdrawals] = useState([]);
  const [escrowWallets, setEscrowWallets] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();

  const withdrawalColumns = [
    {
      title: 'Freelancer',
      dataIndex: 'freelancer_name',
      key: 'freelancer_name',
    },
    {
      title: 'Available Balance',
      dataIndex: 'available_balance',
      key: 'available_balance',
      render: (balance) => `$${parseFloat(balance || 0).toFixed(2)}`,
    },
    {
      title: 'Withdrawal Amount',
      dataIndex: 'withdrawal_amount',
      key: 'withdrawal_amount',
      render: (amount) => `$${parseFloat(amount || 0).toFixed(2)}`,
    },
    {
      title: 'Payment Method',
      dataIndex: 'payment_method',
      key: 'payment_method',
      render: (method) => method || 'N/A',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag
          color={
            status === 'pending' ? 'blue' :
            status === 'approved' ? 'cyan' :
            status === 'success' ? 'green' :
            status === 'rejected' ? 'orange' :
            status === 'failed' ? 'red' : 'default'
          }
        >
          {status ? status.toUpperCase() : 'UNKNOWN'}
        </Tag>
      ),
    },
    {
      title: 'Requested At',
      dataIndex: 'requested_at',
      key: 'requested_at',
      render: (date) => date ? new Date(date).toLocaleDateString() : 'N/A',
    },
    {
      title: 'Details',
      key: 'details',
      render: (_, record) => (
        <Button type="link" onClick={() => handleViewDetails(record)}>
          View Details
        </Button>
      ),
    },
    ...(user?.role?.name === 'aezop-admin'
      ? [
          {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
              <Button
                type="primary"
                disabled={record.status === 'success' || record.status === 'failed'}
                onClick={() => handleUpdateStatus(record)}
              >
                Update Status
              </Button>
            ),
          },
        ]
      : []),
  ];

  const escrowColumns = [
    {
      title: 'Job Title',
      dataIndex: 'job_title',
      key: 'job_title',
      render: (title) => title || 'N/A',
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
      render: (amount) => `$${parseFloat(amount || 0).toFixed(2)}`,
    },
    {
      title: 'Available Balance',
      dataIndex: 'available_balance',
      key: 'available_balance',
      render: (balance) => `$${parseFloat(balance || 0).toFixed(2)}`,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag
          color={
            status === 'held' ? 'blue' :
            status === 'released' ? 'green' :
            status === 'disputed' ? 'red' : 'default'
          }
        >
          {status ? status.toUpperCase() : 'UNKNOWN'}
        </Tag>
      ),
    },
    {
      title: 'Wallet Status',
      dataIndex: 'wallet_status',
      key: 'wallet_status',
      render: (wallet_status) => (
        <Tag
          color={wallet_status === 'active' ? 'green' : 'red'}
        >
          {wallet_status ? wallet_status.toUpperCase() : 'UNKNOWN'}
        </Tag>
      ),
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => date ? new Date(date).toLocaleDateString() : 'N/A',
    },
    ...(user?.role?.name === 'aezop-admin'
      ? [
          {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
              <span>
                <Button type="link" onClick={() => handleEditEscrow(record.id)}>
                  Edit
                </Button>
                <Button type="link" danger onClick={() => handleDeleteEscrow(record.id)}>
                  Delete
                </Button>
                {record.wallet_status === 'active' && (
                  <Button type="link" style={{ color: '#faad14' }} onClick={() => handleDeactivateEscrow(record.id)}>
                    Deactivate
                  </Button>
                )}
              </span>
            ),
          },
        ]
      : []),
  ];

  const handleViewDetails = (record) => {
    setSelectedWithdrawal(record);
    setIsModalVisible(true);
  };

  const handleUpdateStatus = (record) => {
    setSelectedWithdrawal(record);
    setNewStatus(record.status || 'pending');
    setIsModalVisible(true);
  };

  const handleEditEscrow = (id) => {
    messageApi.info(`Edit escrow wallet ${id} (implement form/modal)`);
    // TODO: Implement escrow wallet edit modal
  };

  const deleteEscrowWallet = async (id) => {
    try {
      const token = localStorage.getItem('token'); // Adjust based on your auth setup
      await axios.delete(`/api/escrow-wallets/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      messageApi.success('Escrow wallet deleted successfully');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to delete escrow wallet';
      messageApi.error(errorMessage);
      throw error;
    }
  };

  const deactivateEscrowWallet = async (id) => {
    try {
      const token = localStorage.getItem('token'); // Adjust based on your auth setup
      await axios.post(`/api/escrow-wallets/${id}/deactivate`, {}, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      messageApi.success('Escrow wallet deactivated successfully');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to deactivate escrow wallet';
      messageApi.error(errorMessage);
      throw error;
    }
  };

  const handleDeleteEscrow = async (id) => {
    try {
      await deleteEscrowWallet(id);
      await loadData();
    } catch (error) {
      // Error handled in deleteEscrowWallet
    }
  };

  const handleDeactivateEscrow = async (id) => {
    try {
      await deactivateEscrowWallet(id);
      await loadData();
    } catch (error) {
      // Error handled in deactivateEscrowWallet
    }
  };

  const handleModalOk = async () => {
    if (!newStatus || !selectedWithdrawal) return;
    try {
      await updateWithdrawalStatus(selectedWithdrawal.id, newStatus);
      messageApi.success('Withdrawal status updated successfully');
      setIsModalVisible(false);
      setSelectedWithdrawal(null);
      setNewStatus('');
      await loadData();
    } catch (error) {
      // Error handled in updateWithdrawalStatus
    }
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    setSelectedWithdrawal(null);
    setNewStatus('');
  };

  const loadData = async () => {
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
  };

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
  }, [navigate, messageApi]);

  return (
    <Card>
      {contextHolder}
      <Title level={2}>Admin Dashboard</Title>
      {error && (
        <div style={{ marginBottom: 16, color: 'red' }}>
          {error}
          <Button type="link" onClick={() => navigate('/')}>
            Go to Login
          </Button>
        </div>
      )}
      {loading ? (
        <Spin size="large" style={{ display: 'block', textAlign: 'center' }} />
      ) : (
        <>
          <Title level={4}>Withdrawals</Title>
          {withdrawals.length > 0 ? (
            <Table
              columns={withdrawalColumns}
              dataSource={withdrawals}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              style={{ marginTop: 16 }}
            />
          ) : (
            <Empty description="No withdrawals found" />
          )}
          <Title level={4} style={{ marginTop: 32 }}>Escrow Wallets</Title>
          {escrowWallets.length > 0 ? (
            <Table
              columns={escrowColumns}
              dataSource={escrowWallets}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              style={{ marginTop: 16 }}
            />
          ) : (
            <Empty description="No escrow wallets found" />
          )}
        </>
      )}
      <Modal
        title="Withdrawal Details"
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText="Update"
        cancelText="Close"
        okButtonProps={{ disabled: !user?.role?.name === 'aezop-admin' || !newStatus || selectedWithdrawal?.status === 'success' || selectedWithdrawal?.status === 'failed' }}
      >
        {selectedWithdrawal && (
          <div>
            <p><strong>Freelancer:</strong> {selectedWithdrawal.freelancer_name || 'N/A'}</p>
            <p><strong>Withdrawal Amount:</strong> ${parseFloat(selectedWithdrawal.withdrawal_amount || 0).toFixed(2)}</p>
            <p><strong>Available Balance:</strong> ${parseFloat(selectedWithdrawal.available_balance || 0).toFixed(2)}</p>
            <p><strong>Payment Method:</strong> {selectedWithdrawal.payment_method || 'N/A'}</p>
            {selectedWithdrawal.telebirr_number && (
              <p><strong>Telebirr Number:</strong> {selectedWithdrawal.telebirr_number}</p>
            )}
            {selectedWithdrawal.bank_name && (
              <p><strong>Bank Name:</strong> {selectedWithdrawal.bank_name}</p>
            )}
            {selectedWithdrawal.account_number && (
              <p><strong>Account Number:</strong> {selectedWithdrawal.account_number}</p>
            )}
            {selectedWithdrawal.account_name && (
              <p><strong>Account Name:</strong> {selectedWithdrawal.account_name}</p>
            )}
            <p><strong>Status:</strong> {selectedWithdrawal.status ? selectedWithdrawal.status.toUpperCase() : 'UNKNOWN'}</p>
            <p><strong>Requested At:</strong> {selectedWithdrawal.requested_at ? new Date(selectedWithdrawal.requested_at).toLocaleDateString() : 'N/A'}</p>
            <p><strong>Withdrawal Counts:</strong> Success: {JSON.parse(selectedWithdrawal.withdrawal_counts || '{"success": 0, "failed": 0}')?.success || 0}, Failed: {JSON.parse(selectedWithdrawal.withdrawal_counts || '{"success": 0, "failed": 0}')?.failed || 0}</p>
            {user?.role?.name === 'aezop-admin' && (
              <div style={{ marginTop: 16 }}>
                <label>Update Status: </label>
                <Select
                  style={{ width: 200 }}
                  value={newStatus}
                  onChange={setNewStatus}
                  placeholder="Select status"
                >
                  <Option value="approved">Approved</Option>
                  <Option value="rejected">Rejected</Option>
                  <Option value="success">Success</Option>
                  <Option value="failed">Failed</Option>
                </Select>
              </div>
            )}
          </div>
        )}
      </Modal>
    </Card>
  );
};

export default AdminDashboard;