import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  Typography,
  Space,
  Table,
  Modal,
  Button,
  Dropdown,
  Menu,
  Tag,
  Avatar,
  Image,
  List,
  Tooltip,
  Spin,
  Alert,
  Grid,
  Progress,
  Row,
  Col,
  Divider,
  Input,
  Descriptions,
  DatePicker,
  Empty,
} from 'antd';
import {
  EyeOutlined,
  FilterOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  UserOutlined,
  DollarOutlined,
  FileTextOutlined,
  DownOutlined,
  TeamOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  FileDoneOutlined,
  PlayCircleOutlined,
  StopOutlined,
  CopyOutlined,
} from '@ant-design/icons';
import axios from '../../../../api/axiosConfig';
import moment from 'moment';
import { fetchUser } from '../../../../services/api';

const { Title, Text, Paragraph } = Typography;
const { useBreakpoint } = Grid;
const { RangePicker } = DatePicker;

// Fetch freelancer name by ID
const fetchFreelancerName = async (freelancerId) => {
  try {
    const response = await axios.get('/public-freelancer-information', {
      params: { ids: freelancerId },
    });
    const freelancerData = response.data?.data?.[0];
    return freelancerData?.name || 'Unknown Freelancer';
  } catch (error) {
    console.error(`Failed to fetch freelancer name for ID ${freelancerId}:`, error.response?.data || error.message);
    return 'Unknown Freelancer';
  }
};

// Reusable component to get a status tag with timer for in-progress orders
const getStatusTag = (status, purchaseDate, deliveryDuration, disputeReason, showDisputeModal) => {
  const statusMap = {
    pending: { color: 'gold', icon: <ClockCircleOutlined />, text: 'Pending' },
    accepted: { color: 'lime', icon: <CheckCircleOutlined />, text: 'Accepted' },
    'in-progress': { color: 'blue', icon: <SyncOutlined spin />, text: 'In Progress' },
    delivered: { color: 'cyan', icon: <FileDoneOutlined />, text: 'Delivered' },
    completed: { color: 'success', icon: <CheckCircleOutlined />, text: 'Completed' },
    cancelled: { color: 'red', icon: <CloseCircleOutlined />, text: 'Cancelled' },
    disputed: { color: 'warning', icon: <ExclamationCircleOutlined />, text: 'Disputed' },
  };

  const { color, icon, text } = statusMap[status] || {
    color: 'default',
    icon: <SyncOutlined />,
    text: status?.charAt(0).toUpperCase() + status?.slice(1),
  };

  if (status === 'in-progress' && purchaseDate && deliveryDuration) {
    const start = moment(purchaseDate);
    const delivery = start.clone().add(deliveryDuration, 'days');
    const now = moment();
    const duration = moment.duration(delivery.diff(now));
    const days = Math.floor(duration.asDays());
    const hours = Math.floor(duration.asHours() % 24);
    const minutes = Math.floor(duration.asMinutes() % 60);
    const seconds = Math.floor(duration.asSeconds() % 60);
    const isExpired = duration.asSeconds() <= 0;
    const timeText = isExpired ? 'Overdue' : `${days}d ${hours}h ${minutes}m ${seconds}s`;

    return (
      <Tooltip title={`Time Remaining: ${timeText}`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <Tag color={color} icon={icon}>{text}</Tag>
          <Text style={{ color: '#ff4d4f', fontSize: '14px', fontWeight: 'bold' }}>{timeText}</Text>
        </div>
      </Tooltip>
    );
  }

  if (status === 'disputed') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <Tag color={color} icon={icon}>{text}</Tag>
        <Button
          type="link"
          size="small"
          onClick={() => showDisputeModal(disputeReason)}
          style={{ padding: 0, height: 'auto', fontSize: '12px' }}
        >
          View Dispute
        </Button>
      </div>
    );
  }

  return <Tag color={color} icon={icon}>{text}</Tag>;
};

// Reusable function to get progress percentage
const getProgressPercent = (status) => {
  const progressMap = {
    pending: 10,
    accepted: 25,
    'in-progress': 50,
    disputed: 40,
    delivered: 80,
    completed: 100,
    cancelled: 0,
  };
  return progressMap[status] || 0;
};

