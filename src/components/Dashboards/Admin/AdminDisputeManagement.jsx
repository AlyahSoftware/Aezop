/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Typography,
  Tag,
  Select,
  message,
  Card,
  Divider,
  Space,
} from 'antd';
import {
  ExclamationCircleOutlined,
  EditOutlined,
  ReloadOutlined,
  SearchOutlined,
  FilterOutlined,
} from '@ant-design/icons';
import { fetchAdminDisputes, updateDispute } from '../../../services/api';

const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const AdminDisputeManagement = () => {
  const [messageApi, contextHolder] = message.useMessage();

  const [disputes, setDisputes] = useState([]);
  const [filteredDisputes, setFilteredDisputes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [form] = Form.useForm();

  // Search & filter states
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState(null);
  const [raisedByFilter, setRaisedByFilter] = useState(null);

  // Fetch disputes
  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetchAdminDisputes();
      setDisputes(response.data || []);
    } catch (error) {
      console.error(error);
      messageApi.error('❌ Failed to fetch disputes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Apply filters + search
  useEffect(() => {
    let data = [...disputes];

    if (searchText) {
      const lower = searchText.toLowerCase();
      data = data.filter(
        (item) =>
          item.job?.title?.toLowerCase().includes(lower) ||
          item.raised_by?.name?.toLowerCase().includes(lower) ||
          item.reason?.toLowerCase().includes(lower)
      );
    }

    if (statusFilter) {
      data = data.filter((item) => item.status === statusFilter);
    }

    if (raisedByFilter) {
      data = data.filter((item) => item.raised_by?.name === raisedByFilter);
    }

    setFilteredDisputes(data);
  }, [disputes, searchText, statusFilter, raisedByFilter]);

  // Handle update
  const handleUpdateDispute = async (values) => {
    setLoading(true);
    try {
      await updateDispute(selectedDispute.id, values);
      messageApi.success('✅ Dispute updated successfully');
      setModalVisible(false);
      form.resetFields();
      fetchData();
    } catch (error) {
      console.error(error);
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        '❌ Failed to update dispute';
      messageApi.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Collect unique users for filter
  const raisedByOptions = useMemo(() => {
    const users = disputes
      .map((d) => d.raised_by?.name)
      .filter(Boolean);
    return [...new Set(users)];
  }, [disputes]);

  // Table columns
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      align: 'center',
    },
    {
      title: 'Job Title',
      key: 'title',
      dataIndex: ['job', 'title'],
      render: (title) => title || 'N/A',
      ellipsis: true,
    },
    {
      title: 'Raised By',
      key: 'raised_by',
      render: (_, record) => record.raised_by?.name || 'N/A',
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      align: 'center',
      render: (status) => {
        const colors = {
          pending: 'orange',
          under_review: 'blue',
          resolved_with_peace: 'green',
          resolved_with_refunded: 'purple',
        };
        return (
          <Tag color={colors[status] || 'default'}>
            {status.replace(/_/g, ' ').toUpperCase()}
          </Tag>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EditOutlined />}
          onClick={() => {
            setSelectedDispute(record);
            setModalVisible(true);
            form.setFieldsValue({
              status: record.status,
              admin_notes: record.admin_notes || '',
              client_percentage: record.client_percentage || 0,
              freelancer_percentage: record.freelancer_percentage || 0,
              reason: record.reason || '',
            });
          }}
        >
          Manage
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {contextHolder}

      <Card
        bordered={false}
        style={{
          borderRadius: '16px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        }}
      >
        {/* Header with search & filters */}
        <Space
          style={{
            marginBottom: 16,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <Text strong style={{ fontSize: '20px' }}>
            ⚖️ Dispute Management
          </Text>

          <Space>
            {/* Search */}
            <Input
              placeholder="Search disputes..."
              prefix={<SearchOutlined />}
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 220 }}
            />

            {/* Status Filter */}
            <Select
              placeholder="Filter by Status"
              allowClear
              style={{ width: 180 }}
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
            >
              <Option value="pending">Pending</Option>
              <Option value="under_review">Under Review</Option>
              <Option value="resolved_with_peace">Resolved with Peace</Option>
              <Option value="resolved_with_refunded">
                Resolved with Refunded
              </Option>
            </Select>

            {/* Raised By Filter */}
            <Select
              placeholder="Filter by Raised By"
              allowClear
              style={{ width: 200 }}
              value={raisedByFilter}
              onChange={(val) => setRaisedByFilter(val)}
            >
              {raisedByOptions.map((user) => (
                <Option key={user} value={user}>
                  {user}
                </Option>
              ))}
            </Select>

            <Button
              type="default"
              icon={<ReloadOutlined />}
              onClick={fetchData}
              loading={loading}
            >
              Refresh
            </Button>
          </Space>
        </Space>

        {/* Table */}
        <Table
          bordered
          columns={columns}
          dataSource={filteredDisputes}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          rowClassName={(_, index) =>
            index % 2 === 0 ? 'table-row-light' : 'table-row-dark'
          }
        />
      </Card>

      {/* Manage Modal */}
      <Modal
        title="Manage Dispute"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={650}
        destroyOnClose
      >
        <Divider />
        <Form
          form={form}
          layout="vertical"
          onFinish={handleUpdateDispute}
          initialValues={{ status: 'pending' }}
        >
          <Form.Item
            name="status"
            label={<Text strong>Dispute Status</Text>}
            rules={[{ required: true, message: 'Please select a status' }]}
          >
            <Select placeholder="Select status">
              <Option value="pending">Pending</Option>
              <Option value="under_review">Under Review</Option>
              <Option value="resolved_with_peace">Resolved with Peace</Option>
              <Option value="resolved_with_refunded">
                Resolved with Refunded
              </Option>
            </Select>
          </Form.Item>

          {/* Refund conditional */}
          <Form.Item shouldUpdate={(prev, curr) => prev.status !== curr.status}>
            {({ getFieldValue }) =>
              getFieldValue('status') === 'resolved_with_refunded' && (
                <>
                  <Form.Item
                    name="client_percentage"
                    label={<Text strong>Client Refund %</Text>}
                    rules={[
                      { required: true, message: 'Enter client %' },
                      { type: 'number', min: 0, max: 100 },
                    ]}
                  >
                    <InputNumber
                      min={0}
                      max={100}
                      style={{ width: '100%' }}
                      formatter={(v) => `${v}%`}
                      parser={(v) => v.replace('%', '')}
                    />
                  </Form.Item>

                  <Form.Item
                    name="freelancer_percentage"
                    label={<Text strong>Freelancer Refund %</Text>}
                    rules={[
                      { required: true, message: 'Enter freelancer %' },
                      { type: 'number', min: 0, max: 100 },
                    ]}
                  >
                    <InputNumber
                      min={0}
                      max={100}
                      style={{ width: '100%' }}
                      formatter={(v) => `${v}%`}
                      parser={(v) => v.replace('%', '')}
                    />
                  </Form.Item>

                  <Form.Item
                    name="reason"
                    label={<Text strong>Refund Reason</Text>}
                    rules={[
                      { required: true, message: 'Please provide a reason' },
                      { min: 10, message: 'At least 10 characters' },
                    ]}
                  >
                    <TextArea
                      rows={3}
                      placeholder="Explain the refund decision"
                    />
                  </Form.Item>
                </>
              )
            }
          </Form.Item>

          <Form.Item
            name="admin_notes"
            label={<Text strong>Admin Notes</Text>}
            rules={[{ min: 10, message: 'Notes must be at least 10 characters' }]}
          >
            <TextArea rows={3} placeholder="Add notes about this dispute" />
          </Form.Item>

          <Divider />

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              size="large"
            >
              Update Dispute
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminDisputeManagement;
