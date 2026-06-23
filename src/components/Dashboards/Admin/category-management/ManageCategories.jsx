import React, { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Button,
  Modal,
  message,
  Card,
  Space,
  Tag,
  Popconfirm,
  Select,
  Tooltip,
  Input,
  Row,
  Col,
  Statistic,
  Grid,
  Alert
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  FolderOutlined,
  CheckOutlined,
  CloseOutlined,
  SearchOutlined,
  CloseCircleOutlined,
  FilterOutlined,
  PieChartOutlined,
  BarChartOutlined
} from '@ant-design/icons';
import axios from "../../../../api/axiosConfig.js";
import CategoryFormModal from './CategoryFormModal';
import { Pie, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip as ChartTooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';

ChartJS.register(ArcElement, ChartTooltip, Legend, CategoryScale, LinearScale, BarElement);

const { Option } = Select;
const { useBreakpoint } = Grid;

const generateSlug = (name) => {
  return name
    .toLowerCase()
    .replace(/[\W_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .trim();
};

const ManageCategories = () => {
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [initialParentForSub, setInitialParentForSub] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);
  const [showCharts, setShowCharts] = useState(false);
  const [crudStatus, setCrudStatus] = useState(null);
  const [crudMessage, setCrudMessage] = useState('');
  const screens = useBreakpoint();

  useEffect(() => {
    if (crudStatus) {
      const timer = setTimeout(() => {
        setCrudStatus(null);
        setCrudMessage('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [crudStatus]);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const [rootResponse, subResponse] = await Promise.all([
        axios.get('/categories/root'),
        axios.get('/categories/sub')
      ]);
      
      // Convert parent_id from string to number for consistency
      const processedSubCategories = subResponse.data.map(sub => ({
        ...sub,
        parent_id: sub.parent_id ? parseInt(sub.parent_id) : null
      }));
      
      setCategories(rootResponse.data);
      setSubCategories(processedSubCategories);
    } catch (error) {
      console.error("Fetch error:", error);
      message.error('Failed to fetch categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const stats = {
    totalCategories: categories.length,
    totalSubCategories: subCategories.length,
    featuredCategories: categories.filter(c => c.is_featured).length,
    featuredSubCategories: subCategories.filter(c => c.is_featured).length,
    totalWithJobs: [...categories, ...subCategories].filter(c => c.jobs_count > 0).length,
    totalWithGigs: [...categories, ...subCategories].filter(c => c.gigs_count > 0).length,
  };

  const chartData = {
    pie: {
      labels: ['Main Categories', 'Subcategories'],
      datasets: [
        {
          data: [stats.totalCategories, stats.totalSubCategories],
          backgroundColor: ['#1890ff', '#13c2c2'],
          borderWidth: 1,
        },
      ],
    },
    bar: {
      labels: categories.map(c => c.name).slice(0, 10),
      datasets: [
        {
          label: 'Jobs',
          data: categories.map(c => c.jobs_count).slice(0, 10),
          backgroundColor: '#722ed1',
        },
        {
          label: 'Gigs',
          data: categories.map(c => c.gigs_count).slice(0, 10),
          backgroundColor: '#fa8c16',
        },
      ],
    },
  };

  const showAddCategoryModal = (mode, parentId = null) => {
    setEditingCategory(null);
    setModalMode(mode);
    setInitialParentForSub(parentId);
    setIsModalVisible(true);
  };

  const showEditCategoryModal = (category) => {
    setEditingCategory(category);
    setModalMode('edit');
    setInitialParentForSub(null);
    setIsModalVisible(true);
  };

  const handleSaveCategory = async (formData, categoryId = null) => {
    setLoading(true);
    try {
      const url = categoryId ? `/categories/${categoryId}` : '/categories';
      const method = 'post';

      if (categoryId) {
        formData.append('_method', 'PUT');
      }

      const isFeatured = formData.get('is_featured');
      formData.set('is_featured', isFeatured === 'true' || isFeatured === '1' ? '1' : '0');

      const parentId = formData.get('parent_id');
      if (!parentId) {
        formData.delete('parent_id');
      }

      await axios({
        method,
        url,
        data: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      let successMessage = '';
      if (categoryId) {
        successMessage = 'Category updated successfully!';
        setCrudStatus('success');
        setCrudMessage(`Successfully updated ${editingCategory.parent_id ? 'subcategory' : 'category'}: ${editingCategory.name}`);
      } else if (modalMode === 'add_root') {
        successMessage = 'Category created successfully!';
        setCrudStatus('success');
        setCrudMessage('Successfully created a new category');
      } else {
        successMessage = 'Subcategory created successfully!';
        setCrudStatus('success');
        setCrudMessage('Successfully created a new subcategory');
      }
      
      message.success(successMessage);
      setIsModalVisible(false);
      fetchCategories();
    } catch (error) {
      console.error("Save error:", error.response?.data);
      setCrudStatus('error');
      setCrudMessage('Failed to save category. Please try again.');

      if (error.response?.status === 422 && error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const firstError = Object.values(errors)[0][0];
        message.error(firstError);
      } else {
        message.error(error.response?.data?.message || 'Failed to save category.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name, isSubcategory) => {
    setLoading(true);
    try {
      await axios.delete(`/categories/${id}`);
      setCrudStatus('success');
      setCrudMessage(`Successfully deleted ${isSubcategory ? 'subcategory' : 'category'}: ${name}`);
      message.success(`${isSubcategory ? 'Subcategory' : 'Category'} "${name}" deleted successfully!`);
      fetchCategories();
    } catch (error) {
      console.error("Delete error:", error.response);
      setCrudStatus('error');
      setCrudMessage(`Failed to delete ${isSubcategory ? 'subcategory' : 'category'}: ${name}`);
      message.error(error.response?.data?.message || 'Failed to delete category.');
    } finally {
      setLoading(false);
    }
  };

  const getSubCategories = (categoryId) => {
    // Ensure we're comparing numbers with numbers
    const id = typeof categoryId === 'string' ? parseInt(categoryId) : categoryId;
    return subCategories.filter(sub => sub.parent_id === id);
  };

  const filterData = () => {
    if (!searchTerm) return { filteredCategories: categories, filteredSubCategories: subCategories };

    const term = searchTerm.toLowerCase();
    
    const filteredSubs = subCategories.filter(sub => 
      sub.name.toLowerCase().includes(term) || 
      sub.slug.toLowerCase().includes(term)
    );
    
    const parentIds = [...new Set(filteredSubs.map(sub => sub.parent_id))];
    
    const filteredCategories = categories.filter(cat => 
      cat.name.toLowerCase().includes(term) || 
      cat.slug.toLowerCase().includes(term) ||
      parentIds.includes(cat.id)
    );
    
    return {
      filteredCategories,
      filteredSubCategories: filteredSubs
    };
  };

  const { filteredCategories, filteredSubCategories } = filterData();

  const clearFilters = () => {
    setSearchTerm('');
    setSearchType('all');
    setExpandedRowKeys([]);
    message.success('Filters cleared successfully!');
  };

  const handleExpand = (expanded, record) => {
    if (expanded) {
      setExpandedRowKeys([...expandedRowKeys, record.id]);
      message.info(`Showing subcategories for ${record.name}`);
    } else {
      setExpandedRowKeys(expandedRowKeys.filter(key => key !== record.id));
    }
  };

  const responsiveColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: screens.xs ? '40%' : '25%',
      render: (text, record) => (
        <Space>
          <div style={{
            width: screens.xs ? 28 : 32,
            height: screens.xs ? 28 : 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#f5f5f5',
            borderRadius: 4,
            overflow: 'hidden'
          }}>
            {record.icon_url ? (
              <img
                src={record.icon_url}
                alt={text}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.style.display = 'none';
                }}
              />
            ) : (
              <FolderOutlined style={{ fontSize: screens.xs ? 14 : 16, color: '#999' }} />
            )}
          </div>
          <span style={{ 
            fontSize: screens.xs ? '12px' : '14px',
            marginLeft: screens.xs ? 4 : 8
          }}>
            {screens.xs ? text.substring(0, 10) + (text.length > 10 ? '...' : '') : text}
          </span>
        </Space>
      ),
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    ...(screens.sm ? [
      {
        title: 'Slug',
        dataIndex: 'slug',
        key: 'slug',
        width: '20%',
        render: slug => screens.xs ? slug.substring(0, 6) + (slug.length > 6 ? '...' : '') : slug,
        sorter: (a, b) => a.slug.localeCompare(b.slug),
      },
      {
        title: 'Jobs',
        dataIndex: 'jobs_count',
        key: 'jobs_count',
        width: '10%',
        render: (count) => count || 0,
        sorter: (a, b) => a.jobs_count - b.jobs_count,
      },
      {
        title: 'Gigs',
        dataIndex: 'gigs_count',
        key: 'gigs_count',
        width: '10%',
        render: (count) => count || 0,
        sorter: (a, b) => a.gigs_count - b.gigs_count,
      },
    ] : []),
    {
      title: screens.xs ? '' : 'Type',
      key: 'type',
      width: screens.xs ? '20%' : '10%',
      render: (_, record) => (
        <Space>
          <Tag color={record.parent_id ? 'blue' : 'green'} style={{ fontSize: screens.xs ? '10px' : '12px' }}>
            {screens.xs ? (record.parent_id ? 'Sub' : 'Cat') : (record.parent_id ? 'Sub' : 'Cat')}
          </Tag>
          {!record.parent_id && !screens.xs && (
            <Tag style={{ fontSize: '10px' }}>
              {getSubCategories(record.id).length} sub
            </Tag>
          )}
        </Space>
      ),
    },
    {
      title: screens.xs ? '' : 'Featured',
      dataIndex: 'is_featured',
      key: 'is_featured',
      width: screens.xs ? '20%' : '10%',
      render: (isFeatured) => (
        <Tag 
          color={isFeatured ? 'green' : 'red'} 
          icon={isFeatured ? <CheckOutlined style={{ fontSize: screens.xs ? '10px' : '12px' }} /> : <CloseOutlined style={{ fontSize: screens.xs ? '10px' : '12px' }} />}
          style={{ fontSize: screens.xs ? '10px' : '12px' }}
        >
          {screens.xs ? '' : (isFeatured ? 'Yes' : 'No')}
        </Tag>
      ),
      sorter: (a, b) => (a.is_featured ? 1 : 0) - (b.is_featured ? 1 : 0),
    },
    {
      title: screens.xs ? '' : 'Actions',
      key: 'actions',
      width: screens.xs ? '20%' : '15%',
      render: (_, record) => (
        <Space size={screens.xs ? 'small' : 'middle'}>
          <Tooltip title="Edit">
            <Button 
              size={screens.xs ? 'small' : 'middle'} 
              icon={<EditOutlined style={{ fontSize: screens.xs ? '10px' : '12px' }} />} 
              onClick={() => {
                showEditCategoryModal(record);
                message.info(`Editing ${record.parent_id ? 'subcategory' : 'category'}: ${record.name}`);
              }}
              style={{ padding: screens.xs ? '0 4px' : '' }}
            />
          </Tooltip>
          <Popconfirm 
            title={`Are you sure you want to delete this ${record.parent_id ? 'subcategory' : 'category'}?`}
            onConfirm={() => handleDelete(record.id, record.name, !!record.parent_id)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Delete">
              <Button 
                size={screens.xs ? 'small' : 'middle'} 
                icon={<DeleteOutlined style={{ fontSize: screens.xs ? '10px' : '12px' }} />} 
                danger
                style={{ padding: screens.xs ? '0 4px' : '' }}
              />
            </Tooltip>
          </Popconfirm>
          {!record.parent_id && (
            <Tooltip title="Add Subcategory">
              <Button 
                size={screens.xs ? 'small' : 'middle'} 
                icon={<PlusOutlined style={{ fontSize: screens.xs ? '10px' : '12px' }} />} 
                onClick={() => {
                  showAddCategoryModal('add_sub', record.id);
                  message.info(`Adding subcategory to ${record.name}`);
                }}
                style={{ padding: screens.xs ? '0 4px' : '' }}
              >
                {screens.xs ? '' : 'Sub'}
              </Button>
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  const getSubCategoriesForRow = (record) => {
    return filteredSubCategories.filter(sub => sub.parent_id === record.id);
  };

  return (
    <div style={{ padding: screens.xs ? '8px' : '24px' }}>
      <Card 
        title="Manage Categories" 
        extra={
          <Space wrap>
            <Input
              placeholder="Search..."
              allowClear
              prefix={<SearchOutlined />}
              suffix={
                searchTerm && (
                  <Tooltip title="Clear search">
                    <CloseCircleOutlined 
                      onClick={clearFilters}
                      style={{ color: 'rgba(0,0,0,.25)', cursor: 'pointer' }}
                    />
                  </Tooltip>
                )
              }
              style={{ width: screens.xs ? 120 : 200 }}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                if (e.target.value) {
                  const parentIds = [...new Set(
                    subCategories
                      .filter(sub => 
                        sub.name.toLowerCase().includes(e.target.value.toLowerCase()) ||
                        sub.slug.toLowerCase().includes(e.target.value.toLowerCase())
                      )
                      .map(sub => sub.parent_id)
                  )];
                  setExpandedRowKeys(parentIds);
                  message.info(`Searching for: ${e.target.value}`);
                } else {
                  setExpandedRowKeys([]);
                }
              }}
            />
            {screens.sm && (
              <Select
                value={searchType}
                style={{ width: screens.xs ? 100 : 120 }}
                onChange={(value) => {
                  setSearchType(value);
                  message.info(`Search type set to: ${value.replace(/_/g, ' ')}`);
                }}
                suffixIcon={<FilterOutlined />}
              >
                <Option value="all">All Fields</Option>
                <Option value="name">Category Only</Option>
                <Option value="slug">Slug Only</Option>
                <Option value="subcategory">Subcategory Only</Option>
              </Select>
            )}
            <Button 
              icon={<PlusOutlined />} 
              type="primary" 
              onClick={() => {
                showAddCategoryModal('add_root');
                message.info('Adding new category');
              }}
              size={screens.xs ? 'small' : 'middle'}
              style={{ fontSize: screens.xs ? '12px' : '14px' }}
            >
              {screens.xs ? 'Add' : 'Add Category'}
            </Button>
            <Button 
              icon={showCharts ? <BarChartOutlined /> : <PieChartOutlined />} 
              type="primary"
              onClick={() => {
                setShowCharts(!showCharts);
                message.info(showCharts ? 'Hiding statistics' : 'Showing statistics');
              }}
              size={screens.xs ? 'small' : 'middle'}
              style={{ fontSize: screens.xs ? '12px' : '14px' }}
            >
              {screens.xs ? (showCharts ? 'Hide' : 'Stats') : (showCharts ? 'Hide Stats' : 'Show Stats')}
            </Button>
          </Space>
        }
        bodyStyle={{ padding: screens.xs ? '8px' : '16px' }}
      >
        {crudStatus && (
          <Alert
            message={crudMessage}
            type={crudStatus}
            showIcon
            closable
            style={{ marginBottom: 16 }}
            onClose={() => {
              setCrudStatus(null);
              setCrudMessage('');
            }}
          />
        )}

        {showCharts && (
          <>
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col xs={24} sm={12} md={6}>
                <Card bodyStyle={{ padding: '12px' }}>
                  <Statistic 
                    title="Total Categories" 
                    value={stats.totalCategories} 
                    valueStyle={{ fontSize: screens.xs ? '18px' : '24px' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card bodyStyle={{ padding: '12px' }}>
                  <Statistic 
                    title="Subcategories" 
                    value={stats.totalSubCategories} 
                    valueStyle={{ fontSize: screens.xs ? '18px' : '24px' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card bodyStyle={{ padding: '12px' }}>
                  <Statistic 
                    title="Featured Categories" 
                    value={stats.featuredCategories} 
                    valueStyle={{ fontSize: screens.xs ? '18px' : '24px' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card bodyStyle={{ padding: '12px' }}>
                  <Statistic 
                    title="Featured Subcategories" 
                    value={stats.featuredSubCategories} 
                    valueStyle={{ fontSize: screens.xs ? '18px' : '24px' }}
                  />
                </Card>
              </Col>
            </Row>
            
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col xs={24} md={12}>
                <Card title="Categories Distribution" bodyStyle={{ padding: '12px' }}>
                  <div style={{ height: screens.xs ? '150px' : '300px', width: '100%', margin: '0 auto' }}>
                    <Pie 
                      data={chartData.pie} 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: screens.xs ? 'bottom' : 'right',
                          },
                        },
                      }}
                    />
                  </div>
                </Card>
              </Col>
              <Col xs={24} md={12}>
                <Card title="Top Categories by Jobs & Gigs" bodyStyle={{ padding: '12px' }}>
                  <div style={{ height: '300px', width: '100%' }}>
                    <Bar 
                      data={chartData.bar} 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'top',
                          },
                        },
                      }} 
                    />
                  </div>
                </Card>
              </Col>
            </Row>
          </>
        )}

        <div style={{ overflowX: 'auto' }}>
          <Table
            columns={responsiveColumns}
            dataSource={filteredCategories}
            rowKey="id"
            loading={loading}
            scroll={{ x: true }}
            pagination={{
              current: currentPage,
              pageSize: pageSize,
              showSizeChanger: true,
              pageSizeOptions: ['5', '10', '20', '50'],
              onChange: (page, size) => {
                setCurrentPage(page);
                setPageSize(size);
                message.success(`Page changed to ${page} with ${size} items per page`);
              },
              size: screens.xs ? 'small' : 'default',
            }}
            size={screens.xs ? 'small' : 'middle'}
            expandable={!screens.xs ? {
              expandedRowRender: (record) => (
                <Table
                  columns={responsiveColumns}
                  dataSource={getSubCategoriesForRow(record)}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              ),
              rowExpandable: record => !record.parent_id,
              expandedRowKeys,
              onExpand: handleExpand,
            } : undefined}
          />
        </div>
        
        <CategoryFormModal
          visible={isModalVisible}
          onCancel={() => {
            setIsModalVisible(false);
            message.info('Category editing cancelled');
          }}
          onSave={handleSaveCategory}
          editingCategory={editingCategory}
          categories={categories}
          loading={loading}
          mode={modalMode}
          initialParentId={initialParentForSub}
          generateSlug={generateSlug}
        />
      </Card>
    </div>
  );
};

export default ManageCategories;