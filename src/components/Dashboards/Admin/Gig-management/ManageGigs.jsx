/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Button,
  Modal,
  Select,
  Input,
  Tag,
  Space,
  Card,
  Row,
  Col,
  Popconfirm,
  Avatar,
  Tooltip,
  Dropdown,
  Menu,
  Tabs,
  Descriptions,
  Collapse,
  Image,
  List,
  Divider,
  Typography,
  Grid,
  Spin,
  message
} from 'antd';
import {
  EyeOutlined,
  SearchOutlined,
  FilterOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  PauseOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  UserOutlined,
  EllipsisOutlined,
  DeleteOutlined,
  DollarCircleOutlined,
  FileTextOutlined,
  MessageOutlined,
  QuestionCircleOutlined,
  LinkOutlined
} from '@ant-design/icons';
import axios from '../../../../api/axiosConfig';
import { Link } from 'react-router-dom';
import debounce from 'lodash.debounce';

const { Panel } = Collapse;
const { Text, Title } = Typography;
const { useBreakpoint } = Grid;

const statusOptions = [
  { value: 'active', label: 'Active', color: 'green', icon: <CheckCircleOutlined /> },
  { value: 'paused', label: 'Paused', color: 'orange', icon: <PauseOutlined /> },
];

const acceptanceStatusOptions = [
  { value: 'accepted', label: 'Accepted', color: 'success', icon: <CheckCircleOutlined /> },
  { value: 'rejected', label: 'Rejected', color: 'error', icon: <CloseCircleOutlined /> },
  { value: 'pending', label: 'Pending', color: 'gold', icon: <ClockCircleOutlined /> },
];

const toSlug = (text) => {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .replace(/&/g, '-')         // Treat & like space (replace with -)
    .replace(/\s+/g, '-')       // Replace spaces with -
    .replace(/[^\w-]+/g, '')    // Remove all non-word chars except -
    .replace(/-+/g, '-')        // Replace multiple - with single -
    .replace(/^-+/, '')         // Trim - from start of text
    .replace(/-+$/, '');        // Trim - from end of text
};

