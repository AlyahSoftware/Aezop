import React, { useState, useEffect } from 'react';
import { 
  Tabs, 
  Card, 
  Typography, 
  message, 
  Spin,
  Row, 
  Col,
  Alert,
  Switch,
  List,
  Divider,
  Form,
  InputNumber,
  Button,
  Space,
  Statistic,
  Tag,
  Breadcrumb,
  Layout,
  theme,
  Avatar,
  Badge,
  Tooltip,
  Popconfirm
} from 'antd';
import { 
  SettingOutlined, 
  ToolOutlined, 
  LockOutlined,
  DashboardOutlined,
  HomeOutlined,
  SafetyCertificateOutlined,
  DollarOutlined,
  UserOutlined,
  SyncOutlined,
  SaveOutlined,
  WarningOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import { 
  fetchSettings, 
  toggleSetting, 
  fetchParameters, 
  updateParameters, 
  fetchUser,
  toggleMaintenanceMode, 
  fetchMaintenanceStatus 
} from '../../services/api';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Content } = Layout;
const { useToken } = theme;

// Settings Toggle Component
const SettingsToggle = () => {
  const { token } = useToken();
  const [settings, setSettings] = useState({
    post: false,
    withdraw: false,
    apply: false,
    register: false,
    login: false,
    payment: false,
  });

  const [loading, setLoading] = useState({});

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await fetchSettings();
        setSettings(data);
      } catch (error) {
        console.error("Failed to load settings:", error);
        message.error("Failed to load settings");
      }
    };
    loadSettings();
  }, []);

  const handleToggle = async (feature, checked) => {
    setLoading((prev) => ({ ...prev, [feature]: true }));
    try {
      await toggleSetting(feature, checked);
      setSettings((prev) => ({ ...prev, [feature]: checked }));
      message.success(
        `${feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} ${checked ? "enabled" : "disabled"}`
      );
    } catch (error) {
      console.error(`Toggle setting failed for ${feature}:`, error);
      message.error(`Failed to toggle ${feature}`);
    } finally {
      setLoading((prev) => ({ ...prev, [feature]: false }));
    }
  };

  const features = [
    { 
      key: "post", 
      label: "Post Creation", 
      desc: "Allow users to create posts.",
      icon: <UserOutlined style={{ color: token.colorPrimary }} />
    },
    { 
      key: "withdraw", 
      label: "Withdrawals", 
      desc: "Enable funds withdrawal functionality.",
      icon: <DollarOutlined style={{ color: token.colorPrimary }} />
    },
    { 
      key: "apply", 
      label: "Job Applications", 
      desc: "Allow users to apply for jobs.",
      icon: <SafetyCertificateOutlined style={{ color: token.colorPrimary }} />
    },
    { 
      key: "register", 
      label: "Registration", 
      desc: "Enable new user registrations.",
      icon: <UserOutlined style={{ color: token.colorPrimary }} />
    },
    { 
      key: "login", 
      label: "Login", 
      desc: "Allow users to log into the platform.",
      icon: <LockOutlined style={{ color: token.colorPrimary }} />
    },
    { 
      key: "payment", 
      label: "Payments", 
      desc: "Enable payment processing system.",
      icon: <DollarOutlined style={{ color: token.colorPrimary }} />
    },
  ];

  const enabledCount = Object.values(settings).filter(val => val).length;
  const totalCount = Object.keys(settings).length;

  return (
    <Card
      title={
        <Space>
          <ToolOutlined style={{ color: token.colorPrimary }} />
          <Text strong>Feature Toggles</Text>
          <Tag color={token.colorPrimary}>{enabledCount}/{totalCount} Enabled</Tag>
        </Space>
      }
      bordered={false}
      style={{
        borderRadius: "8px",
        boxShadow: token.boxShadow,
      }}
      extra={
        <Tooltip title="Refresh settings">
          <Button 
            icon={<SyncOutlined />} 
            size="small" 
            onClick={() => window.location.reload()}
          />
        </Tooltip>
      }
    >
      <Divider />
      <List
        itemLayout="horizontal"
        dataSource={features}
        renderItem={(feature) => (
          <List.Item
            actions={[
              <Badge 
                dot 
                color={settings[feature.key] ? token.colorSuccess : token.colorError}
                style={{ marginRight: 8 }}
              >
                <Switch
                  key={feature.key}
                  checked={settings[feature.key]}
                  loading={loading[feature.key]}
                  onChange={(checked) => handleToggle(feature.key, checked)}
                />
              </Badge>
            ]}
          >
            <List.Item.Meta
              avatar={<Avatar size="small" icon={feature.icon} />}
              title={<Text strong>{feature.label}</Text>}
              description={<Text type="secondary">{feature.desc}</Text>}
            />
          </List.Item>
        )}
      />
    </Card>
  );
};

