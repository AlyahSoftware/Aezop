/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, message, Typography, Table, Tag } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { raiseDispute, fetchDisputes } from '../../services/api';

const { Text } = Typography;
const { TextArea } = Input;

const DisputeForm = ({ visible, onCancel, jobId, messageApi }) => {
  const [form] = Form.useForm();
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && jobId) {
      const fetchData = async () => {
        setLoading(true);
        try {
          const disputesResponse = await fetchDisputes(jobId);
          setDisputes(disputesResponse || []);
        } catch (error) {
          messageApi.error('Failed to fetch disputes');
          setDisputes([]);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [visible, jobId, messageApi]);

  const handleRaiseDispute = async (values) => {
    setLoading(true);
    try {
      await raiseDispute(jobId, values);
      messageApi.success('Dispute raised successfully');
      form.resetFields();
      const response = await fetchDisputes(jobId);
      setDisputes(response || []);
    } catch (error) {
      messageApi.error(error.response?.data?.message || 'Failed to raise dispute');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Raised By',
      dataIndex: 'raised_by',
      key: 'raised_by',
      render: (_, record) => record.raised_by?.name || 'N/A',
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      key: 'reason',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag
          color={
            status === 'pending' ? 'orange' :
            status === 'under_review' ? 'blue' :
            status === 'resolved_with_peace' ? 'green' :
            status === 'resolved_with_refunded' ? 'purple' : 'default'
          }
        >
          {status.replace(/_/g, ' ').toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Admin Notes',
      dataIndex: 'admin_notes',
      key: 'admin_notes',
      render: (notes) => notes || 'N/A',
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => new Date(date).toLocaleDateString(),
    },
  ];

  return (
    <Modal
      title="Dispute Management"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={800}
    >
      <Form form={form} layout="vertical" onFinish={handleRaiseDispute}>
        <Form.Item
          name="reason"
          label={<Text strong>Dispute Reason</Text>}
          rules={[{ required: true, message: 'Please provide a reason for the dispute' }, { min: 10, message: 'Reason must be at least 10 characters' }]}
        >
          <TextArea rows={4} placeholder="Describe the issue with the job" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block>
            Raise Dispute
          </Button>
        </Form.Item>
      </Form>
      <div style={{ marginTop: 24 }}>
        <Text strong>Dispute History</Text>
        <Table
          columns={columns}
          dataSource={disputes}
          rowKey="id"
          loading={loading}
          pagination={false}
          style={{ marginTop: 16 }}
        />
      </div>
    </Modal>
  );
};

export default DisputeForm;