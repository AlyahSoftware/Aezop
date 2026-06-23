import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
  Form,
  Timeline,
  Descriptions,
} from 'antd';
import {
  EyeOutlined,
  FilterOutlined,
  SyncOutlined,
  PlusOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ShoppingOutlined,
  FilePdfOutlined,
  MessageOutlined,
  AppstoreOutlined,
  ExclamationCircleOutlined,
  CalendarOutlined,
  UserOutlined,
  DollarOutlined,
  FileTextOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import axios from '../../../../api/axiosConfig.js';
import { fetchUser } from '../../../../services/api';
import moment from 'moment';
import GigDetailModal from '../../../pages/GigDetailModal';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const GigManagement = () => {
  const screens = useBreakpoint();
  const navigate = useNavigate();
  const [purchasedGigs, setPurchasedGigs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [packageTypeFilter, setPackageTypeFilter] = useState('all');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [viewingGig, setViewingGig] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [alertInfo, setAlertInfo] = useState({ visible: false, message: '', type: 'success' });
  const [isPurchaseModalVisible, setIsPurchaseModalVisible] = useState(false);
  const [gigToPurchase, setGigToPurchase] = useState(null);
  const [isDisputeModalVisible, setIsDisputeModalVisible] = useState(false);
  const [disputingGig, setDisputingGig] = useState(null);
  const [form] = Form.useForm();

  const showAlert = (message, type = 'success', duration = 4000) => {
    setAlertInfo({ visible: true, message, type });
    setTimeout(() => {
      setAlertInfo({ visible: false, message: '', type: 'success' });
    }, duration);
  };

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

  const calculateTimeRemaining = (purchaseDate, deliveryDuration) => {
    if (!purchaseDate || !deliveryDuration) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: false };
    }
    const delivery = moment(purchaseDate).add(deliveryDuration, 'days');
    const now = moment();
    const duration = moment.duration(delivery.diff(now));
    const isExpired = duration.asSeconds() <= 0;

    return {
      days: isExpired ? 0 : Math.floor(duration.asDays()),
      hours: isExpired ? 0 : Math.floor(duration.asHours() % 24),
      minutes: isExpired ? 0 : Math.floor(duration.asMinutes() % 60),
      seconds: isExpired ? 0 : Math.floor(duration.asSeconds() % 60),
      isExpired,
    };
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setPurchasedGigs((prevGigs) =>
        prevGigs.map((gig) => {
          if (gig.status === 'in-progress' && gig.purchase_date && gig.delivery_duration) {
            return {
              ...gig,
              timer: calculateTimeRemaining(gig.purchase_date, gig.delivery_duration),
            };
          }
          return gig;
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchPurchasedGigs = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const response = await axios.get('/client/purchased-gigs', {
        params: {
          page: params.page || pagination.current,
          pageSize: params.pageSize || pagination.pageSize,
          status: statusFilter === 'all' ? undefined : statusFilter,
          package_type: packageTypeFilter === 'all' ? undefined : packageTypeFilter,
          ...params,
        },
      });
      const data = response.data?.data || response.data;
      if (Array.isArray(data)) {
        const gigsWithFreelancerNames = await Promise.all(
          data.map(async (gig) => {
            let freelancerName = gig.seller?.name || 'Unknown Freelancer';
            if (freelancerName === 'Unknown Freelancer' && gig.seller?.id) {
              freelancerName = await fetchFreelancerName(gig.seller.id);
            }
            const timer = gig.status === 'in-progress'
              ? calculateTimeRemaining(gig.purchase_date, gig.delivery_duration)
              : null;

            return {
              ...gig,
              seller: {
                id: gig.seller?.id || null,
                name: freelancerName,
              },
              timer,
            };
          })
        );
        setPurchasedGigs(gigsWithFreelancerNames);
        setPagination((prev) => ({
          ...prev,
          total: response.data?.total || data.length,
          current: params.page || prev.current,
          pageSize: params.pageSize || prev.pageSize,
        }));
      } else {
        setPurchasedGigs([]);
        setPagination((prev) => ({ ...prev, total: 0 }));
      }
    } catch (error) {
      console.error('Failed to fetch purchased gigs:', error.response?.data || error.message);
      showAlert('Failed to load purchased gigs. Please try refreshing the page.', 'error');
      setPurchasedGigs([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, packageTypeFilter, pagination.current, pagination.pageSize]);

  useEffect(() => {
    fetchUser()
      .then((user) => {
        if (user) {
          fetchPurchasedGigs();
        } else {
          showAlert('Please login to view purchased gigs.', 'warning');
        }
      })
      .catch((err) => {
        console.error('Session initialization failed:', err);
        showAlert('Failed to initialize your session. Please log in again.', 'error');
      });
  }, [fetchPurchasedGigs]);

  const handleRefresh = () => {
    fetchPurchasedGigs({
      page: 1,
      pageSize: pagination.pageSize,
    }).then(() => {
      showAlert('Purchased gigs list refreshed.', 'success', 2000);
    });
  };

  const handleShowPurchaseModal = async (gig, isPayAction = false) => {
    try {
      const response = await axios.get(`/public/gigs/${gig.gig_id}`);
      const gigData = response.data;
      let freelancerName = gig.seller?.name || 'Unknown Freelancer';
      if (freelancerName === 'Unknown Freelancer' && gig.seller?.id) {
        freelancerName = await fetchFreelancerName(gig.seller.id);
      }
      setGigToPurchase({
        id: gig.gig_id,
        title: gig.title || 'N/A',
        basic_price: gigData.basic_price || 'N/A',
        basic_delivery_time: gigData.basic_delivery_time || 'N/A',
        standard_price: gigData.standard_price || 'N/A',
        standard_delivery_time: gigData.standard_delivery_time || 'N/A',
        premium_price: gigData.premium_price || 'N/A',
        premium_delivery_time: gigData.premium_delivery_time || 'N/A',
        freelancerName: freelancerName,
        freelancerId: gig.seller?.id || gigData.user?.id || null,
        selectedPackage: gig.package_type || 'basic',
        price: gig.price || (gigData[`${gig.package_type || 'basic'}_price`] || 'N/A'),
        delivery_duration: gig.delivery_duration || (gigData[`${gig.package_type || 'basic'}_delivery_time`] || 'N/A'),
        invoice_number: gig.invoice_number || 'N/A',
        showPaymentForm: isPayAction,
      });
      setIsPurchaseModalVisible(true);
    } catch (error) {
      console.error('Failed to fetch gig details:', error.response?.data || error.message);
      let freelancerName = gig.seller?.name || 'Unknown Freelancer';
      if (freelancerName === 'Unknown Freelancer' && gig.seller?.id) {
        freelancerName = await fetchFreelancerName(gig.seller.id);
      }
      setGigToPurchase({
        id: gig.gig_id,
        title: gig.title || 'N/A',
        basic_price: 'N/A',
        basic_delivery_time: 'N/A',
        standard_price: 'N/A',
        standard_delivery_time: 'N/A',
        premium_price: 'N/A',
        premium_delivery_time: 'N/A',
        freelancerName: freelancerName,
        freelancerId: gig.seller?.id || null,
        selectedPackage: gig.package_type || 'basic',
        price: gig.price || 'N/A',
        delivery_duration: gig.delivery_duration || 'N/A',
        invoice_number: gig.invoice_number || 'N/A',
        showPaymentForm: isPayAction,
      });
      setIsPurchaseModalVisible(true);
      if (!isPayAction) { // Only show alert for "Buy Again", not for "Pay Now"
        showAlert('Failed to load additional gig details. Using existing data.', 'warning');
      }
    }
  };

  const handleCreateOrder = async (orderData) => {
    try {
      const response = await axios.post('/gigs/purchase', orderData);
      showAlert('Order created successfully!', 'success', 2000);
      handleRefresh();
      return response.data;
    } catch (error) {
      console.error('Failed to create order:', error.response?.data || error.message);
      showAlert(error.response?.data?.message || 'Order creation failed. Please try again.', 'error');
      throw error;
    }
  };

  const handleStartChat = (freelancerId) => {
    if (!freelancerId) {
      showAlert('Cannot start chat: Freelancer ID not available.', 'error');
      return;
    }
    navigate(`aezop-client/messages/${freelancerId}`);
  };

  const generateInvoice = (gig) => {
    const invoiceContent = `
==========================
        Aezop In  INVOICE
==========================

Order ID:                    ${gig.id}
Invoice Number:              ${gig.invoice_number || 'N/A'}
Date of Issue:               ${moment().format('MMM Do YYYY')}

--------------------------
Gig Title:                   ${gig.title || 'N/A'}
Seller:                      ${gig.seller?.name || 'Unknown Freelancer'}
Contact:                     ${gig.seller?.email || 'freelancer@example.com'}

--------------------------
Summary:
- Description:               ${gig.description || `${gig.title || 'N/A'} service`}
- Price:                    ETB ${gig.price || 'N/A'}
- Delivery Time:            ${gig.delivery_duration ? `${gig.delivery_duration} Day(s)` : 'N/A'}

--------------------------
Payment Instructions:
Please make the payment to the following account:
Bank Name:                   Aezop Bank
Account Number:              1234567890
Reference:                   ${gig.invoice_number || gig.id}

==========================
`;
    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice_${gig.invoice_number || gig.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showAlert('Invoice generated successfully.', 'success', 2000);
  };

  const showDetailModal = async (gig) => {
    setIsDetailModalVisible(true);
    setDetailLoading(true);
    try {
      const response = await axios.get(`/client/purchased-gigs/${gig.id}`);
      let freelancerName = response.data.seller?.name || 'Unknown Freelancer';
      if (freelancerName === 'Unknown Freelancer' && response.data.seller?.id) {
        freelancerName = await fetchFreelancerName(response.data.seller.id);
      }
      setViewingGig({
        ...response.data,
        title: response.data.title || 'N/A',
        seller: {
          id: response.data.seller?.id || null,
          name: freelancerName,
        },
      });
    } catch (error) {
      console.error('Failed to fetch gig details:', error.response?.data || error.message);
      showAlert(error.response?.data?.message || 'Failed to load gig details. Please try again.', 'error');
      setIsDetailModalVisible(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const showDisputeModal = (gig) => {
    console.log(`Attempting to dispute order ID: ${gig.id}, Status: ${gig.status}, Title: ${gig.title}`);
    setDisputingGig(gig);
    setIsDisputeModalVisible(true);
  };

  const handleCancelDispute = () => {
    console.log(`Dispute cancelled for order ID: ${disputingGig?.id}`);
    setIsDisputeModalVisible(false);
    setDisputingGig(null);
    form.resetFields();
  };

  const handleConfirmDispute = async (values) => {
    if (!disputingGig) return;
    setLoading(true);
    try {
      console.log('Sending dispute request for order ID:', disputingGig.id, 'with payload:', { reason: values.reason });
      const response = await axios.post(`/client/purchased-gigs/${disputingGig.id}/dispute`, {
        reason: values.reason,
      });
      console.log('Dispute response:', response.data);
      setPurchasedGigs((prevGigs) =>
        prevGigs.map((item) =>
          item.id === disputingGig.id ? { ...item, status: 'disputed', dispute_reason: values.reason } : item
        )
      );
      showAlert(response.data.message || 'Order has been successfully disputed.', 'success');
      handleCancelDispute();
    } catch (error) {
      console.error('Dispute API call failed:', error.response?.data || error.message);
      if (error.response) {
        console.error('Server Response Data:', error.response.data);
        console.error('Server Status Code:', error.response.status);
        showAlert(
          error.response.data.message || 'Failed to dispute order. Please try again.', 'error'
        );
      } else if (error.request) {
        console.error('No response received from server. Request details:', error.request);
        showAlert('Network Error: Could not connect to the server.', 'error');
      } else {
        console.error('Error setting up the request:', error.message);
        showAlert(`Client Error: ${error.message}`, 'error');
      }
    } finally {
      setLoading(false);
      console.log('Dispute action completed, loading set to false');
    }
  };

  const getStatusTag = (gig) => {
    const { status, timer } = gig;

    const statusMap = {
      pending: { color: 'gold', icon: <ClockCircleOutlined />, text: 'Pending' },
      'in-progress': { color: 'blue', icon: <SyncOutlined spin />, text: 'In Progress' },
      delivered: { color: 'cyan', icon: <CheckCircleOutlined />, text: 'Delivered' },
      completed: { color: 'success', icon: <CheckCircleOutlined />, text: 'Completed' },
      cancelled: { color: 'error', icon: <CloseCircleOutlined />, text: 'Cancelled' },
      disputed: { color: 'warning', icon: <ExclamationCircleOutlined />, text: 'Disputed' },
    };

    if (status === 'in-progress' && timer) {
      const { days, hours, minutes, seconds, isExpired } = timer;
      const timeText = isExpired ? 'Overdue' : `${days}d ${hours}h ${minutes}m ${seconds}s`;
      return (
        <Tooltip title={`Time Remaining: ${timeText}`}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
            <Tag color={statusMap[status].color} icon={statusMap[status].icon}>
              {statusMap[status].text}
            </Tag>
            <Text style={{ color: '#ff4d4f', fontSize: '14px', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              {timeText}
            </Text>
          </div>
        </Tooltip>
      );
    }

    const { color, icon, text } = statusMap[status] || {
      color: 'default',
      icon: <SyncOutlined />,
      text: status?.charAt(0).toUpperCase() + status?.slice(1),
    };

    return <Tag color={color} icon={icon}>{text}</Tag>;
  };

  const getProgressPercent = (status) => {
    const progressMap = {
      pending: 10,
      'in-progress': 50,
      disputed: 60,
      delivered: 80,
      completed: 100,
      cancelled: 0,
    };
    return progressMap[status] || 0;
  };

  const statusMenu = (
    <Menu onClick={({ key }) => setStatusFilter(key)} selectedKeys={[statusFilter]}>
      <Menu.Item key="all">All Statuses</Menu.Item>
      <Menu.Item key="pending">Pending</Menu.Item>
      <Menu.Item key="in-progress">In Progress</Menu.Item>
      <Menu.Item key="disputed">Disputed</Menu.Item>
      <Menu.Item key="delivered">Delivered</Menu.Item>
      <Menu.Item key="completed">Completed</Menu.Item>
      <Menu.Item key="cancelled">Cancelled</Menu.Item>
    </Menu>
  );

  const packageTypeMenu = (
    <Menu onClick={({ key }) => setPackageTypeFilter(key)} selectedKeys={[packageTypeFilter]}>
      <Menu.Item key="all">All Packages</Menu.Item>
      <Menu.Item key="basic">Basic</Menu.Item>
      <Menu.Item key="standard">Standard</Menu.Item>
      <Menu.Item key="premium">Premium</Menu.Item>
    </Menu>
  );

  const gigColumns = [
    {
      title: 'Gig',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <Space>
          <Avatar src={record.featured_image} shape="square" size={48} />
          <Link strong onClick={() => showDetailModal(record)} style={{ fontSize: '16px' }} ellipsis={{ rows: 2, tooltip: text }}>
            {text}
          </Link>
        </Space>
      ),
    },
    {
      title: 'Freelancer',
      dataIndex: ['seller'],
      key: 'seller',
      render: (seller) => (
        seller?.id ? <Link to={`/profile/${seller.id}`}>{seller.name}</Link> : <span>Unknown</span>
      ),
    },
    {
      title: 'Invoice No.',
      dataIndex: 'invoice_number',
      key: 'invoice_number',
      render: (text) => (text ? <Text copyable>{text}</Text> : <Text type="secondary">N/A</Text>),
    },
    {
      title: 'Gig ID',
      dataIndex: 'gig_id',
      key: 'gig_id',
      render: (text) => (text ? <Text>{text}</Text> : <Text type="secondary">N/A</Text>),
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
      render: (_, record) => getStatusTag(record),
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
      render: (_, record) => (
        <Space>
          <Tooltip title="View Details">
            <Button icon={<EyeOutlined />} onClick={() => showDetailModal(record)} disabled={loading} />
          </Tooltip>
          <Tooltip title="Generate Invoice">
            <Button icon={<FilePdfOutlined />} onClick={() => generateInvoice(record)} disabled={loading} />
          </Tooltip>
          <Tooltip title="Buy Again">
            <Button icon={<PlusOutlined />} onClick={() => handleShowPurchaseModal(record)} disabled={loading} />
          </Tooltip>
          <Tooltip title="Start Chat">
            <Button
              icon={<MessageOutlined />}
              onClick={() => handleStartChat(record.seller?.id)}
              disabled={loading || !record.seller?.id}
            />
          </Tooltip>
          <Tooltip title="Dispute Order">
            <Button
              icon={<ExclamationCircleOutlined />}
              onClick={() => showDisputeModal(record)}
              disabled={record.status !== 'in-progress' || loading}
              danger
            />
          </Tooltip>
          <Tooltip title="Pay Now">
            <Button
              icon={<DollarOutlined />}
              onClick={() => handleShowPurchaseModal(record, true)}
              disabled={record.status !== 'pending' || loading}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const renderMobileGigList = () => (
    <List
      loading={loading}
      dataSource={purchasedGigs}
      rowKey="id"
      pagination={{
        ...pagination,
        simple: true,
        onChange: (page, pageSize) => fetchPurchasedGigs({ page, pageSize }),
      }}
      renderItem={(gig) => (
        <List.Item style={{ padding: '8px 0' }}>
          <Card
            style={{ width: '100%' }}
            bordered={false}
            bodyStyle={{ padding: '12px' }}
            cover={
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: 8, left: 8, zIndex: 10 }}>
                  {getStatusTag(gig)}
                </div>
                <Image
                  alt={gig.title}
                  src={gig.featured_image || 'https://via.placeholder.com/400x300?text=No+Image'}
                  style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover' }}
                  preview={false}
                  onClick={() => showDetailModal(gig)}
                />
              </div>
            }
          >
            <Title level={5} style={{ marginBottom: '8px', marginTop: '4px' }}>
              <Link onClick={() => showDetailModal(gig)} ellipsis={{ rows: 2, tooltip: gig.title }}>
                {gig.title}
              </Link>
            </Title>
            <div style={{ marginBottom: '12px', lineHeight: '1.8' }}>
              <Text strong>Freelancer: </Text>
              {gig.seller?.id ? <Link to={`/profile/${gig.seller.id}`}>{gig.seller.name}</Link> : <span>Unknown</span>}
              <br />
              <Text strong>Invoice No: </Text>
              {gig.invoice_number ? <Text copyable>{gig.invoice_number}</Text> : <Text type="secondary">N/A</Text>}
              <br />
              <Text strong>Gig ID: </Text>
              <Text>{gig.gig_id || 'N/A'}</Text>
              <br />
              <Text strong>Price: </Text>
              <Text>ETB {gig.price} ({gig.package_type?.charAt(0).toUpperCase() + gig.package_type?.slice(1)})</Text>
              <br />
              <Text strong>Purchased: </Text>
              <Text>{moment(gig.purchase_date).format('MMM Do YYYY')}</Text>
            </div>
            <Progress
              percent={getProgressPercent(gig.status)}
              status={gig.status === 'cancelled' || gig.status === 'disputed' ? 'exception' : 'active'}
            />
            <Divider style={{ margin: '12px 0' }} />
            <Space style={{ width: '100%', justifyContent: 'space-around', flexWrap: 'wrap' }}>
              <Button type="text" icon={<EyeOutlined />} onClick={() => showDetailModal(gig)} disabled={loading}>
                Details
              </Button>
              <Button type="text" icon={<FilePdfOutlined />} onClick={() => generateInvoice(gig)} disabled={loading}>
                Invoice
              </Button>
              <Button type="text" icon={<PlusOutlined />} onClick={() => handleShowPurchaseModal(gig)} disabled={loading}>
                Buy Again
              </Button>
              <Button
                type="text"
                icon={<MessageOutlined />}
                onClick={() => handleStartChat(gig.seller?.id)}
                disabled={loading || !gig.seller?.id}
              >
                Chat
              </Button>
              <Button
                type="text"
                icon={<ExclamationCircleOutlined />}
                onClick={() => showDisputeModal(gig)}
                disabled={gig.status !== 'in-progress' || loading}
                danger
              >
                Dispute
              </Button>
              <Button
                type="text"
                icon={<DollarOutlined />}
                onClick={() => handleShowPurchaseModal(gig, true)}
                disabled={gig.status !== 'pending' || loading}
              >
                Pay
              </Button>
            </Space>
          </Card>
        </List.Item>
      )}
    />
  );

  const renderGigDetailModal = () => {
    if (!viewingGig) return null;
    const modalTitle = (
      <Title level={4} style={{ margin: 0, paddingRight: 30 }} ellipsis={{ tooltip: viewingGig.title }}>
        {viewingGig.title || 'Gig Details'}
      </Title>
    );

    return (
      <Modal
        title={modalTitle}
        open={isDetailModalVisible}
        onCancel={() => setIsDetailModalVisible(false)}
        width={screens.sm ? '80vw' : '90vw'}
        destroyOnClose
        footer={
          <Space>
            <Tooltip title="Contact the Freelancer">
              <Button
                icon={<MessageOutlined />}
                onClick={() => handleStartChat(viewingGig.seller?.id)}
                disabled={loading || !viewingGig.seller?.id}
                type="text"
              />
            </Tooltip>
            <Tooltip title="Download Invoice">
              <Button
                icon={<DownloadOutlined />}
                onClick={() => generateInvoice(viewingGig)}
                disabled={loading}
                type="text"
              />
            </Tooltip>
            <Button
              type="primary"
              onClick={() => setIsDetailModalVisible(false)}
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
        ) : screens.sm ? (
          <Row gutter={[24, 24]} style={{ padding: '16px' }}>
            <Col xs={24} lg={12}>
              {viewingGig.featured_image && (
                <Card
                  bordered={false}
                  style={{ marginBottom: '24px' }}
                  cover={
                    <Image
                      src={viewingGig.featured_image}
                      alt="Gig Featured Image"
                      style={{
                        maxHeight: '300px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                      }}
                    />
                  }
                >
                  <Card.Meta
                    description={
                      <Text type="secondary">Featured image for the gig</Text>
                    }
                  />
                </Card>
              )}
              <Card bordered={false} style={{ marginBottom: '24px' }}>
                <Title level={5}>Order Timeline</Title>
                <Timeline style={{ marginTop: '16px' }}>
                  <Timeline.Item dot={<CalendarOutlined style={{ color: '#1890ff' }} />}>
                    <Text strong>Purchase Date: </Text>
                    <Text>{moment(viewingGig.purchase_date).format('MMM Do YYYY, h:mm A') || 'N/A'}</Text>
                  </Timeline.Item>
                  {viewingGig.delivery_duration > 0 && (
                    <Timeline.Item dot={<CalendarOutlined style={{ color: viewingGig.timer?.isExpired ? '#ff4d4f' : '#1890ff' }} />}>
                      <Text strong>Expected Delivery: </Text>
                      <Text>
                        {moment(viewingGig.purchase_date)
                          .add(viewingGig.delivery_duration, 'days')
                          .format('MMM Do YYYY, h:mm A') || 'N/A'}
                        {viewingGig.timer?.isExpired && (
                          <Text type="danger"> (Overdue)</Text>
                        )}
                      </Text>
                    </Timeline.Item>
                  )}
                </Timeline>
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card
                bordered={false}
                title={<Title level={5}>Order Details</Title>}
              >
                <Descriptions column={1} bordered>
                  <Descriptions.Item label={<><UserOutlined /> Freelancer</>}>
                    {viewingGig.seller?.id ? (
                      <Link to={`/profile/${viewingGig.seller.id}`}>
                        {viewingGig.seller?.name || 'Unknown Freelancer'}
                      </Link>
                    ) : (
                      'Unknown Freelancer'
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label={<><FileTextOutlined /> Freelancer ID</>}>
                    {viewingGig.seller?.id || 'N/A'}
                  </Descriptions.Item>
                  <Descriptions.Item label={<><FileTextOutlined /> Invoice Number</>}>
                    <Text copyable>{viewingGig.invoice_number || 'N/A'}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label={<><FileTextOutlined /> Gig ID</>}>
                    {viewingGig.gig_id || 'N/A'}
                  </Descriptions.Item>
                  <Descriptions.Item label={<><DollarOutlined /> Price</>}>
                    ETB {viewingGig.price || 'N/A'} ({viewingGig.package_type ? viewingGig.package_type.charAt(0).toUpperCase() + viewingGig.package_type.slice(1) : 'N/A'})
                  </Descriptions.Item>
                  <Descriptions.Item label="Status">
                    {getStatusTag(viewingGig)}
                  </Descriptions.Item>
                  {viewingGig.delivery_duration > 0 && (
                    <Descriptions.Item label="Delivery Time">
                      {viewingGig.delivery_duration} Day(s)
                    </Descriptions.Item>
                  )}
                  <Descriptions.Item label="Dispute Reason">
                    {viewingGig.dispute_reason || 'N/A'}
                  </Descriptions.Item>
                </Descriptions>
                <Divider />
                <Progress
                  percent={getProgressPercent(viewingGig.status)}
                  status={viewingGig.status === 'cancelled' || viewingGig.status === 'disputed' ? 'exception' : 'active'}
                  style={{ marginTop: '16px' }}
                />
              </Card>
            </Col>
          </Row>
        ) : (
          <Row gutter={[16, 16]} style={{ padding: '8px' }}>
            <Col span={24}>
              <Text strong>Gig Title: </Text>
              <Text>{viewingGig.title || 'N/A'}</Text>
            </Col>
            <Col span={24}>
              <Text strong>Freelancer: </Text>
              <Text>{viewingGig.seller?.name || 'Unknown Freelancer'}</Text>
            </Col>
            <Col span={24}>
              <Text strong>Freelancer ID: </Text>
              <Text>{viewingGig.seller?.id || 'N/A'}</Text>
            </Col>
            <Col span={24}>
              <Text strong>Invoice Number: </Text>
              <Text>{viewingGig.invoice_number || 'N/A'}</Text>
            </Col>
            <Col span={24}>
              <Text strong>Gig ID: </Text>
              <Text>{viewingGig.gig_id || 'N/A'}</Text>
            </Col>
            <Col span={24}>
              <Text strong>Price: </Text>
              <Text>ETB {viewingGig.price || 'N/A'}</Text>
            </Col>
            <Col span={24}>
              <Text strong>Package Type: </Text>
              <Text>{viewingGig.package_type ? viewingGig.package_type.charAt(0).toUpperCase() + viewingGig.package_type.slice(1) : 'N/A'}</Text>
            </Col>
            <Col span={24}>
              <Text strong>Status: </Text>
              {getStatusTag(viewingGig)}
            </Col>
            <Col span={24}>
              <Text strong>Purchase Date: </Text>
              <Text>{moment(viewingGig.purchase_date).format('MMM Do YYYY, h:mm A') || 'N/A'}</Text>
            </Col>
            {viewingGig.delivery_duration > 0 && 
              <Col span={24}>
                <Text strong>Delivery Time: </Text>
                <Text>{viewingGig.delivery_duration} Day(s)</Text>
              </Col>
            }
            <Col span={24}>
              <Text strong>Dispute Reason: </Text>
              <Text>{viewingGig.dispute_reason || 'N/A'}</Text>
            </Col>
            {viewingGig.featured_image && (
              <Col span={24}>
                <Text strong>Featured Image: </Text>
                <Image
                  src={viewingGig.featured_image}
                  alt="Gig Featured Image"
                  style={{ maxWidth: '100%', marginTop: '8px', borderRadius: '8px' }}
                />
              </Col>
            )}
          </Row>
        )}
      </Modal>
    );
  };

  const cardHeader = (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: !screens.sm ? '0 12px' : 0 }}>
      <Title level={4} style={{ margin: 0, marginRight: '16px', whiteSpace: 'nowrap' }}>
        My Purchased Gigs
      </Title>
      <Space>
        <Dropdown overlay={statusMenu}>
          <Tooltip title="Filter by Status">
            <Button shape={!screens.sm ? 'circle' : 'default'} icon={<FilterOutlined />} disabled={loading}>
              {!screens.sm ? null : statusFilter === 'all' ? 'All Statuses' : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
            </Button>
          </Tooltip>
        </Dropdown>
        <Dropdown overlay={packageTypeMenu}>
          <Tooltip title="Filter by Package Type">
            <Button shape={!screens.sm ? 'circle' : 'default'} icon={<AppstoreOutlined />} disabled={loading}>
              {!screens.sm ? null : packageTypeFilter === 'all' ? 'All Packages' : packageTypeFilter.charAt(0).toUpperCase() + packageTypeFilter.slice(1)}
            </Button>
          </Tooltip>
        </Dropdown>
        <Tooltip title="Refresh Gigs">
          <Button onClick={handleRefresh} shape={!screens.sm ? 'circle' : 'default'} icon={<SyncOutlined />} loading={loading} />
        </Tooltip>
        <Tooltip title="Browse More Gigs">
          <Button type="primary" shape={!screens.sm ? 'circle' : 'default'} icon={<ShoppingOutlined />} onClick={() => navigate('/gigs')} disabled={loading}>
            {!screens.sm ? null : 'Browse Gigs'}
          </Button>
        </Tooltip>
      </Space>
    </div>
  );

  return (
    <div className="gig-management" style={{ padding: 0, margin: 0, width: '100%' }}>
      <Card title={cardHeader} style={{ border: !screens.sm ? 'none' : 'initial' }} headStyle={{ padding: !screens.sm ? '0' : undefined }} bodyStyle={{ padding: !screens.sm ? 0 : '24px' }}>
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
            dataSource={purchasedGigs}
            rowKey="id"
            loading={loading}
            scroll={{ x: 'max-content' }}
            pagination={{
              ...pagination,
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50'],
              onChange: (page, pageSize) => fetchPurchasedGigs({ page, pageSize }),
            }}
          />
        ) : (
          renderMobileGigList()
        )}
      </Card>

      {renderGigDetailModal()}

      {isPurchaseModalVisible && gigToPurchase && (
        <GigDetailModal
          visible={isPurchaseModalVisible}
          onCancel={() => setIsPurchaseModalVisible(false)}
          onConfirm={handleCreateOrder}
          gig={gigToPurchase}
          selectedPackage={gigToPurchase.selectedPackage}
          freelancerName={gigToPurchase.freelancerName}
          freelancerId={gigToPurchase.freelancerId}
          showPaymentForm={gigToPurchase.showPaymentForm}
          hideConfirmationSection={gigToPurchase.showPaymentForm} // Hide confirmation section when showing payment form
        />
      )}

      <Modal
        title="Dispute Order"
        open={isDisputeModalVisible}
        onCancel={handleCancelDispute}
        destroyOnClose
        footer={[
          <Button key="back" onClick={handleCancelDispute}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            danger
            loading={loading}
            onClick={() => form.submit()}
          >
            Submit Dispute
          </Button>,
        ]}
      >
        <p>You are about to open a dispute for the order:</p>
        <p><strong>{disputingGig?.title}</strong></p>
        <Divider />
        <Form
          form={form}
          layout="vertical"
          onFinish={handleConfirmDispute}
          initialValues={{ reason: '' }}
        >
          <Form.Item
            name="reason"
            label="Reason for Dispute"
            rules={[{ required: true, message: 'Please provide a reason for the dispute.' }]}
          >
            <Input.TextArea
              rows={4}
              placeholder="Explain why you are disputing this order..."
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default GigManagement;