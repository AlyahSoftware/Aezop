import React, { useState, useEffect } from 'react';
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Space,
  Table,
  Tag,
  message,
  Select,
  Popconfirm,
  Divider,
  Alert
} from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  SearchOutlined,
  LinkOutlined
} from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;

const ManageExtras = () => {
  const [form] = Form.useForm();
  const [extras, setExtras] = useState([]);
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentExtra, setCurrentExtra] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [selectedGig, setSelectedGig] = useState('all');

  const columns = [
    {
      title: 'Gig',
      dataIndex: 'gig_title',
      key: 'gig_title',
      render: (text, record) => (
        <span>
          {text} <Tag color="blue">ID: {record.gig_id}</Tag>
        </span>
      ),
    },
    {
      title: 'Add-on Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price) => `$${price.toFixed(2)}`,
      sorter: (a, b) => a.price - b.price,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Are you sure to delete this add-on?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  useEffect(() => {
    fetchExtras();
    fetchGigs();
  }, []);

  const fetchExtras = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/gig-extras');
      setExtras(response.data);
    } catch (error) {
      message.error('Failed to fetch add-ons');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGigs = async () => {
    try {
      const response = await axios.get('/api/gigs');
      setGigs(response.data);
    } catch (error) {
      message.error('Failed to fetch gigs');
      console.error(error);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (editMode) {
        await axios.put(`/api/gig-extras/${currentExtra.id}`, values);
        message.success('Add-on updated successfully');
      } else {
        await axios.post('/api/gig-extras', values);
        message.success('Add-on created successfully');
      }

      form.resetFields();
      setVisible(false);
      fetchExtras();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to save add-on');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (extra) => {
    form.setFieldsValue({
      gig_id: extra.gig_id,
      name: extra.name,
      description: extra.description,
      price: extra.price,
    });
    setCurrentExtra(extra);
    setEditMode(true);
    setVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/gig-extras/${id}`);
      message.success('Add-on deleted successfully');
      fetchExtras();
    } catch (error) {
      if (error.response?.status === 409) {
        message.error('Cannot delete - this add-on is linked to existing orders');
      } else {
        message.error('Failed to delete add-on');
      }
      console.error(error);
    }
  };

  const filteredExtras = extras.filter((extra) => {
    const matchesSearch = extra.name.toLowerCase().includes(searchText.toLowerCase()) ||
      extra.description.toLowerCase().includes(searchText.toLowerCase());
    
    const matchesGig = selectedGig === 'all' || extra.gig_id.toString() === selectedGig;
    
    return matchesSearch && matchesGig;
  });

  return (
    <div className="manage-extras">
      <Card
        title="Manage Gig Add-ons"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              form.resetFields();
              setEditMode(false);
              setCurrentExtra(null);
              setVisible(true);
            }}
          >
            Add New Add-on
          </Button>
        }
      >
        <Alert
          message="Add-ons will appear as optional extras during checkout"
          type="info"
          showIcon
          style={{ marginBottom: 20 }}
        />

        <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
          <Col xs={24} sm={12} md={10}>
            <Input
              placeholder="Search add-ons..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={10}>
            <Select
              style={{ width: '100%' }}
              value={selectedGig}
              onChange={setSelectedGig}
              placeholder="Filter by gig"
              allowClear
            >
              <Option value="all">All Gigs</Option>
              {gigs.map((gig) => (
                <Option key={gig.id} value={gig.id.toString()}>
                  {gig.title}
                </Option>
              ))}
            </Select>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={filteredExtras}
          rowKey="id"
          loading={loading}
          scroll={{ x: true }}
        />
      </Card>

      <Modal
        title={editMode ? 'Edit Add-on' : 'Add New Add-on'}
        visible={visible}
        onOk={handleSubmit}
        confirmLoading={loading}
        onCancel={() => setVisible(false)}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="gig_id"
            label="Associated Gig"
            rules={[{ required: true, message: 'Please select a gig' }]}
          >
            <Select
              showSearch
              placeholder="Select a gig"
              optionFilterProp="children"
              filterOption={(input, option) =>
                option.children.toLowerCase().includes(input.toLowerCase())
              }
            >
              {gigs.map((gig) => (
                <Option key={gig.id} value={gig.id}>
                  {gig.title}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Divider orientation="left">Add-on Details</Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="Add-on Name"
                rules={[{ required: true, message: 'Please enter add-on name' }]}
              >
                <Input placeholder="e.g., Extra revisions, Priority delivery" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="price"
                label="Price"
                rules={[{ required: true, message: 'Please enter price' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  step={0.01}
                  formatter={(value) => `$ ${value}`}
                  parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                  placeholder="0.00"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Please enter description' }]}
          >
            <Input.TextArea
              rows={3}
              placeholder="Describe what this add-on includes"
              maxLength={200}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ManageExtras;