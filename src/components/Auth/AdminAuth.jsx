/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react';
import { Button, Form, Input, Typography, Select, Row, Col, message, Alert, Grid, Card, Layout } from 'antd';
import { useNavigate } from 'react-router-dom';
import { fetchRoles, registerUser } from '../../services/api';

const { Title } = Typography;
const { Option } = Select;
const { Content } = Layout;
const { useBreakpoint } = Grid;

function AdminCreateUserPage() {
  const [form] = Form.useForm();
  const [roles, setRoles] = useState([]);
  const [messageApi, contextHolder] = message.useMessage();
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const navigate = useNavigate();
  const screens = useBreakpoint();

  useEffect(() => {
    // Fetch all roles
    fetchRoles()
      .then(data => {
        setRoles(data);
      })
      .catch(error => {
        console.error(error);
        setAlert({ show: true, type: 'error', message: 'Failed to load roles. Please refresh the page.' });
      });
  }, []);

  const onFinish = async (values) => {
    try {
      await registerUser(values);
      form.resetFields();
      messageApi.success('User created successfully!');
      setAlert({ show: true, type: 'success', message: 'New user has been created successfully.' });
      // Optionally navigate away or clear the form for another entry
      // navigate('/admin/users');
    } catch (error) {
      setAlert({ show: true, type: 'error', message: error.response?.data?.message || 'User creation failed. Please try again.' });
    }
  };

  const passwordValidator = (_, value) => {
    if (!value) {
      return Promise.reject(new Error('Please enter a password for the user'));
    }
    if (value.length < 8) {
      return Promise.reject(new Error('Password must be at least 8 characters long'));
    }
    if (!/[A-Z]/.test(value)) {
      return Promise.reject(new Error('Password must contain at least one uppercase letter'));
    }
    if (!/[a-z]/.test(value)) {
      return Promise.reject(new Error('Password must contain at least one lowercase letter'));
    }
    if (!/\d/.test(value)) {
      return Promise.reject(new Error('Password must contain at least one number'));
    }
    if (!/[@$!%*?&]/.test(value)) {
      return Promise.reject(new Error('Password must contain at least one special character'));
    }
    return Promise.resolve();
  };

  const formLayout = {
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      {contextHolder}
      <Content style={{ padding: screens.md ? '50px' : '20px', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
        <Card style={{ width: '100%', maxWidth: '800px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)', borderRadius: '8px' }}>
          <Title level={3} style={{ textAlign: 'center', marginBottom: '30px', fontFamily:'serif', fontWeight: 'bold'  }}>
            Admin Registration Form
          </Title>

          {alert.show && (
            <Alert
              message={alert.message}
              type={alert.type}
              showIcon
              closable
              onClose={() => setAlert({ ...alert, show: false })}
              style={{ marginBottom: 24 }}
            />
          )}

          <Form
            {...formLayout}
            form={form}
            onFinish={onFinish}
            layout="vertical"
            autoComplete="off"
          >
            <Row gutter={24}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="name"
                  label="Full Name"
                  rules={[{ required: true, message: 'Please enter the user\'s name' }, { min: 5, message: 'Name must be at least 5 characters long' }]}
                  hasFeedback
                >
                  <Input placeholder="Enter user's full name" size="large" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="email"
                  label="Email Address"
                  rules={[{ required: true, message: 'Please enter the user\'s email' }, { type: 'email', message: 'Please enter a valid email' }]}
                  hasFeedback
                >
                  <Input placeholder="Enter user's email address" size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={24}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="password"
                  label="Password"
                  rules={[{ required: true, validator: passwordValidator }]}
                  hasFeedback
                >
                  <Input.Password placeholder="Create a password for the user" size="large" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="password_confirmation"
                  label="Confirm Password"
                  dependencies={['password']}
                  rules={[
                    { required: true, message: 'Please confirm the password' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('password') === value) return Promise.resolve();
                        return Promise.reject(new Error('The two passwords that you entered do not match!'));
                      },
                    }),
                  ]}
                  hasFeedback
                >
                  <Input.Password placeholder="Confirm user's password" size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="role_id"
              label="Assign Role"
              rules={[{ required: true, message: 'Please select a role for the user' }]}
            >
              <Select placeholder="Select a role" size="large">
                {roles.map(role => (
                  <Option key={role.id} value={role.id}>
                    {role.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item style={{ marginTop: '30px' }}>
              <Button type="primary" htmlType="submit" block size="large">
                Create User Account
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Content>
    </Layout>
  );
}

export default AdminCreateUserPage;