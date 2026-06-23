import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  message,
  Card,
  Row,
  Col,
  Switch,
  Tooltip,
  Typography,
  Alert,
  Popconfirm
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckOutlined,
  CloseOutlined
} from '@ant-design/icons';
import axios from "../../../../api/axiosConfig.js";
import { fetchCsrfToken } from '../../../../services/api';
import debounce from 'lodash.debounce';

const { Option } = Select;
const { Text } = Typography;

const ManageSkills = () => {
  const [form] = Form.useForm();
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filteredSubcategories, setFilteredSubcategories] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [subcategoryFilter, setSubcategoryFilter] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [actionAlert, setActionAlert] = useState({
    visible: false,
    message: '',
    type: 'success'
  });

  const showAlert = (message, type = 'success') => {
    setActionAlert({
      visible: true,
      message,
      type
    });
    setTimeout(() => {
      setActionAlert(prev => ({ ...prev, visible: false }));
    }, 5000);
  };

  const generateSlug = (str) => {
    if (!str) return '';
    return str
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  };

  const handleNameChange = (e) => {
    const slug = generateSlug(e.target.value);
    form.setFieldsValue({
      slug: slug
    });
  };

  const debouncedFetchSkills = useCallback(
    debounce((params) => {
      console.log('Fetching skills with params:', params);
      setLoading(true);
      axios
        .get('/admin/skills', { params })
        .then((response) => {
          console.log('Skills fetched successfully:', response.data);
          setSkills(response.data.data);
          setPagination(prev => ({
            ...prev,
            total: response.data.total,
            current: response.data.current_page,
            pageSize: response.data.per_page,
          }));
        })
        .catch((err) => {
          console.error('Error fetching skills:', err.response?.data || err.message);
          message.error('Failed to load skills data');
        })
        .finally(() => {
          setLoading(false);
        });
    }, 800), // Increased to 800ms
    []
  );

  const fetchSkills = useCallback(
    (params = {}) => {
      const queryParams = {
        page: params.page || pagination.current,
        per_page: params.per_page || pagination.pageSize,
        search: params.search !== undefined ? params.search : searchText,
        category_id: params.category_id !== undefined ? params.category_id : categoryFilter,
        subcategory_id: params.subcategory_id !== undefined ? params.subcategory_id : subcategoryFilter,
      };
      debouncedFetchSkills(queryParams);
    },
    [pagination.current, pagination.pageSize, searchText, categoryFilter, subcategoryFilter, debouncedFetchSkills]
  );

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/categories/root');
      setCategories(response.data);
    } catch (err) {
      console.error('Error fetching categories:', err);
      message.error('Failed to load categories');
    }
  };

  // MODIFIED fetchSubcategories function to robustly handle categoryId and state
  const fetchSubcategories = async (categoryId) => {
    if (!categoryId) {
      setFilteredSubcategories([]);
      return [];
    }
    try {
      const response = await axios.get(`/categories/sub?parent_id=${categoryId}`);
      
      const parentId = typeof categoryId === 'string' ? parseInt(categoryId, 10) : categoryId;

      const processedSubCategories = Array.isArray(response.data) 
        ? response.data.map(sub => ({
            ...sub,
            // Ensure parent_id is consistently an integer for comparison
            parent_id: sub.parent_id ? parseInt(sub.parent_id, 10) : null
          }))
        : [];
      
      // Filter subcategories to only include those matching the parentId
      const validSubcategories = processedSubCategories.filter(
        sub => sub.parent_id === parentId
      );

      setFilteredSubcategories(validSubcategories); // Update state for filters and modal
      return validSubcategories;
    } catch (err) {
      console.error('Error fetching subcategories:', err);
      message.error('Failed to load subcategories');
      setFilteredSubcategories([]); // Clear on error
      return [];
    }
  };
  // END MODIFIED fetchSubcategories

  useEffect(() => {
    fetchCategories();
    fetchSkills();
  }, [fetchSkills]);

  useEffect(() => {
    debouncedFetchSkills({
      page: 1,
      per_page: pagination.pageSize,
      search: searchText,
      category_id: categoryFilter,
      subcategory_id: subcategoryFilter,
    });
    // Cancel pending debounced calls on unmount
    return () => debouncedFetchSkills.cancel();
  }, [searchText, categoryFilter, subcategoryFilter, pagination.pageSize, debouncedFetchSkills]);

  const handleCategoryChange = async (value) => {
    setCategoryFilter(value);
    setSubcategoryFilter(null);
    // Note: The main filter logic is handled by the useEffect watching categoryFilter/subcategoryFilter
    if (value) {
      // Pre-fetch subcategories for the table column filter and the subcategory filter dropdown
      await fetchSubcategories(value); 
    } else {
      setFilteredSubcategories([]);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      if (!values.slug && values.name) {
        values.slug = generateSlug(values.name);
        form.setFieldsValue({ slug: values.slug });
      }

      const skillData = {
        name: values.name,
        slug: values.slug,
        category_id: values.category_id || null,
        subcategory_id: values.subcategory_id || null,
        status: values.status ?? true
      };

      if (editingId) {
        await axios.put(`/admin/skills/${editingId}`, skillData);
        showAlert('Skill updated successfully');
      } else {
        await axios.post('/admin/skills', skillData);
        showAlert('Skill created successfully');
      }

      setIsModalVisible(false);
      form.resetFields();
      fetchSkills();
    } catch (error) {
      console.error('Submission error:', error);
      if (error.response?.data?.errors) {
        const errorMessages = Object.entries(error.response.data.errors)
          .flatMap(([, messages]) => messages)
          .join('\n');
        message.error(errorMessages);
      } else {
        message.error(error.message || 'Failed to save skill');
      }
    }
  };

  const handleEdit = async (skill) => {
    // Set fields first
    form.setFieldsValue({
      name: skill.name,
      slug: skill.slug,
      category_id: skill.category_id,
      subcategory_id: skill.subcategory_id,
      status: skill.status
    });
    setEditingId(skill.id);
    setIsModalVisible(true);
    
    // Fetch subcategories for the modal's subcategory dropdown
    if (skill.category_id) {
      // Use the updated fetchSubcategories
      await fetchSubcategories(skill.category_id);
    } else {
      setFilteredSubcategories([]);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.patch(`/admin/skills/${id}/status`, { status });
      showAlert(`Skill ${status ? 'activated' : 'deactivated'}`);
      fetchSkills();
    } catch (err) {
      console.error('Status change error:', err);
      message.error('Failed to update status');
    }
  };

  const handleDelete = async (id, name) => {
    console.log('handleDelete called with id:', id, 'name:', name);
    try {
      await fetchCsrfToken();
      console.log('Sending DELETE request for skill id:', id);
      await axios.delete(`/admin/skills/${id}`);
      showAlert('Skill deleted successfully');
      fetchSkills();
    } catch (err) {
      console.error('Delete error:', err.response?.data || err.message);
      const errorMsg = err.response?.data?.message || 'Failed to delete skill';
      message.error(errorMsg);
    }
  };

  const columns = useMemo(
    () => [
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        sorter: true,
      },
      {
        title: 'Slug',
        dataIndex: 'slug',
        key: 'slug',
      },
      {
        title: 'Category',
        dataIndex: ['category', 'name'],
        key: 'category',
        render: (text) => text || '—',
        // Note: Filters on the Ant Design table column are for visual filtering on the current page data 
        // OR for passing filter parameters on remote data. The current implementation uses the external Select for remote filtering.
        // Keeping filters here for completeness but they might not work perfectly with remote data fetching without further modification.
        filters: categories.map(c => ({ text: c.name, value: c.id })),
        filterMultiple: false,
      },
      {
        title: 'Subcategory',
        dataIndex: ['subcategory', 'name'],
        key: 'subcategory',
        render: (text) => text || '—',
        filters: filteredSubcategories.map(s => ({ text: s.name, value: s.id })),
        filterMultiple: false,
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status, record) => (
          <Switch
            checkedChildren={<CheckOutlined />}
            unCheckedChildren={<CloseOutlined />}
            checked={status}
            onChange={(checked) => handleStatusChange(record.id, checked)}
          />
        ),
      },
      {
        title: 'Actions',
        key: 'actions',
        render: (_, record) => (
          <Space size="middle">
            <Tooltip title="Edit">
              <Button
                type="link"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
              />
            </Tooltip>
            <Popconfirm
              title="Are you sure you want to delete this skill?"
              description={`Deleting "${record.name}" is irreversible.`}
              okText="Delete"
              okButtonProps={{ danger: true }}
              cancelText="Cancel"
              onConfirm={() => handleDelete(record.id, record.name)}
            >
              <Tooltip title="Delete">
                <Button
                  type="link"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={(e) => e.stopPropagation()}
                />
              </Tooltip>
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [categories, filteredSubcategories]
  );

  const handleTableChange = (pagination, filters) => {
    // The Antd table's built-in filtering (`filters` object) is typically ignored 
    // when using custom filter components (like the Selects above) for remote fetching.
    // The custom Selects update the state which is watched by a useEffect hook 
    // to trigger debouncedFetchSkills.
    const newPagination = { ...pagination };
    setPagination(newPagination);
    
    // Only update pagination here. Category/Subcategory filtering is handled by external Selects/useEffect.
    // If you want table column filters to trigger fetch, you'd need to uncomment and adjust:
    /*
    const params = {
      page: newPagination.current,
      per_page: newPagination.pageSize,
      category_id: filters.category?.[0],
      subcategory_id: filters.subcategory?.[0]
    };
    fetchSkills(params);
    */
    fetchSkills({
      page: newPagination.current,
      per_page: newPagination.pageSize,
    });
  };

  return (
    <Card 
      title="Manage Skills" 
      bordered={false}
      style={{ margin: 16 }}
      headStyle={{ fontSize: '18px', fontWeight: 'bold' }}
    >
      {actionAlert.visible && (
        <Alert
          message={actionAlert.message}
          type={actionAlert.type}
          showIcon
          closable
          onClose={() => setActionAlert(prev => ({ ...prev, visible: false }))}
          style={{ marginBottom: 16 }}
        />
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }} align="middle">
        <Col xs={24} sm={12} md={6}>
          <Input
            placeholder="Search skills..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />
        </Col>
        
        <Col xs={24} sm={12} md={6}>
          <Select
            style={{ width: '100%' }}
            placeholder="Filter by category"
            allowClear
            value={categoryFilter}
            onChange={handleCategoryChange} // Triggers subcategory fetch
          >
            {categories.map(category => (
              <Option key={category.id} value={category.id}>
                {category.name}
              </Option>
            ))}
          </Select>
        </Col>
        
        <Col xs={24} sm={12} md={6}>
          <Select
            style={{ width: '100%' }}
            placeholder="Filter by subcategory"
            allowClear
            value={subcategoryFilter}
            onChange={(value) => setSubcategoryFilter(value)}
            disabled={!categoryFilter || filteredSubcategories.length === 0}
            options={filteredSubcategories.map(sub => ({
              value: sub.id,
              label: sub.name
            }))}
          />
        </Col>
        
        <Col xs={24} sm={12} md={6} style={{ textAlign: 'right' }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingId(null);
              form.resetFields();
              setFilteredSubcategories([]); // Clear subcategories when opening for new skill
              setIsModalVisible(true);
            }}
          >
            Add Skill
          </Button>
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={skills}
        rowKey="id"
        loading={loading}
        pagination={{
          ...pagination,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50', '100'],
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
        }}
        onChange={handleTableChange}
        scroll={{ x: true }}
        style={{ minHeight: 400 }} // Added to prevent layout shifts
      />

      <Modal
        title={editingId ? 'Edit Skill' : 'Add New Skill'}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
          setFilteredSubcategories([]); // Clear subcategories on modal close
        }}
        confirmLoading={loading}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="Skill Name"
            rules={[
              { required: true, message: 'Please enter skill name' },
              { max: 255, message: 'Name cannot exceed 255 characters' }
            ]}
          >
            <Input 
              placeholder="e.g., Web Development" 
              onChange={handleNameChange} 
            />
          </Form.Item>

          <Form.Item
            name="slug"
            label="Slug"
            rules={[
              { required: true, message: 'Please enter slug' },
              { 
                pattern: /^[a-z0-9-]+$/,
                message: 'Only lowercase letters, numbers, and hyphens allowed'
              },
              { max: 255, message: 'Slug cannot exceed 255 characters' }
            ]}
          >
            <Input placeholder="e.g., web-development" />
          </Form.Item>

          <Form.Item
            name="category_id"
            label="Category"
          >
            <Select
              placeholder="Select category"
              allowClear
              onChange={async (value) => {
                form.setFieldsValue({ subcategory_id: null });
                // Use the updated fetchSubcategories
                if (value) {
                  await fetchSubcategories(value); 
                } else {
                  setFilteredSubcategories([]);
                }
              }}
            >
              {categories.map(category => (
                <Option key={category.id} value={category.id}>
                  {category.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="subcategory_id"
            label="Subcategory"
            dependencies={['category_id']}
          >
            <Select
              placeholder={
                form.getFieldValue('category_id') 
                  ? filteredSubcategories.length === 0 
                    ? 'No subcategories available' 
                    : 'Select subcategory'
                  : 'Select a category first'
              }
              allowClear
              disabled={!form.getFieldValue('category_id') || filteredSubcategories.length === 0}
              options={filteredSubcategories.map(sub => ({
                value: sub.id,
                label: sub.name
              }))}
            />
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch 
              checkedChildren="Active" 
              unCheckedChildren="Inactive" 
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default ManageSkills;