import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Button, 
  Modal, 
  Form, 
  Input, 
  InputNumber, 
  Select, 
  message, 
  Card, 
  Row, 
  Col,
  Tag,
  Divider 
} from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import axios from 'axios';

const { TextArea } = Input;
const { Option } = Select;

const ManagePackages = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [currentPackage, setCurrentPackage] = useState(null);
  const [form] = Form.useForm();
  const [gigFilter, setGigFilter] = useState('');
  const [freelancerFilter, setFreelancerFilter] = useState('');
  const [gigsList, setGigsList] = useState([]);
  const [freelancersList, setFreelancersList] = useState([]);

  useEffect(() => {
    fetchPackages();
    fetchGigs();
    fetchFreelancers();
  }, []);

  const fetchPackages = async (gigId = '', freelancerId = '') => {
    setLoading(true);
    try {
      const params = {};
      if (gigId) params.gig_id = gigId;
      if (freelancerId) params.freelancer_id = freelancerId;
      const response = await axios.get('/api/packages', { params });
      setPackages(response.data);
    } catch {
      message.error('Failed to fetch packages');
    } finally {
      setLoading(false);
    }
  };

  const fetchGigs = async () => {
    try {
      const response = await axios.get('/api/gigs');
      setGigsList(response.data);
    } catch {
      message.error('Failed to fetch gigs list');
    }
  };

  const fetchFreelancers = async () => {
    try {
      const response = await axios.get('/api/freelancers');
      setFreelancersList(response.data);
    } catch {
      message.error('Failed to fetch freelancers list');
    }
  };

  const handleEdit = (pkg) => {
    setCurrentPackage(pkg);
    form.setFieldsValue({
      title: pkg.title,
      description: pkg.description,
      delivery_days: pkg.delivery_days,
      revisions: pkg.revisions,
      price: pkg.price,
    });
    setVisible(true);
  };

  const handleCreate = () => {
    setCurrentPackage(null);
    form.resetFields();
    setVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/packages/${id}`);
      message.success('Package deactivated successfully');
      fetchPackages();
    } catch {
      message.error('Failed to deactivate package');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (currentPackage) {
        await axios.put(`/api/packages/${currentPackage.id}`, values);
        message.success('Package updated successfully');
      } else {
        await axios.post('/api/packages', values);
        message.success('Package created successfully');
      }
      setVisible(false);
      fetchPackages();
    } catch {
      message.error('Error submitting form');
    }
  };

  const handleFilter = () => {
    fetchPackages(gigFilter, freelancerFilter);
  };

  const handleResetFilters = () => {
    setGigFilter('');
    setFreelancerFilter('');
    fetchPackages();
  };

  const columns = [
    {
      title: 'Package Name',
      dataIndex: 'title',
      key: 'title',
      render: (text) => <Tag color={getTagColor(text)}>{text}</Tag>,
    },
    {
      title: 'Gig ID',
      dataIndex: 'gig_id',
      key: 'gig_id',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Delivery Days',
      dataIndex: 'delivery_days',
      key: 'delivery_days',
      render: (days) => `${days} days`,
    },
    {
      title: 'Revisions',
      dataIndex: 'revisions',
      key: 'revisions',
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price) => `$${price.toFixed(2)}`,
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      key: 'is_active',
      render: (isActive) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'Active' : 'Inactive'}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            onClick={() => handleEdit(record)}
          />
          <Button 
            type="link" 
            icon={<DeleteOutlined />} 
            onClick={() => handleDelete(record.id)}
            danger
          />
        </div>
      ),
    },
  ];

  const getTagColor = (title) => {
    switch (title.toLowerCase()) {
      case 'basic': return 'blue';
      case 'standard': return 'green';
      case 'premium': return 'gold';
      default: return 'gray';
    }
  };

  return (
    <div>
      <Card title="Manage Packages">
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={8}>
            <Select
              placeholder="Filter by Gig"
              style={{ width: '100%' }}
              value={gigFilter}
              onChange={setGigFilter}
              allowClear
            >
              {gigsList.map(gig => (
                <Option key={gig.id} value={gig.id}>
                  {gig.title} (ID: {gig.id})
                </Option>
              ))}
            </Select>
          </Col>
          <Col span={8}>
            <Select
              placeholder="Filter by Freelancer"
              style={{ width: '100%' }}
              value={freelancerFilter}
              onChange={setFreelancerFilter}
              allowClear
            >
              {freelancersList.map(freelancer => (
                <Option key={freelancer.id} value={freelancer.id}>
                  {freelancer.name} (ID: {freelancer.id})
                </Option>
              ))}
            </Select>
          </Col>
          <Col span={8}>
            <Button type="primary" onClick={handleFilter} style={{ marginRight: 8 }}>
              Apply Filters
            </Button>
            <Button onClick={handleResetFilters}>
              Reset
            </Button>
          </Col>
        </Row>

        <Divider />

        <div style={{ marginBottom: 16 }}>
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={handleCreate}
          >
            Add New Package
          </Button>
        </div>

        <Table 
          columns={columns} 
          dataSource={packages} 
          rowKey="id" 
          loading={loading}
          scroll={{ x: true }}
        />
      </Card>

      <Modal
        title={currentPackage ? 'Edit Package' : 'Create New Package'}
        visible={visible}
        onOk={handleSubmit}
        onCancel={() => setVisible(false)}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="title"
                label="Package Tier"
                rules={[{ required: true, message: 'Please select package tier' }]}
              >
                <Select placeholder="Select package tier">
                  <Option value="Basic">Basic</Option>
                  <Option value="Standard">Standard</Option>
                  <Option value="Premium">Premium</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="gig_id"
                label="Gig ID"
                rules={[{ required: true, message: 'Please input gig ID' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  placeholder="Enter gig ID" 
                  min={1}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Please input package description' }]}
          >
            <TextArea rows={4} placeholder="Enter package details" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="delivery_days"
                label="Delivery Days"
                rules={[{ required: true, message: 'Please input delivery days' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  placeholder="Days" 
                  min={1} 
                  max={30}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="revisions"
                label="Number of Revisions"
                rules={[{ required: true, message: 'Please input number of revisions' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  placeholder="Revisions" 
                  min={0} 
                  max={10}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="price"
                label="Price ($)"
                rules={[
                  { required: true, message: 'Please input price' },
                  { 
                    validator: (_, value) => 
                      value >= 5 && value <= 995 ? 
                      Promise.resolve() : 
                      Promise.reject('Price must be between $5 and $995')
                  }
                ]}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  placeholder="Price" 
                  min={5} 
                  max={995}
                  step={0.01}
                  formatter={value => `$ ${value}`}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default ManagePackages;
