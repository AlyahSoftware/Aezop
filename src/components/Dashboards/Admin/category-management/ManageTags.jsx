import React, { useState, useEffect, useCallback } from 'react';
import { 
  Table, 
  Button, 
  Modal, 
  Form, 
  Input, 
  Switch, 
  Space, 
  Popconfirm, 
  message, 
  Tag as AntTag,
  Row,
  Col,
  Card,
  Statistic,
  Typography,
  Flex,
  Grid,
  Alert
} from 'antd';
import { 
  EditOutlined, 
  DeleteOutlined, 
  PlusOutlined, 
  SearchOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import debounce from 'lodash.debounce';
import axios from "../../../../api/axiosConfig.js";

const { Column } = Table;
const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const generateSlug = (str) => {
  if (!str) return '';
  return str
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

const ManageTags = () => {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
    showSizeChanger: true,
    pageSizeOptions: ['10', '20', '50', '100'],
    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} tags`,
  });
  const [searchText, setSearchText] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTag, setEditingTag] = useState(null);
  const [form] = Form.useForm();
  const [sortField, setSortField] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('descend');
  const [stats, setStats] = useState({
    totalTags: 0,
    activeTags: 0,
    inactiveTags: 0,
    popularTag: ''
  });
  const [successMessage, setSuccessMessage] = useState(null);
  
  const screens = useBreakpoint();

  const fetchTags = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await axios.get('/tags', {
        params: {
          page: params.page || pagination.current,
          pageSize: params.pageSize || pagination.pageSize,
          search: params.search !== undefined ? params.search : searchText,
          sortField: params.sortField || sortField,
          sortOrder: sortOrder === 'ascend' ? 'asc' : 'desc',
        },
      });
      
      setTags(data.data);
      setPagination(prev => ({
        ...prev,
        total: data.meta.total,
        current: params.page || prev.current,
        pageSize: params.pageSize || prev.pageSize,
      }));
      setStats({
        totalTags: data.stats.total,
        activeTags: data.stats.active,
        inactiveTags: data.stats.total - data.stats.active,
        popularTag: data.stats.popularTag || 'N/A'
      });
    } catch (err) {
      message.error('Failed to fetch tags');
      console.error('Fetch tags error:', err);
    } finally {
      setLoading(false);
    }
  }, [pagination.current, pagination.pageSize, searchText, sortField, sortOrder]);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleTableChange = (newPagination, filters, sorter) => {
    const params = {
      page: newPagination.current,
      pageSize: newPagination.pageSize,
    };
    
    if (sorter.field) {
      params.sortField = sorter.field;
      setSortField(sorter.field);
      setSortOrder(sorter.order);
    }
    
    setPagination(newPagination);
    fetchTags(params);
  };

  const handleSearch = debounce((value) => {
    setSearchText(value);
    fetchTags({ search: value, page: 1 });
  }, 500);

  const showModal = (tag = null) => {
    setEditingTag(tag);
    form.resetFields();
    if (tag) {
      form.setFieldsValue({
        name: tag.name,
        slug: tag.slug,
        status: tag.status,
      });
    } else {
      form.setFieldsValue({
        name: '',
        slug: '',
        status: true,
      });
    }
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      
      if (editingTag) {
        await axios.put(`/tags/${editingTag.id}`, values);
        setSuccessMessage('Tag updated successfully');
      } else {
        await axios.post('/tags', values);
        setSuccessMessage('Tag created successfully');
      }
      
      setIsModalVisible(false);
      fetchTags();
    } catch (err) {
      if (err.response?.status === 422) {
        const errors = err.response.data.errors;
        let errorMessages = [];
        for (const field in errors) {
          errorMessages.push(...errors[field]);
        }
        message.error(errorMessages.join(', '));
      } else {
        message.error(err.response?.data?.message || 'Operation failed');
      }
      console.error('Submit error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.patch(`/tags/${id}/status`, { status });
      setSuccessMessage('Tag status updated successfully');
      fetchTags();
    } catch (err) {
      message.error('Failed to update status');
      console.error('Status change error:', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/tags/${id}`);
      setSuccessMessage('Tag deleted successfully');
      
      const newPage = tags.length === 1 && pagination.current > 1 
        ? pagination.current - 1 
        : pagination.current;
      
      fetchTags({ page: newPage });
    } catch (err) {
      message.error('Failed to delete tag');
      console.error('Delete error:', err);
    }
  };

  const handleNameChange = (e) => {
    const name = e.target.value;
    form.setFieldsValue({
      name,
      slug: generateSlug(name),
    });
  };

  return (
    <div className="manage-tags-container" style={{ padding: screens.xs ? '16px' : '24px' }}>
      {successMessage && (
        <Alert
          message={successMessage}
          type="success"
          showIcon
          icon={<CheckCircleOutlined />}
          closable
          style={{ marginBottom: 24 }}
          onClose={() => setSuccessMessage(null)}
        />
      )}
      
      <Flex justify="space-between" align="center" style={{ marginBottom: 24 }} wrap="wrap" gap="middle">
        <Title 
          level={2} 
          style={{ 
            margin: 0,
            fontSize: screens.xs ? '20px' : '24px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: screens.xs ? '200px' : 'none'
          }}
        >
          Manage Tags
        </Title>
        <Space size="middle" style={{ marginTop: screens.xs ? '16px' : 0 }}>
          <Input
            placeholder="Search tags..."
            prefix={<SearchOutlined />}
            allowClear
            onChange={(e) => handleSearch(e.target.value)}
            style={{ width: screens.xs ? '180px' : '250px' }}
          />
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={() => showModal()}
            size={screens.xs ? 'small' : 'middle'}
          >
            {screens.xs ? 'Add' : 'Add Tag'}
          </Button>
        </Space>
      </Flex>
      
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false}>
            <Statistic 
              title="Total Tags" 
              value={stats.totalTags} 
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false}>
            <Statistic 
              title="Active Tags" 
              value={stats.activeTags} 
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false}>
            <Statistic 
              title="Inactive Tags" 
              value={stats.inactiveTags} 
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false}>
            <Statistic 
              title="Popular Tag" 
              value={stats.popularTag}
              formatter={value => (
                <Text ellipsis style={{ maxWidth: '100%' }}>{value}</Text>
              )}
            />
          </Card>
        </Col>
      </Row>
      
      <Table
        dataSource={tags}
        rowKey="id"
        loading={loading}
        pagination={pagination}
        onChange={handleTableChange}
        scroll={{ x: true }}
        size={screens.xs ? 'small' : 'middle'}
      >
        <Column 
          title="Name" 
          dataIndex="name" 
          key="name"
          sorter
          ellipsis
        />
        <Column 
          title="Slug" 
          dataIndex="slug" 
          key="slug"
          ellipsis
        />
        <Column
          title="Status"
          dataIndex="status"
          key="status"
          render={(status, record) => (
            <Switch
              checked={status}
              onChange={(checked) => handleStatusChange(record.id, checked)}
              checkedChildren="Active"
              unCheckedChildren="Inactive"
              size={screens.xs ? 'small' : 'default'}
            />
          )}
        />
        <Column
          title="Created At"
          dataIndex="created_at"
          key="created_at"
          render={(date) => new Date(date).toLocaleString()}
          sorter
          responsive={['md']}
        />
        <Column
          title="Actions"
          key="actions"
          fixed="right"
          width={screens.xs ? 100 : 150}
          render={(_, record) => (
            <Space size="small">
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => showModal(record)}
                size={screens.xs ? 'small' : 'middle'}
              />
              <Popconfirm
                title="Delete this tag?"
                onConfirm={() => handleDelete(record.id)}
                okText="Yes"
                cancelText="No"
              >
                <Button 
                  type="text" 
                  danger 
                  icon={<DeleteOutlined />} 
                  size={screens.xs ? 'small' : 'middle'}
                />
              </Popconfirm>
            </Space>
          )}
        />
      </Table>
      
      <Modal
        title={editingTag ? 'Edit Tag' : 'Create Tag'}
        visible={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={screens.xs ? '90%' : '50%'}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="Tag Name"
            rules={[
              { required: true, message: 'Please input the tag name!' },
              { max: 50, message: 'Tag name cannot exceed 50 characters' },
            ]}
          >
            <Input 
              placeholder="e.g. Web Design" 
              onChange={handleNameChange}
              size={screens.xs ? 'small' : 'middle'}
            />
          </Form.Item>
          
          <Form.Item
            name="slug"
            label="Slug"
            rules={[
              { required: true, message: 'Slug is required!' },
              {
                pattern: /^[a-z0-9-]+$/,
                message: 'Slug can only contain lowercase letters, numbers and hyphens',
              },
            ]}
          >
            <Input 
              placeholder="e.g. web-design" 
              size={screens.xs ? 'small' : 'middle'}
            />
          </Form.Item>
          
          <Form.Item
            name="status"
            label="Status"
            valuePropName="checked"
          >
            <Switch 
              checkedChildren="Active" 
              unCheckedChildren="Inactive" 
              size={screens.xs ? 'small' : 'default'}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ManageTags;