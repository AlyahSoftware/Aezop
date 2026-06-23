import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Table,
  List,
  Button,
  Space,
  Dropdown,
  Menu,
  Tooltip,
  Alert,
  Spin,
  Typography,
  Grid,
  message,
  Tag,
  Avatar,
  Popconfirm,
  Image,
  Divider
} from 'antd';
import {
  PlusOutlined,
  SyncOutlined,
  FilterOutlined,
  EyeOutlined,
  EditOutlined,
  PauseOutlined,
  PlayCircleOutlined,
  CopyOutlined,
  DeleteOutlined,
  EllipsisOutlined
} from '@ant-design/icons';
import axios from "../../../../api/axiosConfig.js";
import { fetchUser } from '../../../../services/api';
import { useSettings } from '../../../../context/SettingsProvider';
import GigCreateEditModal from './GigCreateEditModal';
import GigDetailModal from './GigDetailModal';

const { Title, Text, Link } = Typography;
const { useBreakpoint } = Grid;

// Improved getImageUrl function with better path handling
const getImageUrl = (path, gig) => {
  console.log('Image path:', path, 'Gig ID:', gig?.id);
  
  if (!path || typeof path !== 'string') {
    const defaultImage = 'https://aezope.com/images/aezop-gig.png';
    console.log('Using default image:', defaultImage);
    return defaultImage;
  }
  
  if (path.startsWith('http')) {
    return path;
  }
  
  let formattedPath = path;
  
  if (path.startsWith('/storage/')) {
    formattedPath = path.substring(9);
  } else if (path.startsWith('storage/')) {
    formattedPath = path.substring(8);
  } else if (path.startsWith('/')) {
    formattedPath = path.substring(1);
  }
  
  const url = `https://aezope.com/storage/${formattedPath}`;
  console.log('Resolved image URL:', url);
  return url;
};

