import React from 'react';
import { Card, Row, Col, Input, Select, Button, Space, Tooltip, Popconfirm } from 'antd';
import { ReloadOutlined, DownloadOutlined, CheckOutlined, StopOutlined, DeleteOutlined, FilterOutlined } from '@ant-design/icons';

const { Option } = Select;

const Toolbar = ({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  verificationFilter,
  setVerificationFilter,
  onExport,
  onRefresh,
  selectionCount,
  onBulkActivate,
  onBulkDeactivate,
  onBulkDelete,
}) => {
  return (
    <Card
      size="small"
      style={{ marginBottom: 16 }}
      bodyStyle={{ padding: 12 }}
    >
      <Row gutter={[12, 12]} align="middle">
        <Col xs={24} md={8} lg={8}>
          <Input.Search
            allowClear
            placeholder="Search by name, title, or skill…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            enterButton
          />
        </Col>
        <Col xs={12} md={6} lg={4}>
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: '100%' }}
            suffixIcon={<FilterOutlined />}
          >
            <Option value="any">Any status</Option>
            <Option value="active">Active</Option>
            <Option value="inactive">Inactive</Option>
          </Select>
        </Col>
        <Col xs={12} md={6} lg={4}>
          <Select
            value={verificationFilter}
            onChange={setVerificationFilter}
            style={{ width: '100%' }}
            suffixIcon={<FilterOutlined />}
          >
            <Option value="any">Identity: Any</Option>
            <Option value="verified">Identity: Verified</Option>
            <Option value="unverified">Identity: Unverified</Option>
          </Select>
        </Col>
        <Col xs={24} md={4} lg={8}>
          <Space style={{ width: '100%' }} wrap>
            <Button icon={<ReloadOutlined />} onClick={onRefresh}>
              Refresh
            </Button>
            <Button icon={<DownloadOutlined />} onClick={onExport}>
              Export CSV
            </Button>
            <Tooltip title={selectionCount ? `Selected: ${selectionCount}` : 'Select rows to enable'}>
              <Button
                icon={<CheckOutlined />}
                onClick={onBulkActivate}
                disabled={!selectionCount}
              >
                Activate
              </Button>
            </Tooltip>
            <Tooltip title={selectionCount ? `Selected: ${selectionCount}` : 'Select rows to enable'}>
              <Button
                icon={<StopOutlined />}
                onClick={onBulkDeactivate}
                disabled={!selectionCount}
              >
                Deactivate
              </Button>
            </Tooltip>
            <Tooltip title={selectionCount ? `Selected: ${selectionCount}` : 'Select rows to enable'}>
              <Popconfirm
                title={`Delete ${selectionCount} profile(s)?`}
                placement="top"
                okButtonProps={{ danger: true }}
                onConfirm={onBulkDelete}
                disabled={!selectionCount}
              >
                <Button danger icon={<DeleteOutlined />} disabled={!selectionCount}>
                  Delete
                </Button>
              </Popconfirm>
            </Tooltip>
          </Space>
        </Col>
      </Row>
    </Card>
  );
};

export default Toolbar;