/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Form, InputNumber, Select, Button, message, Card, Col, Row, Spin, Typography, Grid } from 'antd';
import { buyCoins, fetchParameters } from '../../services/api';

const { Option } = Select;
const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const BuyCoins = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [coinPrice, setCoinPrice] = useState(0);
  const [paramsLoading, setParamsLoading] = useState(true);
  const [messageApi, contextHolder] = message.useMessage();
  const screens = useBreakpoint();

  // Watch the amount field for dynamic calculation
  const amount = Form.useWatch('amount', form);

  useEffect(() => {
    const fetchCoinPrice = async () => {
      try {
        setParamsLoading(true);
        const response = await fetchParameters();
        setCoinPrice(response.data.coin_price || 1); // Fallback to 1 ETB per coin
      } catch (err) {
        console.error('Failed to fetch coin price:', err);
        messageApi.error('Failed to load coin price. Using default value.');
      } finally {
        setParamsLoading(false);
      }
    };
    fetchCoinPrice();
  }, [messageApi]);

  // Update total cost dynamically when amount or coinPrice changes
  useEffect(() => {
    if (!paramsLoading && amount) {
      const totalCost = Math.floor(amount) * coinPrice;
      form.setFieldsValue({ total_cost: totalCost });
    } else {
      form.setFieldsValue({ total_cost: 0 });
    }
  }, [amount, coinPrice, paramsLoading, form]);

 /**
  * 
  * @param { const onFinish = async (values) => {
    setLoading(true);
    try {
      const data = {
        amount: Math.floor(values.amount), // Ensure integer
        payment_method: values.payment_method,
      };
      const response = await buyCoins(data);
      messageApi.success(`Coins purchased successfully. Invoice number: ${response.invoice_number}. you can check your coin balance in your profile.`);
      form.resetFields();
      form.setFieldsValue({
        payment_method: 'telebirr',
        total_cost: 0,
      });
    } catch (error) {
      // Error handling managed by buyCoins API function
    } finally {
      setLoading(false);
    }
  };} values 
  */
const onFinish = async (values) => {
  setLoading(true);
  try {
    const data = {
      amount: Math.floor(values.amount),
      payment_method: values.payment_method,
    };

    // 🚀 Temporarily disable API call
    messageApi.info('💡 Purchase feature coming soon! Stay tuned.');

  } catch (error) {
    // Error handling managed by buyCoins API function
  } finally {
    setLoading(false);
  }
};

  // Define responsive styles
  const pageStyle = {
    background: '#f0f2f5',
    minHeight: '100vh',
    // Remove padding on mobile, keep it for larger screens
    padding: screens.xs ? '0' : '24px',
  };

  const cardStyle = {
    // Remove shadow and border radius on mobile to make it look like the page body
    borderRadius: screens.xs ? '0' : '8px',
    boxShadow: screens.xs ? 'none' : '0 4px 12px rgba(0, 0, 0, 0.1)',
    border: 'none',
    minHeight: screens.xs ? '100vh' : 'auto', 
  };

  return (
    <div style={pageStyle}>
      {contextHolder}
      <Row justify="center">
        <Col xs={24} sm={22} md={20} lg={16} xl={12}>
          <Card style={cardStyle}>
              <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                <Title level={2}>Purchase Aezop Coins</Title>
                <Text type="secondary">Buy coins to use for job applications. Current price: {coinPrice} ETB per coin.</Text>
              </div>
              <Spin spinning={loading || paramsLoading} tip="Processing purchase...">
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={onFinish}
                  size="large"
                  initialValues={{ payment_method: 'telebirr', total_cost: 0 }}
                >
                  <Form.Item
                    name="amount"
                    label="Number of Coins"
                    rules={[{ required: true, message: 'Please enter the number of coins to purchase' }, { type: 'number', min: 1, message: 'Must purchase at least 1 coin' }]}
                  >
                    <InputNumber min={1} step={1} precision={0} style={{ width: '100%' }} placeholder="Enter number of coins" />
                  </Form.Item>
                  <Form.Item
                    name="payment_method"
                    label="Payment Method"
                    rules={[{ required: true, message: 'Please select a payment method' }]}
                  >
                    <Select placeholder="Select payment method">
                      <Option value="telebirr">Telebirr</Option>
                      <Option value="bank">Bank Transfer</Option>
                      <Option value="stripe">Stripe</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item
                    name="total_cost"
                    label="Total Cost (ETB)"
                  >
                    <InputNumber
                      disabled
                      style={{ width: '100%' }}
                      formatter={(value) => `${value} ETB`}
                      value={amount * coinPrice || 0}
                    />
                  </Form.Item>
                  <Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading} block>
                      Purchase Coins
                    </Button>
                  </Form.Item>
                  <Text type="secondary">An invoice number will be generated upon successful purchase.</Text>
                </Form>
              </Spin>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default BuyCoins;