const GigManagement = () => {
  const screens = useBreakpoint();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isEditMode, setIsEditMode] = useState(false);
  const [gigId, setGigId] = useState(null);
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [viewingGig, setViewingGig] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const { post } = useSettings();
  const [alertInfo, setAlertInfo] = useState({ visible: false, message: '', type: 'success' });

  useEffect(() => {
    if (gigs.length > 0) {
      console.log('Gigs image analysis:');
      gigs.forEach(gig => {
        console.log(`Gig ${gig.id}:`, {
          title: gig.title,
          featured_image: gig.featured_image,
          type: typeof gig.featured_image,
          isString: typeof gig.featured_image === 'string',
          startsWithHttp: gig.featured_image && gig.featured_image.startsWith('http'),
          resolvedUrl: getImageUrl(gig.featured_image, gig)
        });
      });
    }
  }, [gigs]);

  const showAlert = (message, type = 'success', duration = 4000) => {
    setAlertInfo({ visible: true, message, type });
    setTimeout(() => {
      setAlertInfo({ visible: false, message: '', type: 'success' });
    }, duration);
  };

  const fetchGigs = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const response = await axios.get('/gigs', {
        params: {
          page: params.page || pagination.current,
          pageSize: params.pageSize || pagination.pageSize,
          status: statusFilter === 'all' ? undefined : statusFilter,
          ...params
        }
      });
      
      let gigsData = [];
      let totalCount = 0;
      
      if (response.data && Array.isArray(response.data)) {
        gigsData = response.data;
        totalCount = response.data.length;
      } else if (response.data && response.data.data) {
        gigsData = response.data.data;
        totalCount = response.data.total || response.data.data.length;
      } else if (response.data) {
        gigsData = [response.data];
        totalCount = 1;
      }
      
      setGigs(gigsData);
      setPagination(prev => ({
        ...prev,
        total: totalCount,
        current: params.page || prev.current,
        pageSize: params.pageSize || prev.pageSize
      }));
    } catch (error) {
      console.error("Error fetching gigs:", error);
      showAlert('Failed to load gigs. Please try refreshing the page.', 'error');
      setGigs([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, pagination.current, pagination.pageSize]);

  useEffect(() => {
    fetchUser().then(user => {
      if (user) {
        fetchGigs();
      } else {
        showAlert('Please login to manage gigs.', 'warning');
      }
    }).catch(err => {
      console.error("Session initialization failed:", err);
      showAlert("Failed to initialize your session. Please log in again.", "error");
    });
  }, [fetchGigs]);

  const showCreateModal = () => {
    if (!post) {
      showAlert('Gig posting is currently disabled.', 'warning');
      return;
    }
    setIsEditMode(false);
    setGigId(null);
    setIsModalVisible(true);
    // Draft will be restored automatically in GigCreateEditModal
  };

  const showDetailModal = async (gig) => {
    setIsDetailModalVisible(true);
    setDetailLoading(true);
    try {
      const response = await axios.get(`/gigs/${gig.id}`);
      setViewingGig(response.data);
    } catch (error) {
      console.error("Error fetching gig details:", error);
      showAlert('Failed to load gig details.', 'error');
      setIsDetailModalVisible(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const showEditModal = async (gig) => {
    setIsEditMode(true);
    setGigId(gig.id);
    if (isDetailModalVisible) setIsDetailModalVisible(false);
    setIsModalVisible(true);
  };

  const handleStatusChange = async (gigId, newStatus) => {
    setLoading(true);
    try {
      await axios.patch(`/gigs/${gigId}/status`, { status: newStatus });
      setGigs(gigs.map(gig => (gig.id === gigId ? { ...gig, status: newStatus } : gig)));
      showAlert(`Gig has been ${newStatus === 'active' ? 'activated' : 'paused'}.`, 'success');
    } catch (error) {
      console.error("Error updating gig status:", error);
      showAlert('Failed to update gig status.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateGig = async (gigId) => {
    setLoading(true);
    try {
      const response = await axios.post(`/gigs/${gigId}/duplicate`);
      setGigs([response.data, ...gigs]);
      showAlert('Gig duplicated successfully. The new copy is in drafts.', 'success');
    } catch (error) {
      console.error("Error duplicating gig:", error);
      showAlert('Failed to duplicate gig.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGig = async (gigId) => {
    setLoading(true);
    try {
      await axios.delete(`/gigs/${gigId}`);
      showAlert('Gig deleted successfully.', 'success');
      fetchGigs({ page: pagination.current, pageSize: pagination.pageSize });
      if (viewingGig?.id === gigId) setIsDetailModalVisible(false);
    } catch (error) {
      console.error("Error deleting gig:", error);
      const errorMsg = error.response?.data?.message || 'Failed to delete gig.';
      showAlert(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    message.loading({ content: 'Refreshing...', key: 'refresh' });
    fetchGigs({
      page: pagination.current,
      pageSize: pagination.pageSize
    }).then(() => {
      message.success({ content: 'Gigs list refreshed.', key: 'refresh', duration: 2 });
    });
  };

  const handleToggleStatus = (record) => {
    const newStatus = record.status === 'active' ? 'paused' : 'active';
    handleStatusChange(record.id, newStatus);
  };

  const getStatusTag = (status) => {
    const statusMap = {
      active: { color: 'success', icon: <SyncOutlined />, text: 'Published' },
      paused: { color: 'warning', icon: <PauseOutlined />, text: 'Paused' },
      draft: { color: 'default', icon: <EditOutlined />, text: 'Draft' },
    };
    const { color, icon, text } = statusMap[status] || { color: 'default', icon: <SyncOutlined />, text: status?.charAt(0).toUpperCase() + status?.slice(1) };
    return <Tag color={color} icon={icon}>{text}</Tag>;
  };

  const getAcceptanceStatusTag = (status) => {
    const statusMap = {
      accepted: { color: 'success', icon: <SyncOutlined />, text: 'Accepted' },
      pending: { color: 'gold', icon: <SyncOutlined />, text: 'Pending' },
      rejected: { color: 'error', icon: <SyncOutlined />, text: 'Rejected' },
    };
    const { color, icon, text } = statusMap[status] || { color: 'default', icon: <SyncOutlined />, text: 'Unknown' };
    return <Tag color={color} icon={icon}>{text}</Tag>;
  };

  const statusMenu = (
    <Menu onClick={({ key }) => setStatusFilter(key)} selectedKeys={[statusFilter]}>
      <Menu.Item key="all">All Gigs</Menu.Item>
      <Menu.Item key="active">Active</Menu.Item>
      <Menu.Item key="paused">Paused</Menu.Item>
      <Menu.Item key="draft">Drafts</Menu.Item>
    </Menu>
  );

  const gigColumns = [
    {
      title: 'Gig',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <Space>
          <div style={{ width: 48, height: 48, borderRadius: 4, overflow: 'hidden', backgroundColor: '#f0f0f0' }}>
            <img
              src={getImageUrl(record.featured_image, record)}
              alt={text}
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover',
              }}
              onError={(e) => {
                console.log('Image failed to load, using default');
                e.target.src = 'https://aezope.com/images/aezop-gig.png';
                e.target.onerror = null;
              }}
            />
          </div>
          <Link strong onClick={() => showDetailModal(record)} style={{ fontSize: '16px' }} ellipsis={{ rows: 2, tooltip: text }}>{text}</Link>
        </Space>
      )
    },
    {
      title: 'Starting Price (Birr)',
      dataIndex: 'basic_price',
      key: 'price',
      render: (price) => <Text strong>ETB {price}</Text>,
      sorter: (a, b) => a.basic_price - b.basic_price
    },
    {
      title: 'Your Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusTag(status)
    },
    {
      title: 'Approval Status',
      dataIndex: 'acceptance_status',
      key: 'acceptance_status',
      render: (status, record) => record.acceptance_status === 'rejected' ? (
        <Tooltip title="Your gig was rejected. Please edit it and resubmit.">{getAcceptanceStatusTag(status)}</Tooltip>
      ) : getAcceptanceStatusTag(status)
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => {
        const isRejected = record.acceptance_status === 'rejected';
        const isActive = record.status === 'active';
        return (
          <Space>
            <Tooltip title="View Details"><Button icon={<EyeOutlined />} onClick={() => showDetailModal(record)} disabled={loading} /></Tooltip>
            <Tooltip title="Edit Gig"><Button icon={<EditOutlined />} onClick={() => showEditModal(record)} disabled={loading} /></Tooltip>
            <Tooltip title={isRejected ? 'Cannot change status of a rejected gig' : (isActive ? 'Pause Gig' : 'Activate Gig')}>
              <Button icon={isActive ? <PauseOutlined /> : <PlayCircleOutlined />} onClick={() => handleToggleStatus(record)} disabled={isRejected || loading} />
            </Tooltip>
            <Tooltip title="Duplicate Gig"><Button icon={<CopyOutlined />} onClick={() => handleDuplicateGig(record.id)} disabled={loading} /></Tooltip>
            <Popconfirm
              title="Are you sure you want to delete this gig?"
              description="This action is irreversible."
              okText="Yes, Delete"
              okButtonProps={{ danger: true, loading: loading }}
              cancelText="No"
              onConfirm={() => handleDeleteGig(record.id)}
              disabled={loading}
            >
              <Tooltip title="Delete Gig"><Button icon={<DeleteOutlined />} danger disabled={loading} /></Tooltip>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  const renderMobileGigList = () => {
    const mobileActionsMenu = (record) => (
      <Menu>
        <Menu.Item key="toggle" onClick={() => handleToggleStatus(record)} disabled={record.acceptance_status === 'rejected' || loading}>
          <Space>{record.status === 'active' ? <PauseOutlined /> : <PlayCircleOutlined />}<span>{record.status === 'active' ? 'Pause' : 'Activate'}</span></Space>
        </Menu.Item>
        <Menu.Item key="duplicate" onClick={() => handleDuplicateGig(record.id)} disabled={loading}>
          <Space><CopyOutlined /><span>Duplicate</span></Space>
        </Menu.Item>
        <Popconfirm
          title="Are you sure you want to delete this gig?"
          okText="Yes, Delete"
          okButtonProps={{ danger: true, loading: loading }}
          cancelText="No"
          onConfirm={() => handleDeleteGig(record.id)}
          disabled={loading}
        >
          <Menu.Item key="delete" danger><Space><DeleteOutlined /><span>Delete</span></Space></Menu.Item>
        </Popconfirm>
      </Menu>
    );

    return (
      <List
        loading={loading}
        dataSource={gigs}
        rowKey="id"
        pagination={{ ...pagination, simple: true, onChange: (page, pageSize) => fetchGigs({ page, pageSize }) }}
        renderItem={gig => (
          <List.Item style={{ padding: 0, border: 'none' }}>
            <Card
              style={{ width: '100%', marginBottom: '16px' }}
              bordered={false}
              bodyStyle={{ padding: '12px' }}
              cover={
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: 8, left: 8, zIndex: 10 }}>{getAcceptanceStatusTag(gig.acceptance_status)}</div>
                  <div style={{ width: '100%', aspectRatio: '4/3', backgroundColor: '#f0f0f0' }}>
                    <img
                      alt={gig.title}
                      src={getImageUrl(gig.featured_image, gig)}
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover' 
                      }}
                      onError={(e) => {
                        console.log('Mobile image failed to load, using default');
                        e.target.src = 'https://aezope.com/images/aezop-gig.png';
                        e.target.onerror = null;
                      }}
                    />
                  </div>
                </div>
              }
            >
              <Title level={5} style={{ marginBottom: '8px', marginTop: '4px' }}>
                <Link onClick={() => showDetailModal(gig)} ellipsis={{ rows: 2, tooltip: gig.title }}>{gig.title}</Link>
              </Title>
              <div style={{ marginBottom: '12px' }}>
                <Text strong style={{ color: '#52c41a', fontSize: '1.1em' }}>Starts at ETB {gig.basic_price}</Text>
                <Divider type="vertical" />
                {getStatusTag(gig.status)}
              </div>
              <Divider style={{ margin: '12px 0' }} />
              <Space style={{ width: '100%', justifyContent: 'space-around' }}>
                <Button type="text" icon={<EyeOutlined />} onClick={() => showDetailModal(gig)} disabled={loading}>View</Button>
                <Button type="text" icon={<EditOutlined />} onClick={() => showEditModal(gig)} disabled={loading}>Edit</Button>
                <Dropdown overlay={mobileActionsMenu(gig)} trigger={['click']} disabled={loading}>
                  <Button type="text" icon={<EllipsisOutlined />} />
                </Dropdown>
              </Space>
            </Card>
          </List.Item>
        )}
      />
    );
  };

  const cardHeader = (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: !screens.sm ? '0 12px' : 0 }}>
      <Title level={4} style={{ margin: 0, marginRight: '16px', whiteSpace: 'nowrap' }}>My Gigs</Title>
      <Space>
        <Dropdown overlay={statusMenu}>
          <Tooltip title="Filter by Status">
            <Button shape={!screens.sm ? 'circle' : 'default'} icon={<FilterOutlined />} disabled={loading}>
              {!screens.sm ? null : (statusFilter === 'all' ? 'All Gigs' : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1))}
            </Button>
          </Tooltip>
        </Dropdown>
        <Tooltip title="Refresh Gigs">
          <Button onClick={handleRefresh} shape={!screens.sm ? 'circle' : 'default'} icon={<SyncOutlined />} loading={loading} />
        </Tooltip>
        <Tooltip title={post ? 'Create New Gig' : 'Gig posting is disabled'}>
          <Button 
            type="primary" 
            shape={!screens.sm ? 'circle' : 'default'} 
            icon={<PlusOutlined />} 
            onClick={showCreateModal} 
            disabled={!post || loading}
          >
            {!screens.sm ? null : 'Create New Gig'}
          </Button>
        </Tooltip>
      </Space>
    </div>
  );

  return (
    <div className="gig-management" style={{ padding: 0, margin: 0, width: '100%' }}>
      <Card
        title={cardHeader}
        style={{ border: !screens.sm ? 'none' : 'initial' }}
        headStyle={{ padding: !screens.sm ? '0' : undefined }}
        bodyStyle={{ padding: !screens.sm ? 0 : '24px' }}
      >
        {alertInfo.visible && (
          <Alert
            message={alertInfo.message}
            type={alertInfo.type}
            showIcon
            closable
            onClose={() => setAlertInfo({ ...alertInfo, visible: false })}
            style={{ marginBottom: '16px' }}
          />
        )}

        {screens.sm ? (
          <Table
            columns={gigColumns}
            dataSource={gigs}
            rowKey="id"
            loading={loading}
            scroll={{ x: 'max-content' }}
            pagination={{
              ...pagination,
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50'],
              onChange: (page, pageSize) => fetchGigs({ page, pageSize })
            }}
          />
        ) : (
          renderMobileGigList()
        )}
      </Card>

      <GigCreateEditModal
        visible={isModalVisible}
        isEditMode={isEditMode}
        gigId={gigId}
        onCancel={() => setIsModalVisible(false)}
        onSuccess={() => {
          setIsModalVisible(false);
          fetchGigs();
        }}
      />

      <GigDetailModal
        visible={isDetailModalVisible}
        gig={viewingGig}
        loading={detailLoading}
        onCancel={() => setIsDetailModalVisible(false)}
        onEdit={showEditModal}
      />
    </div>
  );
};

export default GigManagement;