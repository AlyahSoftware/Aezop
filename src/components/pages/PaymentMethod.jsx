import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, message, Popconfirm, Select, Tag, Space } from 'antd';
import { fetchPaymentMethods, createPaymentMethod, updatePaymentMethod, deletePaymentMethod, togglePaymentMethodStatus } from '../../services/api';

const { Option } = Select;

const PaymentMethodManagement = () => {
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMethod, setEditingMethod] = useState(null);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    const loadPaymentMethods = async () => {
      setLoading(true);
      try {
        const response = await fetchPaymentMethods();
        setPaymentMethods(response.data);
        messageApi.success('Payment methods loaded successfully');
      } catch (error) {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to load payment methods';
        console.error('Error fetching payment methods:', errorMessage);
        messageApi.error(`Failed to load payment methods: ${errorMessage}`);
      } finally {
        setLoading(false);
      }
    };
    loadPaymentMethods();
  }, [messageApi]);

  const handleAdd = () => {
    setEditingMethod(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (method) => {
    setEditingMethod(method);
    form.setFieldsValue(method);
    setModalVisible(true);
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (editingMethod) {
        await updatePaymentMethod(editingMethod.id, values);
        messageApi.success(`Payment method "${values.name}" updated successfully`);
      } else {
        await createPaymentMethod(values);
        messageApi.success(`Payment method "${values.name}" added successfully`);
      }
      const response = await fetchPaymentMethods();
      setPaymentMethods(response.data);
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
      console.error(`Error ${editingMethod ? 'updating' : 'creating'} payment method:`, errorMessage);
      if (error.response?.status === 422) {
        const errors = error.response?.data?.errors || {};
        const firstError = Object.values(errors)[0]?.[0] || errorMessage;
        messageApi.error(`Failed to ${editingMethod ? 'update' : 'add'} payment method: ${firstError}`);
      } else {
        messageApi.error(`Failed to ${editingMethod ? 'update' : 'add'} payment method: ${errorMessage}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    setSubmitting(true);
    try {
      await deletePaymentMethod(id);
      messageApi.success(`Payment method "${name}" deleted successfully`);
      const response = await fetchPaymentMethods();
      setPaymentMethods(response.data);
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to delete payment method';
      console.error('Error deleting payment method:', errorMessage);
      if (error.response?.status === 404) {
        messageApi.error(`Payment method not found`);
      } else {
        messageApi.error(`Failed to delete payment method: ${errorMessage}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus, name) => {
    setSubmitting(true);
    try {
      await togglePaymentMethodStatus(id);
      const newStatus = currentStatus === 'active' ? 'deactivated' : 'activated';
      messageApi.success(`Payment method "${name}" ${newStatus} successfully`);
      const response = await fetchPaymentMethods();
      setPaymentMethods(response.data);
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update payment method status';
      console.error('Error toggling payment method status:', errorMessage);
      if (error.response?.status === 404) {
        messageApi.error(`Payment method not found`);
      } else {
        messageApi.error(`Failed to ${currentStatus === 'active' ? 'deactivate' : 'activate'} payment method: ${errorMessage}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button type="link" onClick={() => handleEdit(record)} disabled={submitting}>
            Edit
          </Button>
          <Popconfirm
            title={`Are you sure you want to delete "${record.name}"?`}
            onConfirm={() => handleDelete(record.id, record.name)}
            disabled={submitting}
          >
            <Button type="link" danger disabled={submitting}>
              Delete
            </Button>
          </Popconfirm>
          <Button
            type="link"
            onClick={() => handleToggleStatus(record.id, record.status, record.name)}
            disabled={submitting}
          >
            {record.status === 'active' ? 'Deactivate' : 'Activate'}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      {contextHolder}
      <Button type="primary" onClick={handleAdd} style={{ marginBottom: 16 }} disabled={submitting}>
        Add Payment Method
      </Button>
      <Table
        columns={columns}
        dataSource={paymentMethods}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
      <Modal
        title={editingMethod ? 'Edit Payment Method' : 'Add Payment Method'}
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => setModalVisible(false)}
        okButtonProps={{ disabled: submitting }}
        cancelButtonProps={{ disabled: submitting }}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Payment Method Name"
            rules={[{ required: true, message: 'Please enter the payment method name' }]}
          >
            <Input disabled={submitting} />
          </Form.Item>
          <Form.Item
            name="status"
            label="Status"
            initialValue="deactive"
            rules={[{ required: true, message: 'Please select a status' }]}
          >
            <Select disabled={submitting}>
              <Option value="active">Active</Option>
              <Option value="deactive">Deactive</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PaymentMethodManagement;