// System Parameters Component
const SystemParameters = () => {
  const { token } = useToken();
  const [form] = Form.useForm();
  const [parameters, setParameters] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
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
  }, [form, navigate]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const response = await updateParameters(values);
      setParameters(response.data);
      form.setFieldsValue(response.data);
      message.success('Parameters updated successfully');
    } catch (err) {
      console.error('Failed to update parameters:', err);
      message.error(err.response?.data?.error || 'Failed to update parameters');
    } finally {
      setSubmitting(false);
    }
  };

  const formItems = [
    {
      name: "commission_amount",
      label: "Commission Amount",
      suffix: "%",
      min: 0,
      max: 100,
      step: 0.01,
      precision: 2,
      tooltip: "Percentage taken as commission from transactions"
    },
    {
      name: "coin_price",
      label: "Aezop Coin Price",
      prefix: "ETB",
      min: 0,
      step: 0.01,
      precision: 2,
      tooltip: "Current price of Aezop Coin in Ethiopian Birr"
    },
    {
      name: "service_fee",
      label: "Service Fee",
      suffix: "%",
      min: 0,
      max: 100,
      step: 0.01,
      precision: 2,
      tooltip: "Service fee percentage applied to transactions"
    },
    {
      name: "frequent_withdraw",
      label: "Max Successful Withdrawals",
      min: 1,
      step: 1,
      precision: 0,
      tooltip: "Maximum number of successful withdrawals allowed per period"
    },
    {
      name: "referral_coin",
      label: "Referral Coins",
      min: 0,
      step: 1,
      precision: 0,
      tooltip: "Number of coins awarded for successful referrals"
    },
    {
      name: "profile_complete_coin",
      label: "Profile Complete Coins",
      min: 0,
      step: 1,
      precision: 0,
      tooltip: "Coins awarded when a user completes their profile"
    },
    {
      name: "minimum_cash_withdraw",
      label: "Min Cash Withdraw",
      prefix: "ETB",
      min: 0,
      step: 0.01,
      precision: 2,
      tooltip: "Minimum amount required for cash withdrawals"
    },
    {
      name: "minimum_coin_withdraw",
      label: "Min Coin Withdraw",
      min: 0,
      step: 1,
      precision: 0,
      tooltip: "Minimum number of coins required for withdrawal"
    },
    {
      name: "application_coin_fee",
      label: "Application Coin Fee",
      min: 0,
      step: 1,
      precision: 0,
      tooltip: "Coin fee charged for job applications"
    }
  ];

  return (
    <Card
      title={
        <Space>
          <SettingOutlined style={{ color: token.colorPrimary }} />
          <Text strong>System Parameters</Text>
        </Space>
      }
      bordered={false}
      style={{
        borderRadius: "8px",
        boxShadow: token.boxShadow,
      }}
      extra={
        <Tooltip title="Refresh parameters">
          <Button 
            icon={<SyncOutlined />} 
            size="small" 
            onClick={() => window.location.reload()}
          />
        </Tooltip>
      }
    >
      {error && (
        <Alert
          message="Access Denied"
          description={error}
          type="error"
          showIcon
          style={{ marginBottom: 24 }}
          action={
            <Button type="primary" size="small" onClick={() => navigate('/')}>
              Go to Home
            </Button>
          }
        />
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>Loading system parameters...</div>
        </div>
      ) : (
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={parameters}
          scrollToFirstError
        >
          <Row gutter={[16, 16]}>
            {formItems.map((item) => (
              <Col xs={24} md={12} lg={8} key={item.name}>
                <Form.Item
                  name={item.name}
                  label={
                    <Space>
                      {item.label}
                      <Tooltip title={item.tooltip}>
                        <InfoCircleOutlined style={{ color: token.colorTextSecondary, fontSize: 12 }} />
                      </Tooltip>
                    </Space>
                  }
                  rules={[
                    { required: true, message: `Please enter ${item.label.toLowerCase()}` },
                    { type: 'number', min: item.min, max: item.max, message: `Must be between ${item.min} and ${item.max}` },
                  ]}
                >
                  <InputNumber
                    min={item.min}
                    max={item.max}
                    step={item.step}
                    precision={item.precision}
                    style={{ width: '100%' }}
                    prefix={item.prefix}
                    suffix={item.suffix}
                    placeholder={`Enter ${item.label.toLowerCase()}`}
                  />
                </Form.Item>
              </Col>
            ))}
          </Row>
          <Divider />
          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={submitting}
                icon={<SaveOutlined />}
                size="large"
              >
                Save Parameters
              </Button>
              <Button
                onClick={() => form.resetFields()}
                size="large"
              >
                Reset Changes
              </Button>
            </Space>
          </Form.Item>
        </Form>
      )}
    </Card>
  );
};