const ManageOrderedGigs = () => {
  const screens = useBreakpoint();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    package_type: 'all',
    dateRange: [],
  });
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [alertInfo, setAlertInfo] = useState({ visible: false, message: '', type: 'success' });
  const [isDisputeModalVisible, setIsDisputeModalVisible] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const searchInputRef = useRef(null);

  const showAlert = (message, type = 'success', duration = 4000) => {
    setAlertInfo({ visible: true, message, type });
    setTimeout(() => setAlertInfo({ visible: false, message: '', type: 'success' }), duration);
  };

  const copyOrderDetails = (order) => {
    const details = `
Order ID: ${order.id}
Invoice Number: ${order.invoice_number || 'N/A'}
Gig Title: ${order.gig?.title || 'N/A'}
Gig ID: ${order.gig_id || 'N/A'}
Client: ${order.user?.name || 'Unknown Client'}
Client ID: ${order.user?.id || 'N/A'}
Client Email: ${order.user?.email || 'N/A'}
Freelancer: ${order.gig?.user?.username || 'Unknown Freelancer'}
Freelancer ID: ${order.gig?.user?.id || 'N/A'}
Freelancer Email: ${order.gig?.user?.email || 'N/A'}
Price: ETB ${order.price}
Package: ${order.package_type?.charAt(0).toUpperCase() + order.package_type?.slice(1)}
Status: ${order.status}
Purchase Date: ${moment(order.purchase_date).format('MMM Do YYYY, h:mm A')}
Delivery Duration: ${order.delivery_duration} days
Payment Phone: ${order.phone_number || 'N/A'}
Payment Description: ${order.payment_description || 'N/A'}
Dispute Reason: ${order.dispute_reason || 'N/A'}
    `.trim();
    navigator.clipboard.writeText(details).then(() => {
      showAlert('Order details copied to clipboard.', 'success', 2000);
    }).catch(() => {
      showAlert('Failed to copy order details.', 'error');
    });
  };

  const calculateTimeRemaining = (purchaseDate, deliveryDuration) => {
    const start = moment(purchaseDate);
    const delivery = start.clone().add(deliveryDuration, 'days');
    const now = moment();
    const duration = moment.duration(delivery.diff(now));
    const days = Math.floor(duration.asDays());
    const hours = Math.floor(duration.asHours() % 24);
    const minutes = Math.floor(duration.asMinutes() % 60);
    const seconds = Math.floor(duration.asSeconds() % 60);
    return { days, hours, minutes, seconds, isExpired: duration.asSeconds() <= 0 };
  };

  const fetchOrders = useCallback(async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const params = {
        page,
        pageSize,
        search: filters.search || undefined,
        status: filters.status === 'all' ? undefined : filters.status,
        package_type: filters.package_type === 'all' ? undefined : filters.package_type,
        startDate: filters.dateRange?.[0]?.toISOString() || undefined,
        endDate: filters.dateRange?.[1]?.toISOString() || undefined,
      };
      const response = await axios.get('/admin/orders', { params });
      const { data, total, current_page, per_page } = response.data;

      const transformedOrders = await Promise.all(
        Array.isArray(data) ? data.map(async (order) => {
          let freelancerName = order.gig?.user?.username || 'Unknown Freelancer';
          if (freelancerName === 'Unknown Freelancer' && order.gig?.user?.id) {
            freelancerName = await fetchFreelancerName(order.gig.user.id);
          }
          const timer = order.status === 'in-progress' && order.purchase_date && order.delivery_duration
            ? calculateTimeRemaining(order.purchase_date, order.delivery_duration)
            : null;
          return {
            ...order,
            gig: {
              ...order.gig,
              user: {
                ...order.gig?.user,
                username: freelancerName,
              },
            },
            timer,
          };
        }) : []
      );

      setOrders(transformedOrders);
      setPagination({ current: current_page, pageSize: per_page, total });
    } catch (error) {
      console.error('Failed to fetch orders:', error.response?.data || error.message);
      showAlert('Failed to load orders. Please check your permissions or network connection.', 'error');
      setOrders([]);
      setPagination(prev => ({ ...prev, total: 0 }));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const interval = setInterval(() => {
      setOrders(prevOrders =>
        prevOrders.map(order => {
          if (order.status === 'in-progress' && order.purchase_date && order.delivery_duration) {
            return { ...order, timer: calculateTimeRemaining(order.purchase_date, order.delivery_duration) };
          }
          return order;
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchUser()
      .then((user) => {
        if (user) {
          fetchOrders(pagination.current, pagination.pageSize);
        } else {
          showAlert('Please login to view orders.', 'warning');
        }
      })
      .catch((err) => {
        console.error('Session initialization failed:', err);
        showAlert('Failed to initialize your session. Please log in again.', 'error');
      });
  }, [fetchOrders]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  const handleRefresh = () => {
    setFilters({ search: '', status: 'all', package_type: 'all', dateRange: [] });
    setPagination(prev => ({ ...prev, current: 1 }));
    showAlert('Filters cleared. Refreshing order list.', 'info', 2000);
    if (searchInputRef.current) {
      searchInputRef.current.input.value = '';
    }
  };

  const handleUpdateStatus = async (orderId, status) => {
    setLoading(true);
    try {
      await axios.put(`/admin/orders/${orderId}/status`, { status });
      const statusText = status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
      showAlert(`Order #${orderId} status updated to "${statusText}".`, 'success');
      fetchOrders(pagination.current, pagination.pageSize);
    } catch (error) {
      console.error('Status update error:', error.response?.data || error.message);
      showAlert(error.response?.data?.message || 'Failed to update order status.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPayment = async (orderId) => {
    setLoading(true);
    try {
      await axios.post(`/admin/orders/${orderId}/confirm-payment`);
      showAlert(`Payment for Order #${orderId} has been confirmed.`, 'success');
      fetchOrders(pagination.current, pagination.pageSize);
    } catch (error) {
      console.error('Payment confirmation error:', error.response?.data || error.message);
      showAlert(error.response?.data?.message || 'Failed to confirm payment.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStartChat = (userId, type) => {
    if (!userId) {
      showAlert(`Cannot start chat: ${type} ID not available.`, 'error');
      return;
    }
    window.location.href = `/messages/${userId}`;
  };

  const showDetailModal = async (order) => {
    setIsDetailModalVisible(true);
    setDetailLoading(true);
    try {
      const response = await axios.get(`/admin/orders/${order.id}`);
      let freelancerName = response.data.gig?.user?.username || 'Unknown Freelancer';
      if (freelancerName === 'Unknown Freelancer' && response.data.gig?.user?.id) {
        freelancerName = await fetchFreelancerName(response.data.gig.user.id);
      }
      setViewingOrder({
        ...response.data,
        gig: {
          ...response.data.gig,
          user: {
            ...response.data.gig?.user,
            username: freelancerName,
          },
        },
      });
    } catch (error) {
      console.error('Failed to fetch order details:', error.response?.data || error.message);
      showAlert(error.response?.data?.message || 'Could not load order details.', 'error');
      setIsDetailModalVisible(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const showDisputeModal = (reason) => {
    setDisputeReason(reason || 'No reason provided.');
    setIsDisputeModalVisible(true);
  };

  const statusMenu = (
    <Menu onClick={({ key }) => handleFilterChange('status', key)} selectedKeys={[filters.status]}>
      <Menu.Item key="all">All Statuses</Menu.Item>
      <Menu.Item key="pending">Pending</Menu.Item>
      <Menu.Item key="accepted">Accepted</Menu.Item>
      <Menu.Item key="in-progress">In-Progress</Menu.Item>
      <Menu.Item key="delivered">Delivered</Menu.Item>
      <Menu.Item key="completed">Completed</Menu.Item>
      <Menu.Item key="cancelled">Cancelled</Menu.Item>
      <Menu.Item key="disputed">Disputed</Menu.Item>
    </Menu>
  );

  const packageMenu = (
    <Menu onClick={({ key }) => handleFilterChange('package_type', key)} selectedKeys={[filters.package_type]}>
      <Menu.Item key="all">All Packages</Menu.Item>
      <Menu.Item key="basic">Basic</Menu.Item>
      <Menu.Item key="standard">Standard</Menu.Item>
      <Menu.Item key="premium">Premium</Menu.Item>
    </Menu>
  );

  const getActionsMenu = (record) => {
    const { status, id } = record;
    const actions = [
      { key: 'accepted', label: 'Set to Accepted', icon: <CheckCircleOutlined /> },
      { key: 'in-progress', label: 'Set to In-Progress', icon: <PlayCircleOutlined /> },
      { key: 'delivered', label: 'Set to Delivered', icon: <FileDoneOutlined /> },
      { key: 'completed', label: 'Set to Completed', icon: <CheckCircleOutlined /> },
      { key: 'cancelled', label: 'Set to Cancelled', icon: <StopOutlined />, danger: true },
    ];

    const possibleActions = actions.filter(action => action.key !== status);
    if (status === 'pending') {
      possibleActions.unshift({ key: 'confirm-payment', label: 'Confirm Payment', icon: <SafetyCertificateOutlined /> });
    }

    if (possibleActions.length === 0) return null;

    return (
      <Menu onClick={({ key }) => {
        if (key === 'confirm-payment') {
          handleConfirmPayment(id);
        } else {
          handleUpdateStatus(id, key);
        }
      }}>
        {possibleActions.map(action => (
          <Menu.Item key={action.key} icon={action.icon} danger={action.danger}>
            {action.label}
          </Menu.Item>
        ))}
      </Menu>
    );
  };

  const orderColumns = [
    {
      title: 'Order / Gig',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <Space>
          <Avatar src={record.gig?.featured_image} shape="square" size={48} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Link strong onClick={() => showDetailModal(record)} style={{ fontSize: '14px', maxWidth: 250 }} ellipsis={{ tooltip: record.gig?.title }}>
              {record.gig?.title || 'N/A'}
            </Link>
          </div>
        </Space>
      ),
    },
    {
      title: 'Invoice Number',
      key: 'invoice_number',
      render: (_, record) => <Text copyable>{record.invoice_number || 'N/A'}</Text>,
    },
    {
      title: 'Client / Freelancer',
      key: 'parties',
      render: (_, record) => (
        <Space direction="vertical" size="small">
  <Tooltip title={`Client: ${record.user?.name}`}>
    <Link to={`/profile/${record.user?.id}`} style={{ display: 'flex', alignItems: 'center' }}>
      <Text ellipsis style={{ maxWidth: 150, color: 'blue' }}>{record.user?.name || 'Unknown Client'}</Text>
    </Link>
  </Tooltip>
  <Tooltip title={`Freelancer: ${record.gig?.user?.username}`}>
    <Link to={`/profile/${record.gig?.user?.id}`} style={{ display: 'flex', alignItems: 'center' }}>
      <Text ellipsis style={{ maxWidth: 150, color: 'blue' }}>{record.gig?.user?.username || 'Unknown Freelancer'}</Text>
    </Link>
  </Tooltip>
</Space>
      ),
    },
    {
      title: 'Price (ETB)',
      dataIndex: 'price',
      key: 'price',
      render: (price, record) => (
        <>
          <Text strong>ETB {price}</Text>
          <br />
          <Text type="secondary">{record.package_type?.charAt(0).toUpperCase() + record.package_type?.slice(1)}</Text>
        </>
      ),
      sorter: (a, b) => a.price - b.price,
    },
    {
      title: 'Purchase Date',
      dataIndex: 'purchase_date',
      key: 'purchase_date',
      render: (date) => <Text>{moment(date).format('MMM Do YYYY, h:mm A')}</Text>,
      sorter: (a, b) => moment(a.purchase_date).unix() - moment(b.purchase_date).unix(),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => getStatusTag(status, record.purchase_date, record.delivery_duration, record.dispute_reason, showDisputeModal),
    },
    {
      title: 'Progress',
      dataIndex: 'status',
      key: 'progress',
      render: (status) => (
        <Progress
          percent={getProgressPercent(status)}
          size="small"
          status={status === 'cancelled' || status === 'disputed' ? 'exception' : 'active'}
        />
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => {
        const actionsMenu = getActionsMenu(record);
        return (
          <Space>
            <Tooltip title="View Order Details">
              <Button icon={<EyeOutlined />} onClick={() => showDetailModal(record)} disabled={loading} size="middle" />
            </Tooltip>
            <Tooltip title="Chat with Client">
              <Button
                icon={<UserOutlined />}
                onClick={() => handleStartChat(record.user?.id, 'Client')}
                disabled={loading || !record.user?.id}
                size="middle"
                style={{ color: '#1890ff', borderColor: '#1890ff' }}
              />
            </Tooltip>
            <Tooltip title="Chat with Freelancer">
              <Button
                icon={<TeamOutlined />}
                onClick={() => handleStartChat(record.gig?.user?.id, 'Freelancer')}
                disabled={loading || !record.gig?.user?.id}
                size="middle"
                style={{ color: '#52c41a', borderColor: '#52c41a' }}
              />
            </Tooltip>
            {actionsMenu && (
              <Dropdown overlay={actionsMenu} trigger={['click']} disabled={loading}>
                <Button size="middle">Manage <DownOutlined /></Button>
              </Dropdown>
            )}
          </Space>
        );
      },
    },
  ];

  const renderMobileOrderList = () => (
    <List
      loading={loading}
      dataSource={orders}
      rowKey="id"
      pagination={{ ...pagination, simple: true, onChange: (page, pageSize) => fetchOrders(page, pageSize) }}
      renderItem={(order) => (
        <List.Item style={{ padding: 0 }}>
          <Card style={{ width: '100%', border: 'none' }} bodyStyle={{ padding: 0 }}>
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, zIndex: 10 }}>
                {getStatusTag(order.status, order.purchase_date, order.delivery_duration, order.dispute_reason, showDisputeModal)}
              </div>
              <Image
                alt={order.gig?.title}
                src={order.gig?.featured_image || 'https://via.placeholder.com/400x300?text=No+Image'}
                style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', margin: 0 }}
                preview={false}
                onClick={() => showDetailModal(order)}
              />
            </div>
            <Card.Meta
              title={
                <Link onClick={() => showDetailModal(order)} ellipsis={{ rows: 2, tooltip: order.gig?.title }} style={{ margin: 0 }}>
                  {order.gig?.title || 'N/A'}
                </Link>
              }
              description={<Text copyable style={{ margin: 0 }}>{order.invoice_number}</Text>}
            />
            <Divider style={{ margin: 0 }} />
            <Descriptions column={1} size="small" contentStyle={{ margin: 0 }} labelStyle={{ margin: 0 }}>
              <Descriptions.Item label="Gig ID">{order.gig_id || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label="Client">
                <Link to={`/admin/users/${order.user?.id}`} style={{ margin: 0 }}>{order.user?.name || 'Unknown Client'}</Link>
              </Descriptions.Item>
              <Descriptions.Item label="Client ID">{order.user?.id || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label="Freelancer">
                <Link to={`/admin/users/${order.gig?.user?.id}`} style={{ margin: 0 }}>{order.gig?.user?.username || 'Unknown Freelancer'}</Link>
              </Descriptions.Item>
              <Descriptions.Item label="Freelancer ID">{order.gig?.user?.id || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label="Price">ETB {order.price} ({order.package_type?.charAt(0).toUpperCase() + order.package_type?.slice(1)})</Descriptions.Item>
              <Descriptions.Item label="Status">{getStatusTag(order.status, order.purchase_date, order.delivery_duration, order.dispute_reason, showDisputeModal)}</Descriptions.Item>
              <Descriptions.Item label="Purchased">{moment(order.purchase_date).format('MMM Do YYYY')}</Descriptions.Item>
            </Descriptions>
            <Progress
              percent={getProgressPercent(order.status)}
              status={order.status === 'cancelled' || order.status === 'disputed' ? 'exception' : 'active'}
              style={{ margin: 0 }}
            />
            <Divider style={{ margin: 0 }} />
            <Space style={{ width: '100%', justifyContent: 'space-around', flexWrap: 'wrap', margin: 0 }}>
              <Tooltip title="View Order Details">
                <Button type="text" icon={<EyeOutlined />} onClick={() => showDetailModal(order)} disabled={loading} size="middle">
                  Details
                </Button>
              </Tooltip>
              <Tooltip title="Chat with Client">
                <Button
                  type="text"
                  icon={<UserOutlined />}
                  onClick={() => handleStartChat(order.user?.id, 'Client')}
                  disabled={loading || !order.user?.id}
                  size="middle"
                  style={{ color: '#1890ff', margin: 0 }}
                >
                  Chat Client
                </Button>
              </Tooltip>
              <Tooltip title="Chat with Freelancer">
                <Button
                  type="text"
                  icon={<TeamOutlined />}
                  onClick={() => handleStartChat(order.gig?.user?.id, 'Freelancer')}
                  disabled={loading || !order.gig?.user?.id}
                  size="middle"
                  style={{ color: '#52c41a', margin: 0 }}
                >
                  Chat Freelancer
                </Button>
              </Tooltip>
              <Dropdown overlay={getActionsMenu(order)} trigger={['click']} disabled={loading}>
                <Button type="text" size="middle" style={{ margin: 0 }}>Manage <DownOutlined /></Button>
              </Dropdown>
            </Space>
          </Card>
        </List.Item>
      )}
    />
  );

  const cardHeader = screens.md ? (
    <Row justify="space-between" align="middle" gutter={[8, 8]} style={{ width: '100%', padding: '0' }}>
      <Col flex="1 1 auto" style={{ minWidth: 0 }}>
        <Title level={4} style={{ margin: 0 }} ellipsis>Manage All Orders</Title>
      </Col>
      <Col flex="0 0 auto">
        <Space wrap>
          <Input.Search
            ref={searchInputRef}
            placeholder="Search by Gig, Client, Freelancer..."
            onSearch={(value) => handleFilterChange('search', value)}
            onChange={(e) => !e.target.value && handleFilterChange('search', '')}
            style={{ width: screens.xs ? '100%' : 240, margin: '0' }}
            allowClear
            enterButton={<SearchOutlined />}
            loading={loading}
          />
          <Tooltip title="Refresh & Clear Filters">
            <Button onClick={handleRefresh} icon={<SyncOutlined />} loading={loading} />
          </Tooltip>
          <Dropdown overlay={statusMenu} trigger={['click']} disabled={loading}>
            <Button icon={<FilterOutlined />}>
              {filters.status === 'all' ? 'Status' : filters.status.charAt(0).toUpperCase() + filters.status.slice(1)}
            </Button>
          </Dropdown>
          <Dropdown overlay={packageMenu} trigger={['click']} disabled={loading}>
            <Button icon={<FilterOutlined />}>
              {filters.package_type === 'all' ? 'Package' : filters.package_type.charAt(0).toUpperCase() + filters.package_type.slice(1)}
            </Button>
          </Dropdown>
          <RangePicker
            style={{ width: screens.xs ? '100%' : 240, margin: '0' }}
            onChange={(dates) => handleFilterChange('dateRange', dates)}
            disabled={loading}
          />
        </Space>
      </Col>
    </Row>
  ) : (
    <>
      <Row justify="space-between" align="middle" gutter={[8, 8]} style={{ width: '100%', padding: '8px 0' }}>
        <Col flex="1 1 auto" style={{ minWidth: 0 }}>
          <Title level={4} style={{ margin: 0 }} ellipsis>Manage All Orders</Title>
        </Col>
        <Col flex="0 0 auto">
          <Space size="small">
            <Input.Search
              ref={searchInputRef}
              placeholder="Search by Gig, Client, Freelancer..."
              onSearch={(value) => handleFilterChange('search', value)}
              onChange={(e) => !e.target.value && handleFilterChange('search', '')}
              style={{ width: 'calc(100% - 40px)', margin: '0 8px' }}
              allowClear
              enterButton={<SearchOutlined />}
              loading={loading}
            />
            <Tooltip title="Refresh & Clear Filters">
              <Button onClick={handleRefresh} icon={<SyncOutlined />} loading={loading} />
            </Tooltip>
          </Space>
        </Col>
      </Row>
      <Row justify="start" align="middle" gutter={[4, 4]} style={{ width: '100%', padding: '0', overflow: 'visible' }}>
        <Col flex="0 0 auto">
          <Space size={4}>
            <Dropdown overlay={statusMenu} trigger={['click']} disabled={loading}>
              <Button size="small" icon={<FilterOutlined />}>
                {filters.status === 'all' ? 'Status' : filters.status.charAt(0).toUpperCase() + filters.status.slice(1)}
              </Button>
            </Dropdown>
            <Dropdown overlay={packageMenu} trigger={['click']} disabled={loading}>
              <Button size="small" icon={<FilterOutlined />}>
                {filters.package_type === 'all' ? 'Package' : filters.package_type.charAt(0).toUpperCase() + filters.package_type.slice(1)}
              </Button>
            </Dropdown>
            <RangePicker
              style={{ width: 160, margin: '0 4px' }}
              size="small"
              onChange={(dates) => handleFilterChange('dateRange', dates)}
              disabled={loading}
            />
          </Space>
        </Col>
      </Row>
    </>
  );

  const renderDetailModal = () => (
    <Modal
      title={
        <Space>
          <FileTextOutlined />
          <Title level={4} style={{ margin: 0 }}>Order Details: #{viewingOrder?.invoice_number}</Title>
        </Space>
      }
      open={isDetailModalVisible}
      onCancel={() => setIsDetailModalVisible(false)}
      width={screens.lg ? '60vw' : '90vw'}
      destroyOnClose
      footer={
        <Space>
          <Button
            key="copy"
            icon={<CopyOutlined />}
            onClick={() => copyOrderDetails(viewingOrder)}
            disabled={loading || !viewingOrder}
          >
            Copy Details
          </Button>
          <Button
            key="back"
            onClick={() => setIsDetailModalVisible(false)}
            disabled={loading}
          >
            Back
          </Button>
          {viewingOrder?.status === 'pending' && (
            <Button
              key="confirm-payment"
              type="primary"
              icon={<SafetyCertificateOutlined />}
              onClick={() => handleConfirmPayment(viewingOrder.id)}
              loading={loading}
            >
              Confirm Payment
            </Button>
          )}
          <Button
            key="close"
            type="primary"
            onClick={() => setIsDetailModalVisible(false)}
            disabled={loading}
          >
            Close
          </Button>
        </Space>
      }
    >
      {detailLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <Spin size="large" />
        </div>
      ) : !viewingOrder ? (
        <Empty description="No order data available" />
      ) : (
        <Row gutter={[16, 16]} style={{ padding: screens.xs ? '8px' : '16px' }}>
          <Col xs={24} md={12}>
            {viewingOrder.gig?.featured_image && (
              <Card
                bordered={false}
                style={{ marginBottom: 16, background: '#f9f9f9' }}
                cover={
                  <Image
                    src={viewingOrder.gig.featured_image}
                    alt="Gig Featured Image"
                    style={{ maxHeight: '250px', objectFit: 'cover', borderRadius: '8px' }}
                  />
                }
              >
                <Card.Meta description={<Text type="secondary">Gig Featured Image</Text>} />
              </Card>
            )}
            <Card
              title={<Space><FileTextOutlined /> Order Summary</Space>}
              bordered={false}
              style={{ marginBottom: 16, background: '#f9f9f9' }}
            >
              <Descriptions bordered column={1} size="small" labelStyle={{ width: '40%' }} contentStyle={{ fontSize: screens.xs ? 12 : 14 }}>
                <Descriptions.Item label="Gig Title">
                  <Link to={`/gigs/${viewingOrder.gig_id}`}>{viewingOrder.gig?.title || 'N/A'}</Link>
                </Descriptions.Item>
                <Descriptions.Item label="Gig ID">{viewingOrder.gig_id || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Status">
                  {getStatusTag(viewingOrder.status, viewingOrder.purchase_date, viewingOrder.delivery_duration, viewingOrder.dispute_reason, showDisputeModal)}
                </Descriptions.Item>
                <Descriptions.Item label="Price">ETB {viewingOrder.price}</Descriptions.Item>
                <Descriptions.Item label="Package">
                  {viewingOrder.package_type?.charAt(0).toUpperCase() + viewingOrder.package_type?.slice(1)}
                </Descriptions.Item>
                <Descriptions.Item label="Purchase Date">
                  {moment(viewingOrder.purchase_date).format('MMM Do YYYY, h:mm A')}
                </Descriptions.Item>
                <Descriptions.Item label="Delivery Duration">{viewingOrder.delivery_duration} days</Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card
              title={<Space><UserOutlined /> Participant Information</Space>}
              bordered={false}
              style={{ marginBottom: 16, background: '#f9f9f9' }}
            >
              <Descriptions bordered column={1} size="small" labelStyle={{ width: '40%' }} contentStyle={{ fontSize: screens.xs ? 12 : 14 }}>
                <Descriptions.Item label="Client Name">
                  <Link to={`/admin/users/${viewingOrder.user?.id}`}>{viewingOrder.user?.name || 'Unknown Client'}</Link>
                </Descriptions.Item>
                <Descriptions.Item label="Client ID">{viewingOrder.user?.id || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Client Email">{viewingOrder.user?.email || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Freelancer">
                  <Link to={`/admin/users/${viewingOrder.gig?.user?.id}`}>{viewingOrder.gig?.user?.username || 'Unknown Freelancer'}</Link>
                </Descriptions.Item>
                <Descriptions.Item label="Freelancer ID">{viewingOrder.gig?.user?.id || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Freelancer Email">{viewingOrder.gig?.user?.email || 'N/A'}</Descriptions.Item>
              </Descriptions>
            </Card>
            <Card
              title={<Space><DollarOutlined /> Payment Information</Space>}
              bordered={false}
              style={{ marginBottom: 16, background: '#f9f9f9' }}
            >
              <Descriptions bordered column={1} size="small" labelStyle={{ width: '40%' }} contentStyle={{ fontSize: screens.xs ? 12 : 14 }}>
                <Descriptions.Item label="Payment Phone">{viewingOrder.phone_number || 'N/A'}</Descriptions.Item>
                <Descriptions.Item label="Payment Description">{viewingOrder.payment_description || 'N/A'}</Descriptions.Item>
              </Descriptions>
            </Card>
            {viewingOrder.status === 'disputed' && (
              <Card
                title={<Space><ExclamationCircleOutlined /> Dispute Information</Space>}
                bordered={false}
                style={{ background: '#f9f9f9' }}
              >
                <Alert
                  message="This order is currently in dispute."
                  description={<Paragraph><strong>Reason:</strong> {viewingOrder.dispute_reason || 'No reason provided.'}</Paragraph>}
                  type="warning"
                  showIcon
                />
              </Card>
            )}
          </Col>
        </Row>
      )}
    </Modal>
  );

  return (
    <div className="order-management" style={{ padding: screens.md ? '16px' : 0, margin: 0, width: '100%' }}>
      <Card
        title={cardHeader}
        bordered={false}
        bodyStyle={{ padding: screens.md ? '24px' : 0 }}
      >
        {alertInfo.visible && (
          <Alert
            message={alertInfo.message}
            type={alertInfo.type}
            showIcon
            closable
            onClose={() => setAlertInfo({ ...alertInfo, visible: false })}
            style={{ marginBottom: screens.md ? '16px' : 0, margin: screens.md ? '0' : '0 8px' }}
          />
        )}
        {screens.md ? (
          <Table
            columns={orderColumns}
            dataSource={orders}
            rowKey="id"
            loading={loading}
            scroll={{ x: 'max-content' }}
            pagination={{ ...pagination, showSizeChanger: true, pageSizeOptions: ['10', '20', '50'], onChange: (page, pageSize) => fetchOrders(page, pageSize) }}
          />
        ) : (
          renderMobileOrderList()
        )}
      </Card>

      {renderDetailModal()}

      <Modal
        title={<Space><ExclamationCircleOutlined /> Dispute Reason</Space>}
        open={isDisputeModalVisible}
        onCancel={() => setIsDisputeModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsDisputeModalVisible(false)} disabled={loading}>
            Close
          </Button>,
        ]}
        width={screens.lg ? 600 : screens.sm ? 'calc(40vw + 100px)' : 'calc(50vw + 150px)'}
      >
        <Text>{disputeReason}</Text>
      </Modal>
    </div>
  );
};

export default ManageOrderedGigs;