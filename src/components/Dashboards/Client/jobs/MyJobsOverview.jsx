import React, { useState, useEffect } from 'react';
import { Statistic, Row, Col, Select, Space, Card, Divider, Typography, Alert, Spin, message } from 'antd';
import {
  FilterOutlined,
  ContainerOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  DollarCircleOutlined,
  IssuesCloseOutlined,
  FileDoneOutlined,
  ClockCircleOutlined,
  StopOutlined,
  DownOutlined,
  UpOutlined
} from '@ant-design/icons';

const { Option } = Select;
const { Title, Text, Link } = Typography;

/**
 * @component MyJobsOverview
 * @description
 * A component that displays an overview of job statistics with persistent filter
 * controls. The detailed statistical cards are collapsible to maintain a clean UI,
 * while the filters remain accessible at all times. Includes lazy loading for the
 * statistics section that persists until jobs data is received from the parent
 * component, and a floating message on mount.
 * @param {Object} props
 * @param {Array} props.jobs - Array of job objects to calculate statistics from.
 * @param {boolean} props.isMobile - Flag indicating if the view is mobile.
 * @param {string} props.statusFilter - Current job status filter value.
 * @param {Function} props.setStatusFilter - Callback to update job status filter.
 * @param {string} props.fundStatusFilter - Current fund status filter value.
 * @param {Function} props.setFundStatusFilter - Callback to update fund status filter.
 */
const MyJobsOverview = ({ jobs, isMobile, statusFilter, setStatusFilter, fundStatusFilter, setFundStatusFilter }) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [loading, setLoading] = useState(false);

  // Floating message on mount
  useEffect(() => {
    message.success({
      content: 'Stay safe we have captured your data',
      duration: 3,
    });
  }, []);

  // Update loading state based on isCollapsed and jobs data
  useEffect(() => {
    if (!isCollapsed) {
      setLoading(!jobs || jobs.length === 0);
    } else {
      setLoading(false);
    }
  }, [isCollapsed, jobs]);

  // Calculate overview statistics
  const overview = {
    totalJobs: jobs?.length || 0,
    activeJobs: jobs?.filter(job => job.status === 'active').length || 0,
    hiredJobs: jobs?.filter(job => job.status === 'hired').length || 0,
    deactivatedJobs: jobs?.filter(job => job.status === 'deactivated').length || 0,
    totalBudget: jobs?.reduce((sum, job) => sum + (parseFloat(job.budget) || 0), 0) || 0,
    fundedJobs: jobs?.filter(job => job.transaction?.fund_status === 'verified').length || 0,
    pendingFunds: jobs?.filter(job => job.transaction?.fund_status === 'pending').length || 0,
    rejectedFunds: jobs?.filter(job => job.transaction?.fund_status === 'rejected').length || 0,
    jobsWithProposals: jobs?.filter(job => (job.proposalCount || 0) > 0).length || 0,
  };

  // Helper function to render a single statistic card
  const renderStatistic = (title, value, icon, color) => (
    <Col xs={12} sm={12} md={8} lg={6}>
      <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
        <Statistic
          title={<Text style={{ color, whiteSpace: 'nowrap' }}>{title}</Text>}
          value={value}
          prefix={React.createElement(icon, { style: { color, fontSize: isMobile ? 18 : 24 } })}
          valueStyle={{ color, fontSize: isMobile ? 20 : 28, fontWeight: 500 }}
        />
      </Card>
    </Col>
  );

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  const ToggleLink = ({ children }) => (
    <Link onClick={toggleCollapse} style={{ fontSize: 16 }}>{children}</Link>
  );

  return (
    <Card
      style={{
        marginBottom: 24,
        borderRadius: 16,
        background: 'linear-gradient(135deg, #4682b4 0%, #d4a017 100%)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
        transition: 'all 0.3s'
      }}
      bodyStyle={{ padding: isMobile ? 16 : 24 }}
    >
      <Title level={isMobile ? 4 : 3} style={{ marginTop: 0, textAlign: 'center' }}>Need job Overviews?</Title>

      {/* Toggle Control and Filter Options are always visible */}
      <div style={{ textAlign: 'center', marginBottom: 24, fontStyle: 'italic' }}>
        {isCollapsed ? (
          <Alert
            style={{ display: 'inline-block' }}
            type="info"
            message={
              <Text>
                Stay calm _! Yor job detail is here. <ToggleLink>Show Details <DownOutlined /></ToggleLink>
              </Text>
            }
          />
        ) : (
          <ToggleLink>Hide Details <UpOutlined /></ToggleLink>
        )}
      </div>

      {/* Collapsible Statistics Section with Lazy Loading */}
      {!isCollapsed && (
        <Spin spinning={loading} tip="Stay safe...">
          <Divider orientation="left" orientationMargin="0">Job Status</Divider>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            {renderStatistic("Total Jobs", overview.totalJobs, ContainerOutlined, '#1890ff')}
            {renderStatistic("Active Jobs", overview.activeJobs, SyncOutlined, '#52c41a')}
            {renderStatistic("Hired Jobs", overview.hiredJobs, CheckCircleOutlined, '#faad14')}
            {renderStatistic("Deactivated", overview.deactivatedJobs, StopOutlined, '#8c8c8c')}
          </Row>

          <Divider orientation="left" orientationMargin="0">Financials</Divider>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            {renderStatistic("Total Budget ($)", overview.totalBudget.toFixed(2), DollarCircleOutlined, '#36cfc9')}
            {renderStatistic("Funded Jobs", overview.fundedJobs, FileDoneOutlined, '#52c41a')}
            {renderStatistic("Pending Funds", overview.pendingFunds, ClockCircleOutlined, '#faad14')}
            {renderStatistic("Rejected Funds", overview.rejectedFunds, CloseCircleOutlined, '#f5222d')}
          </Row>

          <Divider orientation="left" orientationMargin="0">Engagement</Divider>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            {renderStatistic("With Proposals", overview.jobsWithProposals, IssuesCloseOutlined, '#722ed1')}
          </Row>
        </Spin>
      )}

      <Card title="Filter Options" headStyle={{ textAlign: 'center', borderBottom: 0, padding: 0 }} style={{ marginBottom: isCollapsed ? 0 : 24 }}>
        <Space direction={isMobile ? 'vertical' : 'horizontal'} style={{ width: '100%', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Select
            style={{ width: isMobile ? '100%' : 220 }}
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="Filter by Job Status"
            suffixIcon={<FilterOutlined />}
            size="large"
          >
            <Option value="all">All Statuses</Option>
            <Option value="active">Active</Option>
            <Option value="hired">Hired</Option>
            <Option value="deactivated">Deactivated</Option>
          </Select>
          <Select
            style={{ width: isMobile ? '100%' : 220 }}
            value={fundStatusFilter}
            onChange={setFundStatusFilter}
            placeholder="Filter by Fund Status"
            suffixIcon={<FilterOutlined />}
            size="large"
          >
            <Option value="all">All Fund Statuses</Option>
            <Option value="verified">Verified</Option>
            <Option value="pending">Pending</Option>
            <Option value="rejected">Rejected</Option>
            <Option value="N/A">No Transaction</Option>
          </Select>
        </Space>
      </Card>
    </Card>
  );
};

export default MyJobsOverview;