// Maintenance Toggle Component
const MaintenanceToggle = () => {
  const { token } = useToken();
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadStatus = async () => {
      try {
        const status = await fetchMaintenanceStatus();
        setIsMaintenance(status);
      } catch (error) {
        console.error('Failed to load maintenance status:', error);
      }
    };
    loadStatus();
  }, []);

  const handleToggle = async (checked) => {
    setLoading(true);
    try {
      await toggleMaintenanceMode(checked);
      setIsMaintenance(checked);
      message.success(`Maintenance mode ${checked ? 'enabled' : 'disabled'}`);
    } catch (error) {
      console.error('Toggle maintenance mode failed:', error);
      message.error('Failed to toggle maintenance mode');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      title={
        <Space>
          <LockOutlined style={{ color: token.colorPrimary }} />
          <Text strong>Maintenance Mode</Text>
        </Space>
      }
      bordered={false}
      style={{
        borderRadius: "8px",
        boxShadow: token.boxShadow,
      }}
    >
      <Row gutter={[16, 16]} align="middle">
        <Col xs={24} md={16}>
          <Space direction="vertical" size="small">
            <Title level={5}>System Maintenance</Title>
            <Text type="secondary">
              When enabled, users will see a maintenance page and won't be able to access the platform.
              This is useful for performing system updates or addressing critical issues.
            </Text>
            {isMaintenance && (
              <Alert
                message="Maintenance Mode Active"
                description="The platform is currently in maintenance mode. Users cannot access the system."
                type="warning"
                showIcon
                style={{ marginTop: 16 }}
              />
            )}
          </Space>
        </Col>
        <Col xs={24} md={8} style={{ textAlign: 'right' }}>
          <Popconfirm
            title={`Confirm ${isMaintenance ? 'Disable' : 'Enable'} Maintenance Mode`}
            description={`Are you sure you want to ${isMaintenance ? 'disable' : 'enable'} maintenance mode?`}
            onConfirm={() => handleToggle(!isMaintenance)}
            okText="Yes"
            cancelText="No"
            disabled={loading}
          >
            <Badge 
              status={isMaintenance ? "warning" : "default"} 
              text={isMaintenance ? "Active" : "Inactive"} 
              style={{ marginRight: 16 }}
            />
            <Switch
              checked={isMaintenance}
              loading={loading}
              checkedChildren="On"
              unCheckedChildren="Off"
              size="default"
            />
          </Popconfirm>
        </Col>
      </Row>
    </Card>
  );
};

// Status Overview Component
const StatusOverview = () => {
  const { token } = useToken();
  const [settings, setSettings] = useState({});
  const [maintenance, setMaintenance] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const settingsData = await fetchSettings();
        const maintenanceStatus = await fetchMaintenanceStatus();
        setSettings(settingsData);
        setMaintenance(maintenanceStatus);
      } catch (error) {
        console.error("Failed to load status data:", error);
      }
    };
    loadData();
  }, []);

  const enabledFeatures = Object.values(settings).filter(val => val).length;
  const totalFeatures = Object.keys(settings).length;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} md={8}>
        <Card bordered={false} style={{ borderRadius: "8px", boxShadow: token.boxShadow }}>
          <Statistic
            title="Enabled Features"
            value={enabledFeatures}
            suffix={`/ ${totalFeatures}`}
            valueStyle={{ color: token.colorPrimary }}
            prefix={<ToolOutlined />}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} md={8}>
        <Card bordered={false} style={{ borderRadius: "8px", boxShadow: token.boxShadow }}>
          <Statistic
            title="Maintenance Mode"
            value={maintenance ? "Active" : "Inactive"}
            valueStyle={{ color: maintenance ? token.colorWarning : token.colorSuccess }}
            prefix={maintenance ? <WarningOutlined /> : <SafetyCertificateOutlined />}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} md={8}>
        <Card bordered={false} style={{ borderRadius: "8px", boxShadow: token.boxShadow }}>
          <Statistic
            title="Last Updated"
            value={new Date().toLocaleDateString()}
            prefix={<SyncOutlined />}
          />
        </Card>
      </Col>
    </Row>
  );
};

// Main Settings Dashboard Component
const SettingsDashboard = () => {
  const { token } = useToken();
  const navigate = useNavigate();

  return (
    <Layout style={{ padding: '24px', background: token.colorBgContainer, minHeight: '100vh' }}>
      <Content>
        <Breadcrumb
          style={{ marginBottom: 24 }}
          items={[
            { title: <HomeOutlined onClick={() => navigate('/')} style={{ cursor: 'pointer' }} /> },
            { title: 'Admin' },
            { title: 'Platform Settings' },
          ]}
        />
        
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Space direction="vertical">
            <Title level={2} style={{ margin: 0 }}>
              <SettingOutlined style={{ marginRight: 12, color: token.colorPrimary }} />
              Platform Settings
            </Title>
            <Text type="secondary">
              Manage platform features, system parameters, and maintenance mode
            </Text>
          </Space>
          
          <StatusOverview />
          
          <Tabs 
            defaultActiveKey="features" 
            type="card"
            size="large"
            items={[
              {
                key: 'features',
                label: (
                  <span>
                    <ToolOutlined />
                    Feature Toggles
                  </span>
                ),
                children: <SettingsToggle />
              },
              {
                key: 'parameters',
                label: (
                  <span>
                    <SettingOutlined />
                    System Parameters
                  </span>
                ),
                children: <SystemParameters />
              },
              {
                key: 'maintenance',
                label: (
                  <span>
                    <LockOutlined />
                    Maintenance
                  </span>
                ),
                children: <MaintenanceToggle />
              }
            ]}
          />
        </Space>
      </Content>
    </Layout>
  );
};

export default SettingsDashboard;