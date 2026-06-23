import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, InputNumber, Button, Typography, Space, Skeleton } from 'antd';
import axios from 'axios';
import { fetchParameters } from '../../../../services/api'; // import your parameters API

const { Title, Text } = Typography;

const FundsModal = ({ open, job, isMobile, onCancel, onSubmit, messageApi }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [paramsLoading, setParamsLoading] = useState(true);
  const [serviceFee, setServiceFee] = useState(0);

  useEffect(() => {
    // Fetch service fee from backend parameters
    const fetchServiceFee = async () => {
      try {
        setParamsLoading(true);
        const response = await fetchParameters();
        if (response?.data?.service_fee) {
          setServiceFee(Number(response.data.service_fee));
        }
      } catch (err) {
        console.error('Failed to fetch service fee:', err);
        messageApi.error('Failed to fetch service fee.');
      } finally {
        setParamsLoading(false);
      }
    };

    fetchServiceFee();
  }, [messageApi]);

  useEffect(() => {
    if (job && !paramsLoading) {
      const calculatedAmount = Number(job.budget || 0) + ((Number(job.budget || 0) * serviceFee) / 100);
      form.setFieldsValue({
        job_id: job.id,
        payment_method: 'telebirr',
        invoice_number: `INV-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
        amount: calculatedAmount,
      });
    }
  }, [job, form, paramsLoading, serviceFee]);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();
      const response = await axios.post(
        '/api/transactions',
        {
          ...values,
          fund_status: 'pending',
          freelancer_id: null,
        },
        { headers: { Accept: 'application/json' } }
      );

      messageApi.success('Funding request submitted successfully');
      if (response.data.warning) {
        messageApi.warning(response.data.warning);
      }

      form.resetFields();
      onCancel();
      onSubmit();
    } catch (error) {
      console.error('Error submitting funding request:', error);
      messageApi.error(error.response?.data?.message || 'Failed to submit funding request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={<Title level={4} style={{ margin: 0 }}>Fund Job Budget</Title>}
      open={open}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Cancel
        </Button>,
        <Button key="submit" type="primary" onClick={handleSubmit} loading={loading}>
          {loading ? 'Processing...' : 'Finish Fund'}
        </Button>,
      ]}
      width={isMobile ? '95vw' : 500}
    >
      {paramsLoading ? (
        <Skeleton active paragraph={{ rows: 6 }} />
      ) : (
        <Form form={form} layout="vertical">
          <Form.Item name="job_id" label="Job ID">
            <Input disabled />
          </Form.Item>
          <Form.Item name="payment_method" label="Payment Method">
            <Input disabled />
          </Form.Item>
          <Form.Item name="invoice_number" label="Invoice Number">
            <Input disabled />
          </Form.Item>
          <Form.Item
            name="amount"
            label={`Amount (job fee + ${serviceFee}% service fee) ($)`}
          >
            <InputNumber disabled style={{ width: '100%' }} />
          </Form.Item>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Text type="secondary">
              Please verify the details before submitting the funding request.
            </Text>
          </Space>
        </Form>
      )}
    </Modal>
  );
};

export default FundsModal;
