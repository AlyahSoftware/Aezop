/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Typography,
  Card,
  Space,
  Button,
  Tag,
  Descriptions,
  Grid,
  Input,
  Select,
  Tooltip
} from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { debounce } from 'lodash';
import { fetchActivityLogs } from '../../services/api';

const { Title } = Typography;
const { useBreakpoint } = Grid;
const { Option } = Select;

// --- Constants for Actions and their Colors ---
const ACTION_MAP = {
  register: { text: 'Registered', color: 'success' },
  login: { text: 'Logged In', color: 'processing' },
  logout: { text: 'Logged Out', color: 'default' },
  resend_verification_email: { text: 'Resent Verification', color: 'cyan' },
  email_verified: { text: 'Email Verified', color: 'success' },
  social_auth_redirect: { text: 'Social Auth Redirect', color: 'purple' },
  social_auth_redirect_failed: { text: 'Social Redirect Failed', color: 'error' },
  social_auth_new_user: { text: 'Social Auth New User', color: 'success' },
  social_auth_failed: { text: 'Social Auth Failed', color: 'error' },
  social_auth_email_unverified: { text: 'Social Email Unverified', color: 'warning' },
  social_auth_login: { text: 'Social Auth Login', color: 'processing' },
  password_reset_request: { text: 'Password Reset Request', color: 'gold' },
  password_reset: { text: 'Password Reset', color: 'magenta' },
  profile_created: { text: 'Profile Created', color: 'lime' },
  profile_updated: { text: 'Profile Updated', color: 'geekblue' },
  portfolio_added: { text: 'Portfolio Item Added', color: 'blue' },
};

/**
 * Displays activity logs in a professional, responsive table format.
 */
const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 15, total: 0 });
  const [filters, setFilters] = useState({ user: '', action: null });

  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const fetchLogs = useCallback(async (page, currentFilters) => {
    setLoading(true);
    try {
      const response = await fetchActivityLogs(page, currentFilters);
      setLogs(response.logs.data);
      setPagination({
        current: response.logs.current_page,
        pageSize: response.logs.per_page,
        total: response.logs.total,
      });
    } catch (error) {
      // Error is handled in the API layer, but you could add a message here
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs(pagination.current, filters);
  }, [pagination.current, filters, fetchLogs]);

  const handleTableChange = (newPagination) => {
    setPagination(newPagination);
  };

  const handleFilterChange = (key, value) => {
    // Reset to page 1 when filters change
    setPagination(prev => ({ ...prev, current: 1 }));
    setFilters(prev => ({ ...prev, [key]: value || '' }));
  };

  // Debounce the user search input to avoid excessive API calls
  const debouncedUserSearch = debounce((value) => handleFilterChange('user', value), 500);

  const columns = [
    {
      title: 'User',
      dataIndex: ['user', 'email'],
      key: 'user',
      render: (email) => email || 'N/A',
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      render: (action) => {
        const actionInfo = ACTION_MAP[action] || { text: action.replace(/_/g, ' '), color: 'gray' };
        return <Tag color={actionInfo.color}>{actionInfo.text}</Tag>;
      },
    },
    {
      title: 'Timestamp',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => new Date(date).toLocaleString(),
      sorter: (a, b) => new Date(b.created_at) - new Date(a.created_at),
      defaultSortOrder: 'descend',
    },
  ];

  const expandedRowRender = (record) => {
    const { metadata } = record;
    return (
      <Card>
        <Descriptions bordered column={1} size="small">
          {metadata.ip_address && <Descriptions.Item label="IP Address">{metadata.ip_address}</Descriptions.Item>}
          {metadata.user_agent && <Descriptions.Item label="User Agent">{metadata.user_agent}</Descriptions.Item>}
          {metadata.email && <Descriptions.Item label="Associated Email">{metadata.email}</Descriptions.Item>}
          {metadata.provider && <Descriptions.Item label="Auth Provider">{metadata.provider}</Descriptions.Item>}
          {metadata.error && <Descriptions.Item label="Error Details"><Typography.Text type="danger">{metadata.error}</Typography.Text></Descriptions.Item>}
        </Descriptions>
      </Card>
    );
  };

  const tableHeader = (
    <Space direction={isMobile ? 'vertical' : 'horizontal'} style={{ width: '100%', justifyContent: 'space-between' }}>
      <Title level={4} style={{ margin: 0 }}>Activity Logs</Title>
      <Space wrap>
        <Input
          placeholder="Search by user email..."
          onChange={(e) => debouncedUserSearch(e.target.value)}
          style={{ width: 200 }}
          allowClear
        />
        <Select
          placeholder="Filter by action"
          onChange={(value) => handleFilterChange('action', value)}
          style={{ width: 200 }}
          allowClear
        >
          {Object.entries(ACTION_MAP).map(([key, { text }]) => (
            <Option key={key} value={key}>{text}</Option>
          ))}
        </Select>
        <Tooltip title="Refresh Logs">
          <Button
            icon={<ReloadOutlined />}
            onClick={() => fetchLogs(pagination.current, filters)}
            loading={loading}
          />
        </Tooltip>
      </Space>
    </Space>
  );

  return (
    <div>
      <Card bordered={false}>
        <Title level={4}>Activity Monitor</Title>
        <p>Review recent user activities across the platform.</p>
        <Table
          title={() => tableHeader}
          columns={columns}
          dataSource={logs}
          rowKey="id"
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
          expandable={{ expandedRowRender }}
          scroll={{ x: 'max-content' }} // Ensures horizontal scrolling on small screens
          bordered
        />
      </Card>
    </div>
  );
};

export default ActivityLogs;