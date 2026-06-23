/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Card, Form, InputNumber, Button, Typography, message, Spin, Row, Col, Alert } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import { fetchParameters, updateParameters, fetchUser } from '../../../services/api';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const SystemParameters = () => {
  const [form] = Form.useForm();
  const [parameters, setParameters] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const userData = await fetchUser();
        if (userData && userData.user && userData.user.role?.name === 'aezop-admin') {
          const response = await fetchParameters();
          setParameters(response.data);
          form.setFieldsValue(response.data);
        } else {
          setError('Unauthorized: Only admins can manage system parameters');
          navigate('/');
        }
      } catch (err) {
        console.error('Failed to fetch parameters:', err);
        setError(err.response?.data?.error || 'Failed to load parameters');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [form, navigate, messageApi]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const response = await updateParameters(values);
      setParameters(response.data);
      form.setFieldsValue(response.data);
      messageApi.success('Parameters updated successfully');
    } catch (err) {
      console.error('Failed to update parameters:', err);
      messageApi.error(err.response?.data?.error || 'Failed to update parameters');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      {contextHolder}
      <Title level={3}>
        <SettingOutlined style={{ marginRight: '8px' }} />
        System Parameters
      </Title>
      <Text type="secondary">Manage commission, coin price, service fee, withdrawal limits, and application coin fee for the platform.</Text>

      {error && (
        <Alert
          message={error}
          type="error"
          showIcon
          style={{ margin: '16px 0' }}
          action={
            <Button type="link" onClick={() => navigate('/')}>
              Go to Home
            </Button>
          }
        />
      )}

      {loading ? (
        <Spin style={{ display: 'block', textAlign: 'center', margin: '40px 0' }} />
      ) : (
        <Card style={{ marginTop: '24px' }}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={parameters}
          >
            <Row gutter={16}>
              <Col xs={24} md={6}>
                <Form.Item
                  name="commission_amount"
                  label="Commission Amount (%)"
                  rules={[
                    { required: true, message: 'Please enter commission amount' },
                    { type: 'number', min: 0, max: 100, message: 'Must be between 0 and 100' },
                  ]}
                >
                  <InputNumber
                    min={0}
                    max={100}
                    step={0.01}
                    precision={2}
                    style={{ width: '100%' }}
                    formatter={(value) => `${value}%`}
                    parser={(value) => value.replace('%', '')}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={6}>
                <Form.Item
                  name="coin_price"
                  label="Aezop Coin Price (ETB)"
                  rules={[
                    { required: true, message: 'Please enter coin price' },
                    { type: 'number', min: 0, message: 'Must be 0 or greater' },
                  ]}
                >
                  <InputNumber
                    min={0}
                    step={0.01}
                    precision={2}
                    style={{ width: '100%' }}
                    formatter={(value) => `ETB ${value}`}
                    parser={(value) => value.replace('ETB ', '')}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={6}>
                <Form.Item
                  name="service_fee"
                  label="Service Fee (%)"
                  rules={[
                    { required: true, message: 'Please enter service fee' },
                    { type: 'number', min: 0, max: 100, message: 'Must be between 0 and 100' },
                  ]}
                >
                  <InputNumber
                    min={0}
                    max={100}
                    step={0.01}
                    precision={2}
                    style={{ width: '100%' }}
                    formatter={(value) => `${value}%`}
                    parser={(value) => value.replace('%', '')}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={6}>
                <Form.Item
                  name="frequent_withdraw"
                  label="Max Successful Withdrawals"
                  rules={[
                    { required: true, message: 'Please enter max withdrawals' },
                    { type: 'number', min: 1, message: 'Must be 1 or greater' },
                  ]}
                >
                  <InputNumber
                    min={1}
                    step={1}
                    precision={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={6}>
                <Form.Item
                  name="referral_coin"
                  label="Referral Coins"
                  rules={[
                    { required: true, message: 'Please enter referral coins' },
                    { type: 'number', min: 0, message: 'Must be 0 or greater' },
                  ]}
                >
                  <InputNumber
                    min={0}
                    step={1}
                    precision={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={6}>
                <Form.Item
                  name="profile_complete_coin"
                  label="Profile Complete Coins"
                  rules={[
                    { required: true, message: 'Please enter profile complete coins' },
                    { type: 'number', min: 0, message: 'Must be 0 or greater' },
                  ]}
                >
                  <InputNumber
                    min={0}
                    step={1}
                    precision={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={6}>
                <Form.Item
                  name="minimum_cash_withdraw"
                  label="Min Cash Withdraw (ETB)"
                  rules={[
                    { required: true, message: 'Please enter min cash withdraw' },
                    { type: 'number', min: 0, message: 'Must be 0 or greater' },
                  ]}
                >
                  <InputNumber
                    min={0}
                    step={0.01}
                    precision={2}
                    style={{ width: '100%' }}
                    formatter={(value) => `ETB ${value}`}
                    parser={(value) => value.replace('ETB ', '')}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={6}>
                <Form.Item
                  name="minimum_coin_withdraw"
                  label="Min Coin Withdraw"
                  rules={[
                    { required: true, message: 'Please enter min coin withdraw' },
                    { type: 'number', min: 0, message: 'Must be 0 or greater' },
                  ]}
                >
                  <InputNumber
                    min={0}
                    step={1}
                    precision={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={6}>
                <Form.Item
                  name="application_coin_fee"
                  label="Application Coin Fee"
                  rules={[
                    { required: true, message: 'Please enter application coin fee' },
                    { type: 'number', min: 0, message: 'Must be 0 or greater' },
                  ]}
                >
                  <InputNumber
                    min={0}
                    step={1}
                    precision={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={submitting}
                block
                size="large"
              >
                Save Parameters
              </Button>
            </Form.Item>
          </Form>
        </Card>
      )}
    </div>
  );
};

export default SystemParameters;