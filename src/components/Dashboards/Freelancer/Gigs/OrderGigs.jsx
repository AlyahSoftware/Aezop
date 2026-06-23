import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Card,
  Typography,
  Space,
  Table,
  Button,
  Dropdown,
  Menu,
  Tag,
  Avatar,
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
  Modal,
  Image,
} from 'antd';
import {
  EyeOutlined,
  FilterOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileDoneOutlined,
  MessageOutlined,
  DownOutlined,
  PlayCircleOutlined,
  CheckOutlined,
  StopOutlined,
  TagsOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import axios from '../../../../api/axiosConfig.js';
import { fetchUser } from '../../../../services/api';
import moment from 'moment';
import OrderDetailsModal from './OrderDetailsModal';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const OrderGigs = () => {
  const screens = useBreakpoint();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [packageFilter, setPackageFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [alertInfo, setAlertInfo] = useState({ visible: false, message: '', type: 'success' });
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [isDisputeModalVisible, setIsDisputeModalVisible] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');

  const isInitialMount = useRef(true);

  const showAlert = (message, type = 'success', duration = 4000) => {
    setAlertInfo({ visible: true, message, type });
    setTimeout(() => {
      setAlertInfo({ visible: false, message: '', type: 'success' });
    }, duration);
  };

  const fetchClientName = async (clientId) => {
    try {
      const response = await axios.get('/public-client-information', {
        params: { ids: clientId },
      });
      const clientData = response.data?.data?.[0];
      return clientData?.name || 'Unknown Client';
    } catch (error) {
      console.error(`Failed to fetch client name for ID ${clientId}:`, error.response?.data || error.message);
      return 'Unknown Client';
    }
  };

  const fetchOrders = async (page, pageSize) => {
    setLoading(true);
    try {
      const response = await axios.get('/freelancer/orders', {
        params: {
          page: page,
          pageSize: pageSize,
          status: statusFilter === 'all' ? undefined : statusFilter,
          package_type: packageFilter === 'all' ? undefined : packageFilter,
          search: searchQuery || undefined,
        },
      });
      const data = response.data?.data || response.data;
      if (Array.isArray(data)) {
        const ordersWithClientNames = await Promise.all(
          data.map(async (order) => {
            let clientName = order.client?.name || 'Unknown Client';
            if (clientName === 'Unknown Client' && order.client?.id) {
              clientName = await fetchClientName(order.client.id);
            }
            return { ...order, client: { ...order.client, name: clientName } };
          })
        );
        setOrders(ordersWithClientNames);
        setPagination({
          current: page,
          pageSize: pageSize,
          total: response.data?.total || data.length,
        });
      } else {
        console.warn('Received non-array data for orders:', data);
        setOrders([]);
        setPagination((prev) => ({ ...prev, total: 0, current: 1 }));
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error.response?.data || error.message);
      showAlert('Failed to load orders. Please try refreshing the page.', 'error');
      setOrders([]);
    } finally {
      setLoading(false);
    }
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

  useEffect(() => {
    const interval = setInterval(() => {
      setOrders((prevOrders) =>
        prevOrders.map((order) => {
          if (order.status === 'in-progress' && order.purchase_date && order.delivery_duration) {
            return { ...order, timer: calculateTimeRemaining(order.purchase_date, order.delivery_duration) };
          }
          return order;
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, [orders]);

  useEffect(() => {
    fetchUser()
      .then((user) => {
        if (user) {
          fetchOrders(1, pagination.pageSize);
        } else {
          showAlert('Please login to view your orders.', 'warning');
        }
      })
      .catch((err) => {
        console.error('Session initialization failed:', err);
        showAlert('Failed to initialize your session. Please log in again.', 'error');
      });
  }, []);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    fetchOrders(1, pagination.pageSize);
  }, [statusFilter, packageFilter, searchQuery]);

  const handleRefresh = () => {
    if (statusFilter === 'all' && packageFilter === 'all' && searchQuery === '') {
      fetchOrders(1, pagination.pageSize);
    } else {
      setSearchQuery('');
      setStatusFilter('all');
      setPackageFilter('all');
    }
    showAlert('Refreshing orders...', 'info', 1500);
  };

  const handleUpdateStatus = async (orderId, status) => {
    setUpdatingStatus(true);
    try {
      await axios.put(`/freelancer/orders/${orderId}/status`, { status });
      const statusText = status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
      showAlert(`Order status updated to "${statusText}".`, 'success', 3000);
      await fetchOrders(pagination.current, pagination.pageSize);
    } catch (error) {
      console.error('Status update error:', error.response?.data || error.message);
      showAlert(error.response?.data?.message || 'Failed to update order status.', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleStartChat = (clientId) => {
    if (!clientId) {
      showAlert('Cannot start chat: Client ID not available.', 'error');
      return;
    }
    navigate(`/aezop-freelancer/messages/${clientId}`);
  };

  const showDetailModal = async (order) => {
    setIsDetailModalVisible(true);
    setDetailLoading(true);
    try {
      const response = await axios.get(`/freelancer/orders/${order.id}`);
      let clientName = response.data.client?.name || 'Unknown Client';
      if (clientName === 'Unknown Client' && response.data.client?.id) {
        clientName = await fetchClientName(response.data.client.id);
      }
      setViewingOrder({
        ...response.data,
        client: { id: response.data.client?.id || null, name: clientName },
      });
    } catch (error) {
      console.error('Failed to fetch order details:', error.response?.data || error.message);
      showAlert(error.response?.data?.message || 'Failed to load order details.', 'error');
      setIsDetailModalVisible(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const showDisputeModal = (order) => {
    setDisputeReason(order.dispute_reason || 'No reason provided.');
    setIsDisputeModalVisible(true);
  };

  const getProgressPercent = (status) => {
    const progressMap = {
      pending: 10,
      accepted: 25,
      'in-progress': 50,
      delivered: 80,
      completed: 100,
      cancelled: 0,
      disputed: 40,
    };
    return progressMap[status] || 0;
  };

  const getStatusTag = (status, orderId, purchaseDate, deliveryDuration, disputeReason) => {
    const statusMap = {
      pending: { color: 'gold', icon: <ClockCircleOutlined />, text: 'Pending' },
      accepted: { color: 'lime', icon: <CheckOutlined />, text: 'Accepted' },
      'in-progress': { color: 'blue', icon: <SyncOutlined spin />, text: 'In-Progress' },
      delivered: { color: 'cyan', icon: <FileDoneOutlined />, text: 'Delivered' },
      completed: { color: 'success', icon: <CheckCircleOutlined />, text: 'Completed' },
      cancelled: { color: 'error', icon: <StopOutlined />, text: 'Cancelled' },
      disputed: { color: 'warning', icon: <ExclamationCircleOutlined />, text: 'Disputed' },
    };
    const { color, icon, text } = statusMap[status] || {
      color: 'default',
      icon: <SyncOutlined />,
      text: status?.charAt(0).toUpperCase() + status?.slice(1),
    };

    if (status === 'in-progress' && purchaseDate && deliveryDuration) {
      const { days, hours, minutes, seconds, isExpired } = calculateTimeRemaining(purchaseDate, deliveryDuration);
      const timeText = isExpired
        ? 'Overdue'
        : `${days}d ${hours}h ${minutes}m ${seconds}s`;
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <Tag color={color} icon={icon}>
            {text}
          </Tag>
          <Text style={{ color: '#ff0000', fontSize: '14px' }}>
            {timeText}
          </Text>
        </div>
      );
    }
    if (status === 'disputed') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <Tag color={color} icon={icon}>
            {text}
          </Tag>
          <Button
            type="link"
            size="small"
            onClick={() => showDisputeModal({ id: orderId, dispute_reason: disputeReason })}
            style={{ padding: 0, height: 'auto', fontSize: '12px' }}
          >
            View Detail
          </Button>
        </div>
      );
    }
    return <Tag color={color} icon={icon}>{text}</Tag>;
  };

  const capitalize = (s) => s && s.charAt(0).toUpperCase() + s.slice(1);

  const statusMenu = (
    <Menu onClick={({ key }) => setStatusFilter(key)} selectedKeys={[statusFilter]}>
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
    <Menu onClick={({ key }) => setPackageFilter(key)} selectedKeys={[packageFilter]}>
      <Menu.Item key="all">All Packages</Menu.Item>
      <Menu.Item key="basic">Basic</Menu.Item>
      <Menu.Item key="standard">Standard</Menu.Item>
      <Menu.Item key="premium">Premium</Menu.Item>
    </Menu>
  );

  const getActionsMenu = (record) => {
    const { status, id } = record;
    const transitions = {
      pending: [
        { key: 'accepted', label: 'Accept Order', icon: <CheckOutlined /> },
        { key: 'cancelled', label: 'Cancel Order', icon: <StopOutlined /> },
      ],
      accepted: [
        { key: 'in-progress', label: 'Start Progress', icon: <PlayCircleOutlined /> },
        { key: 'cancelled', label: 'Cancel Order', icon: <StopOutlined /> },
      ],
      'in-progress': [
        { key: 'delivered', label: 'Mark as Delivered', icon: <FileDoneOutlined /> },
        { key: 'cancelled', label: 'Cancel Order', icon: <StopOutlined /> },
      ],
      delivered: [
        { key: 'completed', label: 'Mark as Completed', icon: <CheckCircleOutlined /> },
      ],
      cancelled: [
        { key: 'accepted', label: 'Re-Accept Order', icon: <CheckOutlined /> },
      ],
      disputed: [
        { key: 'in-progress', label: 'Start Progress', icon: <PlayCircleOutlined /> },
      ],
    };
    const possibleActions = transitions[status] || [];
    if (possibleActions.length === 0) return null;
    return (
      <Menu onClick={({ key }) => handleUpdateStatus(id, key)}>
        {possibleActions.map(action => (
          <Menu.Item key={action.key} icon={action.icon}>{action.label}</Menu.Item>
        ))}
      </Menu>
    );
  };

  const orderColumns = [
    {
      title: 'Gig',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <Space align="start">
          <Avatar src={record.featured_image} shape="square" size={48} />
          <Link strong onClick={() => showDetailModal(record)} style={{ fontSize: '16px' }} ellipsis={{ rows: 2, tooltip: text }}>
            {text}
          </Link>
        </Space>
      ),
    },
    {
      title: 'Client',
      dataIndex: ['client', 'name'],
      key: 'client',
      render: (name, record) => (record.client?.id ? <Link to={`/profile/${record.client.id}`}>{name}</Link> : <span>Unknown</span>),
    },
    {
      title: 'Invoice Number',
      dataIndex: 'invoice_number',
      key: 'invoice_number',
      render: (invoice) => <Text copyable={{ tooltips: ['Copy', 'Copied!'] }}>{invoice || 'N/A'}</Text>,
    },
    {
      title: 'Gig ID',
      dataIndex: 'gig_id',
      key: 'gig_id',
      render: (id) => <Text>{id || 'N/A'}</Text>,
    },
    {
      title: 'Price (ETB)',
      key: 'price',
      render: (record) => {
        const packageType = capitalize(record.package_type) || 'N/A';
        return (
          <div>
            <Text strong>ETB {record.price}</Text>
            <br />
            <Text type="secondary">{packageType}</Text>
          </div>
        );
      },
      sorter: (a, b) => a.price - b.price,
    },
    {
      title: 'Purchase Date',
      dataIndex: 'purchase_date',
      key: 'purchase_date',
      render: (date) => <Text>{moment(date).format('MMM Do YYYY, h:mm:ss A') || 'N/A'}</Text>,
      sorter: (a, b) => moment(a.purchase_date).unix() - moment(b.purchase_date).unix(),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => getStatusTag(status, record.id, record.purchase_date, record.delivery_duration, record.dispute_reason),
    },
    {
      title: 'Progress',
      dataIndex: 'status',
      key: 'progress',
      render: (status) => (
        <Tooltip title={getStatusTag(status).props.children}>
          <Progress
            percent={getProgressPercent(status)}
            size="small"
            status={status === 'cancelled' ? 'exception' : 'active'}
            showInfo={true}
          />
        </Tooltip>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => {
        const actionsMenu = getActionsMenu(record);
        return (
          <Space>
            <Tooltip title="View Details">
              <Button icon={<EyeOutlined />} onClick={() => showDetailModal(record)} />
            </Tooltip>
            <Tooltip title="Start Chat">
              <Button
                icon={<MessageOutlined />}
                onClick={() => handleStartChat(record.client?.id)}
                disabled={!record.client?.id}
              />
            </Tooltip>
            {actionsMenu && (
              <Dropdown overlay={actionsMenu} trigger={['click']} disabled={updatingStatus || loading}>
                <span>
                  <Button loading={updatingStatus}>
                    Actions <DownOutlined />
                  </Button>
                </span>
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
      renderItem={(order) => {
        const actionsMenu = getActionsMenu(order);
        const packageType = capitalize(order.package_type) || 'N/A';
        return (
          <List.Item style={{ padding: '8px 0' }}>
            <Card
              style={{ width: '100%' }}
              bordered={false}
              bodyStyle={{ padding: '12px' }}
              cover={
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: 8, left: 8, zIndex: 10 }}>
                    {getStatusTag(order.status, order.id, order.purchase_date, order.delivery_duration, order.dispute_reason)}
                  </div>
                  <Image
                    alt={order.title}
                    src={order.featured_image || 'https://via.placeholder.com/400x300?text=No+Image'}
                    style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover' }}
                    preview={false}
                    onClick={() => showDetailModal(order)}
                  />
                </div>
              }
            >
              <Title level={5} style={{ marginBottom: '8px', marginTop: '4px' }}>
                <Link onClick={() => showDetailModal(order)} ellipsis={{ rows: 2, tooltip: order.title }}>
                  {order.title}
                </Link>
              </Title>
              <div style={{ marginBottom: '12px', lineHeight: '1.8' }}>
                <Text strong>Client: </Text>
                {order.client?.id ? <Link to={`/profile/${order.client.id}`}>{order.client.name}</Link> : <span>Unknown</span>}
                <br />
                <Text strong>Gig ID: </Text>
                <Text type="secondary">{order.gig_id || 'N/A'}</Text>
                <br />
                <Text strong>Invoice Number: </Text>
                <Text type="secondary" copyable={{ tooltips: false }}>{order.invoice_number || 'N/A'}</Text>
                <br />
                <Text strong>Price: </Text>
                <Text>ETB {order.price} ({packageType})</Text>
                <br />
                <Text strong>Purchased: </Text>
                <Text>{moment(order.purchase_date).format('MMM Do YYYY, h:mm:ss A') || 'N/A'}</Text>
              </div>
              <Progress
                percent={getProgressPercent(order.status)}
                status={order.status === 'cancelled' ? 'exception' : 'active'}
                showInfo={true}
              />
              <Divider style={{ margin: '12px 0' }} />
              <Space style={{ width: '100%', justifyContent: 'space-around' }}>
                <Button type="text" icon={<EyeOutlined />} onClick={() => showDetailModal(order)} disabled={loading}>
                  Details
                </Button>
                <Button
                  type="text"
                  icon={<MessageOutlined />}
                  onClick={() => handleStartChat(order.client?.id)}
                  disabled={loading || !order.client?.id}
                >
                  Chat
                </Button>
                {actionsMenu && (
                  <Dropdown overlay={actionsMenu} trigger={['click']} disabled={updatingStatus || loading}>
                    <span>
                      <Button type="text" loading={updatingStatus}>
                        Actions <DownOutlined />
                      </Button>
                    </span>
                  </Dropdown>
                )}
              </Space>
            </Card>
          </List.Item>
        );
      }}
    />
  );

  const cardHeader = (
    <Row justify="space-between" align="middle" gutter={[8, 8]} style={{ width: '100%', padding: !screens.md ? '0 8px' : 0 }}>
      <Col flex="1 1 auto" style={{ minWidth: 0 }}>
        <Title level={4} style={{ margin: 0, marginRight: '16px' }} ellipsis>My Gig Orders</Title>
      </Col>
      <Col flex="0 0 auto">
        <Space>
          {screens.sm && (
            <Input.Search
              placeholder="Search by title..."
              onSearch={(value) => setSearchQuery(value)}
              onChange={(e) => !e.target.value && setSearchQuery('')}
              style={{ width: 180 }}
              allowClear
              loading={loading}
            />
          )}
          <Tooltip title="Filter by Package">
            <Dropdown overlay={packageMenu} trigger={['click']} disabled={loading}>
              <span>
                <Button icon={<TagsOutlined />}>
                  {screens.xs ? null : packageFilter === 'all' ? 'Package' : capitalize(packageFilter)}
                </Button>
              </span>
            </Dropdown>
          </Tooltip>
          <Tooltip title="Filter by Status">
            <Dropdown overlay={statusMenu} trigger={['click']} disabled={loading}>
              <span>
                <Button icon={<FilterOutlined />}>
                  {screens.xs ? null : statusFilter === 'all' ? 'Status' : getStatusTag(statusFilter).props.children}
                </Button>
              </span>
            </Dropdown>
          </Tooltip>
          <Tooltip title="Refresh Orders">
            <Button onClick={handleRefresh} icon={<SyncOutlined />} loading={loading} />
          </Tooltip>
        </Space>
      </Col>
    </Row>
  );

  return (
    <div className="order-management" style={{ padding: 0, margin: 0, width: '100%' }}>
      <Card
        title={cardHeader}
        style={{ border: !screens.sm ? 'none' : 'initial' }}
        headStyle={{ padding: !screens.sm ? '12px 0' : undefined }}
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
        {!screens.sm && (
          <div style={{ padding: '0 8px 16px 8px' }}>
            <Input.Search
              placeholder="Search by title..."
              onSearch={(value) => setSearchQuery(value)}
              onChange={(e) => !e.target.value && setSearchQuery('')}
              allowClear
              loading={loading}
            />
          </div>
        )}
        {screens.sm ? (
          <Table
            columns={orderColumns}
            dataSource={orders}
            rowKey="id"
            loading={loading}
            scroll={{ x: 'max-content' }}
            pagination={{
              ...pagination,
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50'],
              onChange: (p) => fetchOrders(p.current, p.pageSize),
            }}
          />
        ) : (
          renderMobileOrderList()
        )}
      </Card>
      <OrderDetailsModal
        isVisible={isDetailModalVisible}
        setIsVisible={setIsDetailModalVisible}
        order={viewingOrder}
        loading={detailLoading}
        handleStartChat={handleStartChat}
        getStatusTag={getStatusTag}
        screens={screens}
      />
      <Modal
        title="Dispute Reason"
        open={isDisputeModalVisible}
        onCancel={() => setIsDisputeModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsDisputeModalVisible(false)}>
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

export default OrderGigs;