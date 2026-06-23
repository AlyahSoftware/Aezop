// components/WorkshopRegistrationsList.jsx
import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Row,
  Col,
  Tag,
  Button,
  Input,
  Select,
  DatePicker,
  Modal,
  Form,
  message,
  Space,
  Statistic,
  Divider,
  Alert,
  Popconfirm,
  Tooltip,
  Badge,
  Checkbox
} from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  ExportOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  CalendarOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  DownloadOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import axios from "../../api/axiosConfig";
import moment from 'moment';
import './WorkshopRegistrationsList.css';

const { Option } = Select;
const { RangePicker } = DatePicker;
const { TextArea } = Input;

const WorkshopRegistrationsList = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [workshops, setWorkshops] = useState([]);
  const [selectedWorkshop, setSelectedWorkshop] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    participantType: '',
    dateRange: []
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [form] = Form.useForm();
  const [stats, setStats] = useState({
    total: 0,
    confirmed: 0,
    pending: 0,
    cancelled: 0
  });

  const statusColors = {
    confirmed: 'green',
    pending: 'orange',
    cancelled: 'red',
    waitlisted: 'blue'
  };

  const participantTypeColors = {
    'Freelancer': 'blue',
    'Client/Business Owner': 'purple',
    'Professional': 'cyan',
    'Youth/Student': 'green',
    'Job Seeker': 'orange',
    'Entrepreneur': 'red',
    'Other': 'default'
  };

  useEffect(() => {
    fetchWorkshops();
  }, []);

  useEffect(() => {
    if (workshops.length > 0) {
      setSelectedWorkshop(workshops[0]?.id);
    }
  }, [workshops]);

  useEffect(() => {
    if (selectedWorkshop) {
      fetchRegistrations();
      fetchStats();
    }
  }, [selectedWorkshop, filters, pagination.current, pagination.pageSize]);

  const fetchWorkshops = async () => {
    try {
      const response = await axios.get('/admin/workshops');
      if (response.data.success) {
        setWorkshops(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching workshops:', error);
      message.error('Failed to load workshops');
    }
  };

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const params = {
        workshop_id: selectedWorkshop,
        page: pagination.current,
        limit: pagination.pageSize,
        search: filters.search,
        status: filters.status,
        participant_type: filters.participantType,
        start_date: filters.dateRange?.[0]?.format('YYYY-MM-DD'),
        end_date: filters.dateRange?.[1]?.format('YYYY-MM-DD')
      };

      const response = await axios.get('/admin/workshop-registrations', { params });
      if (response.data.success) {
        setRegistrations(response.data.data);
        setPagination(prev => ({
          ...prev,
          total: response.data.meta?.total || 0
        }));
      }
    } catch (error) {
      console.error('Error fetching registrations:', error);
      message.error('Failed to load registrations');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`/admin/workshop-registrations/stats?workshop_id=${selectedWorkshop}`);
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = (value) => {
    setFilters(prev => ({ ...prev, search: value }));
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  const handleTableChange = (newPagination) => {
    setPagination(newPagination);
  };

  const viewRegistration = (registration) => {
    setSelectedRegistration(registration);
    setViewModalVisible(true);
  };

  const editRegistration = (registration) => {
    setSelectedRegistration(registration);
    form.setFieldsValue({
      ...registration,
      workshop_id: selectedWorkshop
    });
    setEditModalVisible(true);
  };

  const updateRegistration = async (values) => {
    try {
      const response = await axios.put(
        `/admin/workshop-registrations/${selectedRegistration.id}`,
        values
      );
      
      if (response.data.success) {
        message.success('Registration updated successfully');
        setEditModalVisible(false);
        fetchRegistrations();
        fetchStats();
      }
    } catch (error) {
      console.error('Error updating registration:', error);
      message.error('Failed to update registration');
    }
  };

  const deleteRegistration = async (id) => {
    try {
      const response = await axios.delete(`/admin/workshop-registrations/${id}`);
      if (response.data.success) {
        message.success('Registration deleted successfully');
        fetchRegistrations();
        fetchStats();
      }
    } catch (error) {
      console.error('Error deleting registration:', error);
      message.error('Failed to delete registration');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await axios.patch(`/admin/workshop-registrations/${id}/status`, { status });
      if (response.data.success) {
        message.success(`Registration ${status} successfully`);
        fetchRegistrations();
        fetchStats();
      }
    } catch (error) {
      console.error('Error updating status:', error);
      message.error('Failed to update status');
    }
  };

  const exportToCSV = async () => {
    try {
      const response = await axios.get('/admin/workshop-registrations/export', {
        params: {
          workshop_id: selectedWorkshop,
          ...filters
        },
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `workshop-registrations-${moment().format('YYYY-MM-DD')}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      message.success('Export started successfully');
    } catch (error) {
      console.error('Error exporting data:', error);
      message.error('Failed to export data');
    }
  };

  const columns = [
    {
      title: 'Registration Code',
      dataIndex: 'registration_code',
      key: 'registration_code',
      width: 150,
      render: (code) => <Tag color="blue">{code}</Tag>
    },
    {
      title: 'Participant',
      dataIndex: 'full_name',
      key: 'full_name',
      width: 200,
      render: (name, record) => (
        <div>
          <div className="participant-name">{name}</div>
          <div className="participant-email">{record.email}</div>
        </div>
      )
    },
    {
      title: 'Contact',
      dataIndex: 'phone',
      key: 'phone',
      width: 150,
      render: (phone) => phone || 'N/A'
    },
    {
      title: 'Type',
      dataIndex: 'participant_type',
      key: 'participant_type',
      width: 150,
      render: (type) => (
        <Tag color={participantTypeColors[type] || 'default'}>
          {type}
        </Tag>
      )
    },
    {
      title: 'Organization',
      dataIndex: 'organization',
      key: 'organization',
      width: 180,
      render: (org) => org || 'N/A'
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => (
        <Badge 
          status={statusColors[status] || 'default'} 
          text={status?.toUpperCase()}
        />
      )
    },
    {
      title: 'Registration Date',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      render: (date) => moment(date).format('MMM DD, YYYY')
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View Details">
            <Button 
              type="link" 
              icon={<EyeOutlined />} 
              onClick={() => viewRegistration(record)}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button 
              type="link" 
              icon={<EditOutlined />} 
              onClick={() => editRegistration(record)}
            />
          </Tooltip>
          {record.status === 'pending' && (
            <Tooltip title="Confirm">
              <Button 
                type="link" 
                icon={<CheckCircleOutlined />}
                onClick={() => updateStatus(record.id, 'confirmed')}
              />
            </Tooltip>
          )}
          {record.status === 'confirmed' && (
            <Tooltip title="Cancel">
              <Popconfirm
                title="Cancel this registration?"
                onConfirm={() => updateStatus(record.id, 'cancelled')}
                okText="Yes"
                cancelText="No"
              >
                <Button type="link" icon={<CloseCircleOutlined />} />
              </Popconfirm>
            </Tooltip>
          )}
          <Tooltip title="Delete">
            <Popconfirm
              title="Delete this registration?"
              description="This action cannot be undone."
              onConfirm={() => deleteRegistration(record.id)}
              okText="Yes"
              cancelText="No"
              okType="danger"
            >
              <Button type="link" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ];

  return (
    <div className="workshop-registrations-page">
      <div className="page-header">
        <h1>Workshop Registrations</h1>
        <p>Manage and view all workshop participant registrations</p>
      </div>

      {/* Workshop Selection */}
      <Card className="workshop-selector">
        <Row gutter={16} align="middle">
          <Col xs={24} md={12}>
            <div className="workshop-select">
              <label>Select Workshop:</label>
              <Select
                value={selectedWorkshop}
                onChange={setSelectedWorkshop}
                style={{ width: '100%', marginTop: 8 }}
                size="large"
              >
                {workshops.map(workshop => (
                  <Option key={workshop.id} value={workshop.id}>
                    {workshop.title} ({moment(workshop.datetime).format('MMM DD, YYYY')})
                  </Option>
                ))}
              </Select>
            </div>
          </Col>
          <Col xs={24} md={12}>
            {selectedWorkshop && workshops.find(w => w.id === selectedWorkshop) && (
              <div className="workshop-info">
                <h3>{workshops.find(w => w.id === selectedWorkshop)?.theme}</h3>
                <p>
                  <CalendarOutlined /> {moment(workshops.find(w => w.id === selectedWorkshop)?.datetime).format('MMMM DD, YYYY [at] h:mm A')}
                </p>
                <p>
                  <TeamOutlined /> {workshops.find(w => w.id === selectedWorkshop)?.registrations_count || 0} registered
                </p>
              </div>
            )}
          </Col>
        </Row>
      </Card>

      {/* Statistics */}
      {selectedWorkshop && (
        <Row gutter={16} className="stats-row">
          <Col xs={24} sm={6}>
            <Card>
              <Statistic
                title="Total Registrations"
                value={stats.total}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card>
              <Statistic
                title="Confirmed"
                value={stats.confirmed}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card>
              <Statistic
                title="Pending"
                value={stats.pending}
                prefix={<SyncOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card>
              <Statistic
                title="Cancelled"
                value={stats.cancelled}
                prefix={<CloseCircleOutlined />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Filters and Actions */}
      <Card className="filters-card">
        <Row gutter={16} align="middle">
          <Col xs={24} md={8}>
            <Input
              placeholder="Search by name, email, or code..."
              prefix={<SearchOutlined />}
              value={filters.search}
              onChange={(e) => handleSearch(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={12} md={4}>
            <Select
              placeholder="Status"
              value={filters.status}
              onChange={(value) => handleFilterChange('status', value)}
              style={{ width: '100%' }}
              allowClear
            >
              <Option value="confirmed">Confirmed</Option>
              <Option value="pending">Pending</Option>
              <Option value="cancelled">Cancelled</Option>
              <Option value="waitlisted">Waitlisted</Option>
            </Select>
          </Col>
          <Col xs={12} md={4}>
            <Select
              placeholder="Participant Type"
              value={filters.participantType}
              onChange={(value) => handleFilterChange('participantType', value)}
              style={{ width: '100%' }}
              allowClear
            >
              <Option value="Freelancer">Freelancer</Option>
              <Option value="Client/Business Owner">Client/Business Owner</Option>
              <Option value="Professional">Professional</Option>
              <Option value="Youth/Student">Youth/Student</Option>
              <Option value="Job Seeker">Job Seeker</Option>
              <Option value="Entrepreneur">Entrepreneur</Option>
              <Option value="Other">Other</Option>
            </Select>
          </Col>
          <Col xs={24} md={6}>
            <RangePicker
              style={{ width: '100%' }}
              onChange={(dates) => handleFilterChange('dateRange', dates)}
              value={filters.dateRange}
            />
          </Col>
          <Col xs={24} md={2}>
            <Space>
              <Tooltip title="Refresh">
                <Button 
                  icon={<ReloadOutlined />} 
                  onClick={fetchRegistrations}
                  loading={loading}
                />
              </Tooltip>
              <Tooltip title="Export to CSV">
                <Button 
                  icon={<DownloadOutlined />} 
                  onClick={exportToCSV}
                  disabled={registrations.length === 0}
                />
              </Tooltip>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Registrations Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={registrations}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `Showing ${range[0]}-${range[1]} of ${total} registrations`
          }}
          onChange={handleTableChange}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* View Registration Modal */}
      <Modal
        title="Registration Details"
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setViewModalVisible(false)}>
            Close
          </Button>,
          <Button 
            key="edit" 
            type="primary" 
            onClick={() => {
              setViewModalVisible(false);
              editRegistration(selectedRegistration);
            }}
          >
            Edit
          </Button>
        ]}
        width={600}
      >
        {selectedRegistration && (
          <div className="registration-details">
            <Row gutter={16}>
              <Col span={12}>
                <div className="detail-item">
                  <label>Registration Code:</label>
                  <Tag color="blue">{selectedRegistration.registration_code}</Tag>
                </div>
                <div className="detail-item">
                  <label>Full Name:</label>
                  <span>{selectedRegistration.full_name}</span>
                </div>
                <div className="detail-item">
                  <label>Email:</label>
                  <span>{selectedRegistration.email}</span>
                </div>
                <div className="detail-item">
                  <label>Phone:</label>
                  <span>{selectedRegistration.phone || 'N/A'}</span>
                </div>
              </Col>
              <Col span={12}>
                <div className="detail-item">
                  <label>Status:</label>
                  <Badge 
                    status={statusColors[selectedRegistration.status]} 
                    text={selectedRegistration.status?.toUpperCase()}
                  />
                </div>
                <div className="detail-item">
                  <label>Participant Type:</label>
                  <Tag color={participantTypeColors[selectedRegistration.participant_type]}>
                    {selectedRegistration.participant_type}
                  </Tag>
                </div>
                <div className="detail-item">
                  <label>Organization:</label>
                  <span>{selectedRegistration.organization || 'N/A'}</span>
                </div>
                <div className="detail-item">
                  <label>Registration Date:</label>
                  <span>{moment(selectedRegistration.created_at).format('MMM DD, YYYY HH:mm')}</span>
                </div>
              </Col>
            </Row>
            <Divider />
            <div className="detail-item">
              <label>Profession:</label>
              <span>{selectedRegistration.profession || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <label>Heard About From:</label>
              <span>{selectedRegistration.heard_about || 'N/A'}</span>
            </div>
            {selectedRegistration.expectations && (
              <div className="detail-item">
                <label>Expectations:</label>
                <p>{selectedRegistration.expectations}</p>
              </div>
            )}
            <div className="detail-item">
              <label>Newsletter Opt-in:</label>
              <span>{selectedRegistration.newsletter_optin ? 'Yes' : 'No'}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Registration Modal */}
      <Modal
        title="Edit Registration"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={updateRegistration}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="full_name" label="Full Name" rules={[{ required: true }]}>
                <Input prefix={<UserOutlined />} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
                <Input prefix={<MailOutlined />} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="phone" label="Phone">
                <Input prefix={<PhoneOutlined />} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="organization" label="Organization">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="profession" label="Profession">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="participant_type" label="Participant Type" rules={[{ required: true }]}>
                <Select>
                  <Option value="Freelancer">Freelancer</Option>
                  <Option value="Client/Business Owner">Client/Business Owner</Option>
                  <Option value="Professional">Professional</Option>
                  <Option value="Youth/Student">Youth/Student</Option>
                  <Option value="Job Seeker">Job Seeker</Option>
                  <Option value="Entrepreneur">Entrepreneur</Option>
                  <Option value="Other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="status" label="Status" rules={[{ required: true }]}>
                <Select>
                  <Option value="pending">Pending</Option>
                  <Option value="confirmed">Confirmed</Option>
                  <Option value="cancelled">Cancelled</Option>
                  <Option value="waitlisted">Waitlisted</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="heard_about" label="Heard About From">
                <Select>
                  <Option value="Social Media">Social Media</Option>
                  <Option value="Friend/Colleague">Friend/Colleague</Option>
                  <Option value="Email Newsletter">Email Newsletter</Option>
                  <Option value="Aezop Platform">Aezop Platform</Option>
                  <Option value="University/College">University/College</Option>
                  <Option value="Professional Network">Professional Network</Option>
                  <Option value="Other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="expectations" label="Expectations">
            <TextArea rows={3} />
          </Form.Item>
          <Form.Item name="newsletter_optin" valuePropName="checked">
            <Checkbox>Subscribe to newsletter</Checkbox>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Update Registration
              </Button>
              <Button onClick={() => setEditModalVisible(false)}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default WorkshopRegistrationsList;