const ManageGigs = () => {
  const screens = useBreakpoint();
  const [messageApi, contextHolder] = message.useMessage();
  const [gigs, setGigs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [viewVisible, setViewVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [viewingGig, setViewingGig] = useState(null);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [acceptanceFilter, setAcceptanceFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState(null);

  const fetchGigs = useCallback(async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true);
    try {
      const params = {
        page,
        pageSize,
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(acceptanceFilter !== 'all' && { acceptance_status: acceptanceFilter }),
        ...(categoryFilter && { category_id: categoryFilter }),
        ...(searchText && { search: searchText }),
      };
      const { data } = await axios.get('/admin/gigs', { params });
      
      if (data.success) {
        setGigs(data.data || []);
        setPagination({ current: data.current_page, pageSize: data.per_page, total: data.total || 0 });
      } else {
        throw new Error(data.message || 'Failed to fetch gigs');
      }
    } catch (error) {
      console.error('Failed to fetch gigs:', error);
      messageApi.error(error.response?.data?.message || 'Failed to load gigs.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, acceptanceFilter, categoryFilter, searchText, messageApi]);

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await axios.get('/categories/root');
      
      // ================================================================= //
      // FIXED: Handles both direct array OR wrapped object responses      //
      // ================================================================= //
      if (Array.isArray(data)) {
        // Handle case where API returns: [ ...categories ]
        setCategories(data);
      } else if (data.success && Array.isArray(data.data)) {
        // Handle case where API returns: { success: true, data: [ ...categories ] }
        setCategories(data.data);
      } else {
        // Handle unexpected format
        throw new Error('Category data is in an unexpected format.');
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      messageApi.error(error.message || 'Failed to load categories');
      setCategories([]); // Ensure categories is an empty array on failure
    }
  }, [messageApi]);

  useEffect(() => {
    fetchGigs(1, pagination.pageSize);
  }, [statusFilter, acceptanceFilter, categoryFilter, searchText]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleTableChange = (pagination) => {
    fetchGigs(pagination.current, pagination.pageSize);
  };

  const handleAcceptanceChange = async (id, newStatus) => {
    try {
      const { data } = await axios.patch(`/admin/gigs/${id}/acceptance`, { acceptance_status: newStatus });
      if (data.success) {
        messageApi.success(`Gig has been ${newStatus}.`);
        fetchGigs();
        if (viewingGig?.id === id) {
          setViewVisible(false);
        }
      } else {
        throw new Error(data.message || 'Failed to update acceptance status');
      }
    } catch (error) {
      console.error('Acceptance status change error:', error);
      messageApi.error(error.response?.data?.message || 'Failed to update acceptance status.');
    }
  };

  const handleView = async (record) => {
    try {
      setLoading(true);
      setViewVisible(true);
      const { data } = await axios.get(`/admin/gigs/${record.id}`);
      if (data.success) {
        setViewingGig(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch gig details');
      }
    } catch (error) {
      console.error('Failed to fetch gig details:', error);
      messageApi.error(error.response?.data?.message || 'Failed to load gig details');
      setViewVisible(false);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const { data } = await axios.delete(`/admin/gigs/${id}`);
      if (data.success) {
        messageApi.success('Gig has been deleted successfully!');
        fetchGigs();
        if (viewingGig?.id === id) setViewVisible(false);
      } else {
        throw new Error(data.message || 'Failed to delete gig');
      }
    } catch (error) {
      console.error('Delete error:', error);
      messageApi.error(error.response?.data?.message || 'Failed to delete gig');
    }
  };

  const handleViewIncrement = async (id) => {
    try {
      await axios.post(`/gigs/${id}/views`);
    } catch (error) {
      console.error('Failed to increment view count:', error);
    }
  };

  const debouncedSearch = debounce((value) => setSearchText(value), 400);
  const handleResetFilters = () => {
    setSearchText('');
    setStatusFilter('all');
    setAcceptanceFilter('all');
    setCategoryFilter(null);
  };

  const statusMenu = (
    <Menu onClick={({ key }) => setStatusFilter(key)} selectedKeys={[statusFilter]}>
      <Menu.Item key="all">All Statuses</Menu.Item>
      {statusOptions.map(status => (
        <Menu.Item key={status.value}><Tag color={status.color}>{status.icon} {status.label}</Tag></Menu.Item>
      ))}
    </Menu>
  );

  const acceptanceMenu = (
    <Menu onClick={({ key }) => setAcceptanceFilter(key)} selectedKeys={[acceptanceFilter]}>
      <Menu.Item key="all">All Approvals</Menu.Item>
      {acceptanceStatusOptions.map(status => (
        <Menu.Item key={status.value}><Tag color={status.color}>{status.icon} {status.label}</Tag></Menu.Item>
      ))}
    </Menu>
  );

  const renderStatusTag = (status) => {
    const statusObj = statusOptions.find(opt => opt.value === status) || { color: 'default', icon: <SyncOutlined />, label: status };
    return <Tag color={statusObj.color}>{statusObj.icon} {statusObj.label}</Tag>;
  };

  const renderAcceptanceTag = (status) => {
    const statusObj = acceptanceStatusOptions.find(opt => opt.value === status);
    if (!statusObj) return <Tag>{status}</Tag>;
    return <Tag icon={statusObj.icon} color={statusObj.color}>{statusObj.label}</Tag>;
  };

  const columns = [
    {
      title: 'Gig',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <Space>
          <Avatar src={record.featured_image} shape="square" size={48} />
          <Link
            to={`/gigs/${toSlug(record.category?.name) || 'general'}/${toSlug(record.subcategory?.name) || 'service'}/${toSlug(record.title)}-${record.id}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontWeight: 'bold' }}
            onClick={() => handleViewIncrement(record.id)}
          >
            {text}
          </Link>
        </Space>
      ),
    },
    {
      title: 'Freelancer',
      dataIndex: 'user',
      key: 'user',
      render: (user) => (user ? <Link to={`/profile/${user.id}`}>{user.name}</Link> : <span>Unknown</span>),
    },
    { title: 'Starting Price', dataIndex: 'basic_price', key: 'price', render: (price) => `$${Number(price).toFixed(2)}`, sorter: (a, b) => a.basic_price - b.basic_price },
    { title: 'Freelancer Status', dataIndex: 'status', key: 'status', render: renderStatusTag },
    { title: 'Approval Status', dataIndex: 'acceptance_status', key: 'acceptance_status', render: renderAcceptanceTag },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View Details"><Button icon={<EyeOutlined />} onClick={() => handleView(record)} /></Tooltip>
          {record.acceptance_status === 'pending' && (
            <Space>
              <Popconfirm title="Accept this gig?" onConfirm={() => handleAcceptanceChange(record.id, 'accepted')}>
                <Tooltip title="Accept Gig"><Button type="primary" ghost icon={<CheckCircleOutlined />} /></Tooltip>
              </Popconfirm>
              <Popconfirm title="Reject this gig?" onConfirm={() => handleAcceptanceChange(record.id, 'rejected')} okButtonProps={{ danger: true }}>
                <Tooltip title="Reject Gig"><Button danger ghost icon={<CloseCircleOutlined />} /></Tooltip>
              </Popconfirm>
            </Space>
          )}
          {record.acceptance_status !== 'pending' && (
            <Popconfirm 
              title={`Are you sure you want to change the status to ${record.acceptance_status === 'accepted' ? 'Rejected' : 'Accepted'}?`} 
              onConfirm={() => handleAcceptanceChange(record.id, record.acceptance_status === 'accepted' ? 'rejected' : 'accepted')} 
              okButtonProps={{ danger: record.acceptance_status === 'accepted' }}>
              <Tooltip title={`Mark as ${record.acceptance_status === 'accepted' ? 'Rejected' : 'Accepted'}`}>
                <Button 
                  danger={record.acceptance_status === 'accepted'} 
                  ghost={record.acceptance_status === 'accepted'}
                  type={record.acceptance_status === 'rejected' ? 'primary' : 'default'}
                  icon={record.acceptance_status === 'accepted' ? <CloseCircleOutlined /> : <CheckCircleOutlined />} 
                />
              </Tooltip>
            </Popconfirm>
          )}
          <Popconfirm title="Delete this gig permanently?" onConfirm={() => handleDelete(record.id)} okButtonProps={{ danger: true }}>
            <Tooltip title="Delete"><Button danger icon={<DeleteOutlined />} /></Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const renderMobileGigList = () => {
    const mobileActionsMenu = (gig) => (
      <Menu>
        {gig.acceptance_status === 'pending' && (
          <>
            <Menu.Item key="accept" onClick={() => handleAcceptanceChange(gig.id, 'accepted')}>Accept</Menu.Item>
            <Menu.Item key="reject" danger onClick={() => handleAcceptanceChange(gig.id, 'rejected')}>Reject</Menu.Item>
          </>
        )}
        {gig.acceptance_status !== 'pending' && (
          <Menu.Item key="toggle" danger={gig.acceptance_status === 'accepted'} onClick={() => handleAcceptanceChange(gig.id, gig.acceptance_status === 'accepted' ? 'rejected' : 'accepted')}>
            {`Mark as ${gig.acceptance_status === 'accepted' ? 'Rejected' : 'Accepted'}`}
          </Menu.Item>
        )}
        <Menu.Divider />
        <Popconfirm title="Delete this gig permanently?" onConfirm={() => handleDelete(gig.id)} okButtonProps={{ danger: true }}>
          <Menu.Item key="delete" danger>Delete</Menu.Item>
        </Popconfirm>
      </Menu>
    );

    return (
      <List
        loading={loading}
        dataSource={gigs}
        rowKey="id"
        grid={{ gutter: 16, xs: 1 }}
        pagination={{ ...pagination, simple: true, onChange: (page, pageSize) => handleTableChange({current: page, pageSize}) }}
        renderItem={gig => (
          <List.Item style={{ padding: '8px 0' }}>
            <Card
              style={{ width: '100%' }}
              bodyStyle={{ padding: 0 }}
              cover={
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 10 }}>
                    {renderAcceptanceTag(gig.acceptance_status)}
                  </div>
                  <Image alt={gig.title} src={gig.featured_image || "https://via.placeholder.com/400x300?text=No+Image"} style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover' }} preview={false}/>
                </div>
              }
            >
              <div style={{ padding: '12px' }}>
                <Title level={5} style={{ marginBottom: 4, marginTop: 4 }}>
                  <Link
                    to={`/gigs/${toSlug(gig.category?.name) || 'general'}/${toSlug(gig.subcategory?.name) || 'service'}/${toSlug(gig.title)}-${gig.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ant-typography"
                    ellipsis={{ rows: 2, tooltip: gig.title }}
                    onClick={() => handleViewIncrement(gig.id)}
                  >
                    {gig.title}
                  </Link>
                </Title>
                <div style={{ marginBottom: 12, fontSize: '0.9em' }}>
                  <Text type="secondary">by </Text>
                  <Link to={`/profile/${gig.user?.id}`} className="ant-typography ant-typography-secondary">{gig.user?.name || 'Unknown'}</Link>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text strong style={{ color: '#52c41a', fontSize: '1.1em' }}>{`Starts at $${Number(gig.basic_price).toFixed(2)}`}</Text>
                  {renderStatusTag(gig.status)}
                </div>
              </div>
              <div style={{ display: 'flex', borderTop: '1px solid #f0f0f0' }}>
                <Button style={{ flex: 1, border: 'none', borderRadius: 0 }} type="text" icon={<EyeOutlined />} onClick={() => handleView(gig)}>View Details</Button>
                <Dropdown overlay={mobileActionsMenu(gig)} trigger={['click']}>
                  <Button style={{ flex: 1, border: 'none', borderRadius: 0, borderLeft: '1px solid #f0f0f0' }} type="text" icon={<EllipsisOutlined />}>More Actions</Button>
                </Dropdown>
              </div>
            </Card>
          </List.Item>
        )}
      />
    );
  };

  const renderViewDetailsModal = () => {
    if (!viewingGig) return null;

    const basicFeatures = viewingGig.basic_descriptions || [];
    const standardFeatures = viewingGig.standard_descriptions || [];
    const premiumFeatures = viewingGig.premium_descriptions || [];

    const packagesData = [
      { key: 'basic', title: 'Basic', data: { price: viewingGig.basic_price, delivery: viewingGig.basic_delivery_time, revisions: viewingGig.basic_revisions, features: basicFeatures }},
      { key: 'standard', title: 'Standard', data: { price: viewingGig.standard_price, delivery: viewingGig.standard_delivery_time, revisions: viewingGig.standard_revisions, features: [...basicFeatures, ...standardFeatures] }},
      { key: 'premium', title: 'Premium', data: { price: viewingGig.premium_price, delivery: viewingGig.premium_delivery_time, revisions: viewingGig.premium_revisions, features: [...basicFeatures, ...standardFeatures, ...premiumFeatures] }},
    ].filter(p => p.data.price);

    const gigUrl = `${window.location.origin}/gigs/${toSlug(viewingGig.category?.name) || 'general'}/${toSlug(viewingGig.subcategory?.name) || 'service'}/${toSlug(viewingGig.title)}-${viewingGig.id}`;

    return (
      <Modal
        title={ <Title level={screens.md ? 4 : 5} style={{ margin: 0, whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: 1.4 }}> {viewingGig.title} </Title> }
        open={viewVisible}
        onCancel={() => setViewVisible(false)}
        footer={<Button onClick={() => setViewVisible(false)}>Close</Button>}
        width={screens.lg ? 900 : '95vw'}
        destroyOnClose
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: 50 }}><Spin size="large" /></div>
        ) : (
          <Row gutter={[32, 24]}>
            <Col xs={24} md={12}>
              <div style={{ position: 'relative', marginBottom: 24 }}>
                <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 1 }}>
                  {renderAcceptanceTag(viewingGig.acceptance_status)}
                </div>
                <Image
                  width="100%"
                  style={{ objectFit: 'cover', borderRadius: 8, border: '1px solid #f0f0f0', maxHeight: '300px' }}
                  src={viewingGig.featured_image || "https://via.placeholder.com/800x630?text=No+Image"}
                  alt={viewingGig.title}
                />
              </div>
              <Collapse ghost accordion>
                <Panel header={<Space><FileTextOutlined />Description</Space>} key="1">
                  <p style={{ whiteSpace: 'pre-line' }}>{viewingGig.description}</p>
                </Panel>
                <Panel header={<Space><MessageOutlined />Essential Guidelines</Space>} key="2">
                  {viewingGig.requirements && viewingGig.requirements.length > 0 ? (
                    <List size="small" dataSource={viewingGig.requirements} renderItem={item => (<List.Item><List.Item.Meta title={item.question} description={`Answer type: ${item.type}`} /></List.Item>)}/>
                  ) : <Text type="secondary">No requirements specified.</Text>}
                </Panel>
                <Panel header={<Space><QuestionCircleOutlined />Frequently Asked Questions</Space>} key="3">
                  {viewingGig.faqs && viewingGig.faqs.length > 0 ? (
                    <Collapse accordion ghost>
                      {viewingGig.faqs.map((faq, index) => (
                        <Panel header={faq.question} key={index}>
                          <p style={{ whiteSpace: 'pre-line' }}>{faq.answer}</p>
                        </Panel>
                      ))}
                    </Collapse>
                  ) : <Text type="secondary">No FAQs provided.</Text>}
                </Panel>
                <Panel header={<Space><UserOutlined />Seller Info</Space>} key="4">
                  {viewingGig.user ? (
                    <Space align="start" size="large">
                      <Avatar size={64} src={viewingGig.user.profile_picture} icon={<UserOutlined />} />
                      <div>
                        <Title level={5} style={{ margin: 0 }}>
                          <Link to={`/profile/${viewingGig.user.id}`}>{viewingGig.user.name}</Link>
                        </Title>
                        <Text type="secondary">{viewingGig.user.email}</Text>
                        <Descriptions size="small" column={1} style={{ marginTop: 12 }}>
                          <Descriptions.Item label="Member Since">
                            {new Date(viewingGig.user.created_at).toLocaleDateDateString()}
                          </Descriptions.Item>
                          <Descriptions.Item label="Total Gigs">
                            {viewingGig.user.gigs_count ?? 'N/A'}
                          </Descriptions.Item>
                          <Descriptions.Item label="Level">
                            <Tag color="purple">{viewingGig.user.level || 'New Seller'}</Tag>
                          </Descriptions.Item>
                        </Descriptions>
                      </div>
                    </Space>
                  ) : <Text type="secondary">Seller information not available.</Text>}
                </Panel>
              </Collapse>
            </Col>
            <Col xs={24} md={12}>
              <Descriptions bordered column={1} size="small" style={{ marginBottom: 24 }}>
                <Descriptions.Item label="Category"><Tag color="blue">{viewingGig.category?.name || 'N/A'}</Tag></Descriptions.Item>
                <Descriptions.Item label="Subcategory"><Tag color="cyan">{viewingGig.subcategory?.name || 'N/A'}</Tag></Descriptions.Item>
                <Descriptions.Item label="URL">
                  <Link to={gigUrl} target="_blank" rel="noopener noreferrer" onClick={() => handleViewIncrement(viewingGig.id)}>
                    <Space>
                      <LinkOutlined />
                      <Text ellipsis style={{ maxWidth: '200px' }}>{gigUrl}</Text>
                    </Space>
                  </Link>
                </Descriptions.Item>
                <Descriptions.Item label="Tags">
                  <Space wrap>{viewingGig.tags?.map(tag => <Tag key={tag.id}>{tag.name}</Tag>)}</Space>
                </Descriptions.Item>
              </Descriptions>
              
              <Title level={5}>Packages</Title>
              <Tabs defaultActiveKey="basic" type="card">
                {packagesData.map(pkg => (
                  <Tabs.TabPane tab={pkg.title} key={pkg.key}>
                    <Card bordered={false} bodyStyle={{ padding: 16, background: '#fafafa', borderRadius: '0 0 8px 8px' }}>
                      <Row gutter={[16, 24]} align="middle" justify="space-around" style={{ textAlign: 'center', marginBottom: 24 }}>
                        <Col xs={24} sm={8}>
                          <Space direction="vertical" size={2}>
                            <DollarCircleOutlined style={{ fontSize: 24, color: '#1677ff' }} />
                            <Text strong style={{ fontSize: '1.2em' }}>${pkg.data.price}</Text>
                            <Text type="secondary">Price</Text>
                          </Space>
                        </Col>
                        <Col xs={12} sm={8}>
                          <Space direction="vertical" size={2}>
                            <ClockCircleOutlined style={{ fontSize: 24, color: '#faad14' }} />
                            <Text strong>{pkg.data.delivery}</Text>
                            <Text type="secondary">Delivery</Text>
                          </Space>
                        </Col>
                        <Col xs={12} sm={8}>
                          <Space direction="vertical" size={2}>
                            <SyncOutlined style={{ fontSize: 24, color: '#52c41a' }} />
                            <Text strong>{pkg.data.revisions ?? 'N/A'}</Text>
                            <Text type="secondary">Revisions</Text>
                          </Space>
                        </Col>
                      </Row>
                      
                      <Divider plain>Features Included</Divider>
                      
                      <List
                        size="small"
                        dataSource={(pkg.data.features || []).filter(Boolean)}
                        renderItem={(item) => <List.Item style={{ padding: '4px 0', border: 'none' }}><CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />{item}</List.Item>}
                      />
                    </Card>
                  </Tabs.TabPane>
                ))}
              </Tabs>
            </Col>
          </Row>
        )}
      </Modal>
    );
  };

  return (
    <>
      {contextHolder}
      <div className="manage-gigs-admin">
        <Card
          title="Manage Gigs"
          extra={<Space><Button onClick={handleResetFilters}>Reset</Button><Tooltip title="Refresh"><Button icon={<SyncOutlined />} onClick={() => fetchGigs()} loading={loading} /></Tooltip></Space>}
          bodyStyle={{ padding: screens.md ? 24 : 0 }}
        >
          <div style={{ padding: screens.md ? 0 : '0 12px 12px 12px' }}>
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col xs={24} sm={12} md={9}><Input placeholder="Search gigs by title..." prefix={<SearchOutlined />} onChange={(e) => debouncedSearch(e.target.value)} allowClear /></Col>
              <Col xs={24} sm={12} md={5}><Select style={{ width: '100%' }} placeholder="Filter by category" allowClear value={categoryFilter} onChange={setCategoryFilter} options={categories.map(c => ({ value: c.id, label: c.name }))} /></Col>
              <Col xs={12} sm={12} md={5}><Dropdown overlay={statusMenu} trigger={['click']}><Button style={{ width: '100%' }} icon={<FilterOutlined />}>{statusFilter === 'all' ? 'All Statuses' : statusOptions.find(opt => opt.value === statusFilter)?.label}</Button></Dropdown></Col>
              <Col xs={12} sm={12} md={5}><Dropdown overlay={acceptanceMenu} trigger={['click']}><Button style={{ width: '100%' }} icon={<FilterOutlined />}>{acceptanceFilter === 'all' ? 'All Approvals' : acceptanceStatusOptions.find(opt => opt.value === acceptanceFilter)?.label}</Button></Dropdown></Col>
            </Row>
          </div>

          {screens.md ? (
            <Table columns={columns} dataSource={gigs} rowKey="id" loading={loading} pagination={pagination} onChange={handleTableChange} scroll={{ x: 'max-content' }} />
          ) : (
            <div style={{ padding: '0 12px' }}>{renderMobileGigList()}</div>
          )}
        </Card>

        {renderViewDetailsModal()}
      </div>
    </>
  );
};

export default ManageGigs;