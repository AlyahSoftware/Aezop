import React, { useState, useEffect } from 'react';
import { Table, Tag, Button, Popconfirm, message, Typography, Space } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, UndoOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Text } = Typography;

const AdminTransactionManagement = ({ jobId = null, isMobile = false }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  // Fetch transactions
  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      try {
        const url = jobId ? `/api/transactions?job_id=${jobId}` : '/api/transactions';
        const response = await axios.get(url, {
          headers: { 'Accept': 'application/json' }
        });
        console.log('AdminTransactionManagement fetched transactions:', response.data);
        setTransactions(response.data.data || []);
      } catch (error) {
        console.error('Error fetching transactions:', error);
        messageApi.error(error.response?.data?.message || 'Failed to load transactions');
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [jobId, messageApi]);

  // Handle verify/reject/unverify/unreject transaction
  const handleUpdateStatus = async (transactionId, status) => {
    try {
      await axios.patch(`/api/transactions/${transactionId}`, { fund_status: status });
      messageApi.success(`Transaction ${status === 'pending' ? 'reverted to pending' : status} successfully. Client notified.`);
      // Refresh transactions
      const url = jobId ? `/api/transactions?job_id=${jobId}` : '/api/transactions';
      const response = await axios.get(url, {
        headers: { 'Accept': 'application/json' }
      });
      setTransactions(response.data.data || []);
    } catch (error) {
      console.error(`Error updating transaction ${transactionId}:`, error);
      messageApi.error(error.response?.data?.message || `Failed to ${status === 'pending' ? 'revert' : status} transaction`);
    }
  };

  const columns = [
    {
      title: 'Job ID',
      dataIndex: 'job_id',
      key: 'job_id',
      render: (text) => text || <Text type="secondary">N/A</Text>,
    },
    {
      title: 'Invoice Number',
      dataIndex: 'invoice_number',
      key: 'invoice_number',
      render: (text) => text || <Text type="secondary">N/A</Text>,
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      render: (amount) => amount ? <Text strong>${Number(amount).toFixed(2)}</Text> : <Text type="secondary">N/A</Text>,
    },
    {
      title: 'Payment Method',
      dataIndex: 'payment_method',
      key: 'payment_method',
      render: (method) => method || <Text type="secondary">N/A</Text>,
    },
    {
      title: 'Status',
      dataIndex: 'fund_status',
      key: 'fund_status',
      align: 'center',
      render: (status) => (
        <Tag color={status === 'verified' ? 'green' : status === 'rejected' ? 'red' : 'orange'}>
          {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Pending'}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, record) => (
        <Space size="small">
          {record.fund_status === 'verified' ? (
            <Popconfirm
              title="Unverify this transaction?"
              description="This will revert the status to Pending and notify the client."
              onConfirm={() => handleUpdateStatus(record.id, 'pending')}
              okText="Yes"
              cancelText="No"
            >
              <Button
                icon={<UndoOutlined />}
                size="small"
                type="default"
                aria-label="Unverify transaction"
              >
                {isMobile ? '' : 'Unverify'}
              </Button>
            </Popconfirm>
          ) : (
            <Popconfirm
              title="Verify this transaction?"
              description="This will notify the client."
              onConfirm={() => handleUpdateStatus(record.id, 'verified')}
              okText="Yes"
              cancelText="No"
            >
              <Button
                icon={<CheckCircleOutlined />}
                size="small"
                type="primary"
                aria-label="Verify transaction"
              >
                {isMobile ? '' : 'Verify'}
              </Button>
            </Popconfirm>
          )}
          {record.fund_status === 'rejected' ? (
            <Popconfirm
              title="Unreject this transaction?"
              description="This will revert the status to Pending and notify the client."
              onConfirm={() => handleUpdateStatus(record.id, 'pending')}
              okText="Yes"
              cancelText="No"
            >
              <Button
                icon={<UndoOutlined />}
                size="small"
                type="default"
                aria-label="Unreject transaction"
              >
                {isMobile ? '' : 'Unreject'}
              </Button>
            </Popconfirm>
          ) : (
            <Popconfirm
              title="Reject this transaction?"
              description="This will notify the client."
              onConfirm={() => handleUpdateStatus(record.id, 'rejected')}
              okText="Yes"
              cancelText="No"
            >
              <Button
                icon={<CloseCircleOutlined />}
                size="small"
                danger
                aria-label="Reject transaction"
              >
                {isMobile ? '' : 'Reject'}
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      {transactions.length === 0 && !loading ? (
        <Text type="secondary">No transactions found{jobId ? ' for this job' : ''}.</Text>
      ) : (
        <Table
          columns={columns}
          dataSource={transactions}
          loading={loading}
          rowKey="id"
          pagination={false}
          scroll={isMobile ? { x: '100%' } : undefined}
          size={isMobile ? 'small' : 'middle'}
        />
      )}
    </>
  );
};

export default AdminTransactionManagement;