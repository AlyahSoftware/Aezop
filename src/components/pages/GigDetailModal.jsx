import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  Modal,
  Descriptions,
  Button,
  Typography,
  message,
  Checkbox,
  Tag,
  Input,
  Form,
  Spin,
  Row,
  Col,
  Card,
  Alert,
  Select,
  Divider,
  Space,
} from 'antd';
import { v4 as uuidv4 } from 'uuid';
import moment from 'moment';
import {
  CheckCircleOutlined,
  UserOutlined,
  ShoppingOutlined,
  TagOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  FileTextOutlined,
  PhoneOutlined,
  InfoCircleOutlined,
  CreditCardOutlined,
  BankOutlined,
  DownloadOutlined,
  QrcodeOutlined,
  LoadingOutlined,
} from '@ant-design/icons';
import { QRCode } from 'react-qr-code';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import logo from '../../assets/logo.png'; // Ensure this path is correct
import { fetchPaymentMethods } from '../../services/api';

const { Title, Text } = Typography;
const { Option } = Select;

// A hook to detect window size for responsive design
const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowSize;
};

// Payment Success Modal with improved UI
const PaymentDetailModal = ({ visible, onCancel, gig, selectedPackage, freelancerName, invoiceNumber, orderId, paymentMethod, paymentDescription }) => {
  const [loading, setLoading] = useState(false);
  const { width } = useWindowSize();
  const isMobile = width <= 576;

  // Dynamically set QR code and logo sizes for responsiveness
  const qrSize = isMobile ? 150 : 180;
  const logoSize = qrSize * 0.25; // Adjust logo to be 25% of QR code size for better scannability

  const packageDetails = {
    basic: { price: gig?.basic_price || 'N/A', delivery: gig?.basic_delivery_time || 'N/A', color: 'blue' },
    standard: { price: gig?.standard_price || 'N/A', delivery: gig?.standard_delivery_time || 'N/A', color: 'cyan' },
    premium: { price: gig?.premium_price || 'N/A', delivery: gig?.premium_delivery_time || 'N/A', color: 'gold' },
  };

  const currentPackage = packageDetails[selectedPackage] || packageDetails.basic;
  const tnNumber = `TN-${orderId ? orderId.toString().padStart(6, '0') : 'N/A'}`;
  const qrCodeReceiptString = `--- Aezop Payment Receipt ---\nOrder ID: ${orderId || 'N/A'}\nGig ID: ${gig?.id || 'N/A'}\nInvoice #: ${invoiceNumber}\nAmount: ETB ${currentPackage.price}\nPayment Method: ${paymentMethod || 'N/A'}\nFreelancer: ${freelancerName}\nPackage: ${selectedPackage.charAt(0).toUpperCase() + selectedPackage.slice(1)}\nDate: ${moment().format('MMM D, YYYY, h:mm A')}\nTN Number: ${tnNumber}\nThank you for your purchase!`;

  const styles = {
    modalBody: { padding: isMobile ? '12px' : '16px 24px', background: '#f8fafc' },
    receiptContainer: { background: '#ffffff', padding: isMobile ? '16px' : '24px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' },
    header: { textAlign: 'center', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #f0f0f0' },
    logo: { width: '100px', height: 'auto', marginBottom: '8px' },
    descriptions: { marginBottom: '24px' },
    qrContainer: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: isMobile ? '16px' : '20px', borderRadius: '12px', textAlign: 'center', background: '#fafafa', border: '1px solid #f0f0f0' },
    qrCodeWrapper: { padding: '12px', background: '#ffffff', borderRadius: '8px', marginBottom: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
    actionContainer: { textAlign: 'center', marginTop: '24px' },
    actionButton: { height: '48px', borderRadius: '8px', fontSize: '16px', fontWeight: 500, minWidth: '180px' },
    footerText: { textAlign: 'center', marginTop: '24px' },
  };

  const downloadPDF = async () => {
    setLoading(true);
    const receiptElement = document.getElementById('receipt-content');
    const actionButtons = document.getElementById('action-buttons');
    if (actionButtons) actionButtons.style.display = 'none';

    try {
      const canvas = await html2canvas(receiptElement, {
        scale: 2,
        useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasWidth / canvasHeight;
      
      let newWidth = pdfWidth - 20; // with margin
      let newHeight = newWidth / ratio;

      if (newHeight > pdfHeight - 20) {
          newHeight = pdfHeight - 20;
          newWidth = newHeight * ratio;
      }

      const x = (pdfWidth - newWidth) / 2;
      const y = (pdfHeight - newHeight) / 2;

      pdf.addImage(imgData, 'PNG', x, y, newWidth, newHeight);
      pdf.save(`Aezop_Receipt_${invoiceNumber}.pdf`);
    } catch (error) {
      console.error('PDF Generation Error:', error);
      message.error('Failed to generate PDF. Please try again.');
    } finally {
      if (actionButtons) actionButtons.style.display = 'block';
      setLoading(false);
    }
  };
  
  return (
    <Modal open={visible} onCancel={onCancel} footer={null} centered width={isMobile ? '95%' : 500} closable bodyStyle={styles.modalBody}>
      <div id="receipt-content" style={styles.receiptContainer}>
        <div style={styles.header}>
          <img src={logo} alt="Aezop Logo" style={styles.logo} />
          <Title level={4} style={{ margin: 0 }}>Payment Successful</Title>
          <Text type="secondary">Official Payment Receipt</Text>
        </div>
        <Row gutter={[24, 24]}>
          <Col xs={24}>
            <Descriptions column={1} bordered size="small" style={styles.descriptions}>
              <Descriptions.Item label={<Space><InfoCircleOutlined />Order ID</Space>}>{orderId || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label={<Space><ShoppingOutlined />Gig ID</Space>}>{gig?.id || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label={<Space><DollarOutlined />Price</Space>}>{currentPackage.price !== 'N/A' ? `ETB ${currentPackage.price}` : 'N/A'}</Descriptions.Item>
              <Descriptions.Item label={<Space><FileTextOutlined />Invoice Number</Space>}>{invoiceNumber}</Descriptions.Item>
              <Descriptions.Item label={<Space><CalendarOutlined />Order Date</Space>}>{moment().format('MMM D, YYYY, h:mm A')}</Descriptions.Item>
              <Descriptions.Item label={<Space><InfoCircleOutlined />TN Number</Space>}>{tnNumber}</Descriptions.Item>
              <Descriptions.Item label={<Space><UserOutlined />Freelancer</Space>}>{freelancerName}</Descriptions.Item>
              <Descriptions.Item label={<Space><TagOutlined />Package</Space>}>{selectedPackage.charAt(0).toUpperCase() + selectedPackage.slice(1)}</Descriptions.Item>
              <Descriptions.Item label={<Space><CreditCardOutlined />Payment Method</Space>}>{paymentMethod || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label={<Space><FileTextOutlined />Payment Description</Space>}>{paymentDescription || 'N/A'}</Descriptions.Item>
            </Descriptions>
          </Col>
          <Col xs={24}>
            <div style={styles.qrContainer}>
              <Title level={5} style={{ fontSize: '16px', marginBottom: '16px' }}><QrcodeOutlined style={{ marginRight: '8px' }} />Scan for Details</Title>
              <div style={styles.qrCodeWrapper}>
                <QRCode
                  value={qrCodeReceiptString}
                  size={qrSize}
                  level="H"
                  imageSettings={{
                    src: logo,
                    height: logoSize,
                    width: logoSize,
                    excavate: true,
                  }}
                />
              </div>
              <Text type="secondary" style={{ fontSize: '13px' }}>Scan this code to view receipt details on your device.</Text>
            </div>
          </Col>
        </Row>
      </div>
      <div id="action-buttons" style={styles.actionContainer}>
        <Space direction={isMobile ? 'vertical' : 'horizontal'} size="middle" style={{ width: isMobile ? '100%' : 'auto' }}>
          <Button type="primary" icon={<DownloadOutlined />} style={styles.actionButton} onClick={downloadPDF} loading={loading}>Download Receipt</Button>
          <Button style={styles.actionButton} onClick={onCancel}>Done</Button>
        </Space>
      </div>
      <div style={styles.footerText}><Text type="secondary" style={{ fontSize: '14px' }}>Thank you for your purchase!</Text></div>
    </Modal>
  );
};

// Main Modal Controller
const GigDetailModal = ({ visible, onCancel, onConfirm, gig, selectedPackage, freelancerName }) => {
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [authError, setAuthError] = useState(null);
  const [paymentOptions, setPaymentOptions] = useState([]);
  const [loadingPaymentMethods, setLoadingPaymentMethods] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [paymentDescription, setPaymentDescription] = useState('');

  const [view, setView] = useState('summary'); // summary, processing_order, payment, processing_payment
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [form] = Form.useForm();
  const { width } = useWindowSize();
  const isMobile = width <= 576;

  const loadPaymentMethods = useCallback(async () => {
    setLoadingPaymentMethods(true);
    try {
      const response = await fetchPaymentMethods();
      const methods = Array.isArray(response.data) ? response.data : [];
      const activeMethods = methods.filter(method => method.status === 'active').map(method => ({ value: method.name, label: method.name }));
      setPaymentOptions(activeMethods);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      message.error('Failed to load payment methods.');
    } finally {
      setLoadingPaymentMethods(false);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      checkAuth();
      setInvoiceNumber(gig?.invoice_number || `GIG_INV-${uuidv4().replace(/-/g, '').substring(0, 8).toUpperCase()}`);
      loadPaymentMethods();
      setView('summary');
      setShowSuccessModal(false);
      setTermsAccepted(false);
      setOrderId(null);
      form.resetFields();
    }
  }, [gig, visible, form, loadPaymentMethods]);

  const checkAuth = async () => {
    try {
      const response = await fetch('https://aezope.com/api/user', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
          'X-XSRF-TOKEN': decodeURIComponent(document.cookie.replace(/(?:(?:^|.*;\s*)XSRF-TOKEN\s*=\s*([^;]*).*$)|^.*$/, '$1')),
        },
      });
      if (!response.ok) throw new Error('User not authenticated');
      setAuthError(null);
    } catch (error) {
      setAuthError('Please login first to place an order.');
    }
  };

  const packageDetails = {
    basic: { price: gig?.basic_price || 'N/A', delivery: gig?.basic_delivery_time || 'N/A', color: 'blue' },
    standard: { price: gig?.standard_price || 'N/A', delivery: gig?.standard_delivery_time || 'N/A', color: 'cyan' },
    premium: { price: gig?.premium_price || 'N/A', delivery: gig?.premium_delivery_time || 'N/A', color: 'gold' },
  };

  const currentPackage = packageDetails[selectedPackage] || packageDetails.basic;

  const handleConfirmOrder = async () => {
    if (!termsAccepted) {
      message.warning('Please accept the terms and conditions.');
      return;
    }
    setLoading(true);
    try {
      await fetch('https://aezope.com/sanctum/csrf-cookie', { method: 'GET', credentials: 'include' });
      const orderData = { gig_id: gig.id, package_type: selectedPackage };
      const response = await onConfirm(orderData);
      if (response?.order?.id) {
        setOrderId(response.order.id);
        setView('processing_order');
        setTimeout(() => setView('payment'), 2000);
      } else {
        throw new Error('Order ID not found in response.');
      }
    } catch (error) {
      if (error.response?.status === 401) setAuthError('Please login first to place an order.');
      else message.error(error.response?.data?.message || 'Failed to confirm order.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSubmit = async (values) => {
    if (!orderId) {
      message.error('Order ID is missing. Please confirm the order first.');
      return;
    }
    setLoading(true);
    try {
      await fetch('https://aezope.com/sanctum/csrf-cookie', { method: 'GET', credentials: 'include' });
      const xsrfToken = decodeURIComponent(document.cookie.replace(/(?:(?:^|.*;\s*)XSRF-TOKEN\s*=\s*([^;]*).*$)|^.*$/, '$1'));
      if (!xsrfToken) throw new Error('XSRF-TOKEN cookie is missing');

      const payload = {
        order_id: orderId,
        payment_description: values.payment_description,
        amount: currentPackage.price,
        payment_method: values.payment_method,
        phone_number: values.phone_number,
        bank_account_number: values.bank_account_number,
        bank_account_holder_name: values.bank_account_holder_name,
      };

      const response = await fetch('https://aezope.com/api/transactions/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-XSRF-TOKEN': xsrfToken },
        body: JSON.stringify(payload),
        credentials: 'include',
      });

      const result = await response.json();
      if (response.ok) {
        setSelectedPaymentMethod(values.payment_method);
        setPaymentDescription(values.payment_description);
        setView('processing_payment');
        setTimeout(() => {
          onCancel(); // Close the main modal
          setShowSuccessModal(true); // Open the success receipt modal
        }, 2500);
      } else {
        throw new Error(result.message || 'Failed to initiate payment.');
      }
    } catch (error) {
      message.error(error.message || 'Failed to initiate payment.');
      setLoading(false); // Only stop loading on error
    }
  };


  const handleCancelAll = () => {
    onCancel();
    setShowSuccessModal(false);
  };
  
  const styles = {
    modal: { padding: isMobile ? '12px' : '16px', minHeight: '300px', maxHeight: '80vh', overflowY: 'auto' },
    title: { fontSize: '20px', fontWeight: 600, textAlign: 'center', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    summary: { background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', borderLeft: '4px solid #1890ff' },
    descriptions: { marginBottom: '16px' },
    descriptionItem: { padding: '8px 0', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center' },
    label: { fontWeight: 500, color: '#595959', display: 'flex', alignItems: 'center', gap: '8px', minWidth: '140px' },
    content: { color: '#2d2d2d', display: 'flex', alignItems: 'center', gap: '8px' },
    checkbox: { margin: '12px 0', fontSize: '14px' },
    buttonContainer: { display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '12px', justifyContent: 'center', marginTop: '16px' },
    button: { height: '40px', borderRadius: '6px', fontSize: '14px', fontWeight: 500, width: isMobile ? '100%' : 'auto', minWidth: isMobile ? 'unset' : '120px' },
    paymentForm: { padding: '16px 0 0 0' },
    formItem: { marginBottom: '16px' },
    payNowButton: { background: '#1890ff', width: '100%', height: '40px', fontSize: '15px', fontWeight: 500 },
    icon: { color: '#1890ff', fontSize: '16px' },
  };
  
  const TransitionView = ({ icon, title, text }) => (
    <div style={{ textAlign: 'center', padding: '40px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
      <Spin indicator={icon} style={{ fontSize: 48, color: '#1890ff' }} />
      <Title level={4} style={{ marginTop: 24 }}>{title}</Title>
      <Text type="secondary">{text}</Text>
    </div>
  );

  const renderContent = () => {
    switch (view) {
      case 'summary':
        return (
          <>
            {authError && <Alert message="Authentication Required" description={authError} type="error" showIcon closable onClose={() => setAuthError(null)} style={{ marginBottom: '16px' }} />}
            <div style={styles.summary}>
              <Text>Ordering gig ID <strong style={{ color: '#1890ff' }}>{gig?.id || 'N/A'}</strong> from <strong style={{ color: '#1890ff' }}>{freelancerName}</strong> with <Tag color={currentPackage.color} icon={<TagOutlined />} style={{ fontSize: '13px', padding: '2px 8px' }}>{selectedPackage.charAt(0).toUpperCase() + selectedPackage.slice(1)}</Tag> package.</Text>
            </div>
            <div style={styles.descriptions}>
              <div style={styles.descriptionItem}><div style={styles.label}><UserOutlined style={styles.icon} /> Freelancer</div><div style={styles.content}>{freelancerName}</div></div>
              <div style={styles.descriptionItem}><div style={styles.label}><ShoppingOutlined style={styles.icon} /> Gig ID</div><div style={styles.content}>{gig?.id || 'N/A'}</div></div>
              <div style={styles.descriptionItem}><div style={styles.label}><TagOutlined style={styles.icon} /> Package</div><div style={styles.content}><Tag color={currentPackage.color}>{selectedPackage.charAt(0).toUpperCase() + selectedPackage.slice(1)}</Tag></div></div>
              <div style={styles.descriptionItem}><div style={styles.label}><DollarOutlined style={styles.icon} /> Price</div><div style={styles.content}>{currentPackage.price !== 'N/A' ? `ETB ${currentPackage.price}` : 'N/A'}</div></div>
              <div style={styles.descriptionItem}><div style={styles.label}><ClockCircleOutlined style={styles.icon} /> Delivery</div><div style={styles.content}>{currentPackage.delivery}</div></div>
              <div style={styles.descriptionItem}><div style={styles.label}><CalendarOutlined style={styles.icon} /> Order Date</div><div style={styles.content}>{moment().format('MMM D, YYYY, h:mm A')}</div></div>
              <div style={styles.descriptionItem}><div style={styles.label}><FileTextOutlined style={styles.icon} /> Invoice</div><div style={styles.content}>{invoiceNumber}</div></div>
            </div>
            <Checkbox checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} style={styles.checkbox}>
              I agree to the <a href="/terms" target="_blank" style={{ color: '#1890ff' }}>Terms and Conditions</a>.
            </Checkbox>
            <div style={styles.buttonContainer}>
              <Button style={{ ...styles.button, borderColor: '#d9d9d9' }} onClick={handleCancelAll}>Cancel</Button>
              <Button type="primary" loading={loading} onClick={handleConfirmOrder} style={styles.button} disabled={!termsAccepted || !!authError} icon={<CheckCircleOutlined />}>Confirm Order</Button>
            </div>
          </>
        );
      case 'processing_order':
        return <TransitionView icon={<LoadingOutlined spin />} title="Processing Order..." text="Your order is being confirmed. Please wait." />;
      case 'payment':
        return (
          <Form form={form} onFinish={handlePaymentSubmit} layout="vertical" style={styles.paymentForm}>
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card bordered={false} bodyStyle={{ padding: '16px' }}>
                  <Form.Item label={<Text strong><ShoppingOutlined style={{ marginRight: '8px' }} />Gig ID</Text>}><Input value={gig?.id || 'N/A'} disabled /></Form.Item>
                  <Form.Item label={<Text strong><FileTextOutlined style={{ marginRight: '8px' }} />Invoice Number</Text>}><Input value={invoiceNumber} disabled /></Form.Item>
                  <Form.Item label={<Text strong><DollarOutlined style={{ marginRight: '8px' }} />Amount</Text>} style={styles.formItem}><Input value={currentPackage.price} addonAfter="ETB" disabled /></Form.Item>
                  <Form.Item label={<Text strong><FileTextOutlined style={{ marginRight: '8px' }} />Description</Text>} name="payment_description" initialValue={`Payment for gig ${gig?.id || 'order'}`} rules={[{ required: true, message: 'Please input the payment description!' }]} style={styles.formItem}>
                    <Input placeholder="E.g. Payment for gig order" />
                  </Form.Item>
                  <Form.Item label={<Text strong><CreditCardOutlined style={{ marginRight: '8px' }} />Payment Method</Text>} name="payment_method" rules={[{ required: true, message: 'Please select a payment method!' }]} style={styles.formItem}>
                    <Select placeholder="Select a payment method" loading={loadingPaymentMethods} onChange={(value) => setSelectedPaymentMethod(value)}>
                      {paymentOptions.map(option => <Option key={option.value} value={option.value}>{option.label}</Option>)}
                    </Select>
                  </Form.Item>
                  {selectedPaymentMethod === 'Telebirr' && (
                    <Form.Item label={<Text strong><PhoneOutlined style={{ marginRight: '8px' }} />Phone Number</Text>} name="phone_number" rules={[{ required: true, message: 'Please input your phone number!' }, { pattern: /^09\d{8}$/, message: 'Please enter a valid Ethiopian phone number!' }]} style={styles.formItem}>
                      <Input placeholder="09XXXXXXXX" />
                    </Form.Item>
                  )}
                  {selectedPaymentMethod && selectedPaymentMethod !== 'Telebirr' && (
                    <>
                      <Form.Item label={<Text strong><BankOutlined style={{ marginRight: '8px' }} />Bank Account Number</Text>} name="bank_account_number" rules={[{ required: true, message: 'Please enter the bank account number!' }]} style={styles.formItem}><Input placeholder="Enter Account Number" /></Form.Item>
                      <Form.Item label={<Text strong><UserOutlined style={{ marginRight: '8px' }} />Account Holder Name</Text>} name="bank_account_holder_name" rules={[{ required: true, message: 'Please enter the account holder name!' }]} style={styles.formItem}><Input placeholder="Enter Account Holder Name" /></Form.Item>
                    </>
                  )}
                </Card>
              </Col>
              <Col span={24}>
                <Form.Item>
                  <Button type="primary" htmlType="submit" style={styles.payNowButton} icon={<DollarOutlined />} loading={loading} disabled={loadingPaymentMethods}>Initiate Payment</Button>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        );
      case 'processing_payment':
        return <TransitionView icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />} title="Payment Successful!" text="Generating your receipt. Please wait a moment." />;
      default:
        return null;
    }
  };

  const getTitle = () => {
    switch (view) {
      case 'summary': return <><InfoCircleOutlined /> Order Summary</>;
      case 'payment': return <><CreditCardOutlined /> Payment Method</>;
      case 'processing_order':
      case 'processing_payment':
        return <><ClockCircleOutlined /> Please Wait</>;
      default: return '';
    }
  };

  return (
    <>
      <Modal
        title={<div style={styles.title}>{getTitle()}</div>}
        open={visible}
        onCancel={handleCancelAll}
        footer={null}
        centered
        width={isMobile ? '95%' : 500}
        bodyStyle={styles.modal}
        closable={!loading} // Prevent closing while processing
      >
        {renderContent()}
      </Modal>

      {showSuccessModal && (
        <PaymentDetailModal
          visible={showSuccessModal}
          onCancel={handleCancelAll}
          gig={gig}
          selectedPackage={selectedPackage}
          freelancerName={freelancerName}
          invoiceNumber={invoiceNumber}
          orderId={orderId}
          paymentMethod={selectedPaymentMethod}
          paymentDescription={paymentDescription}
        />
      )}
    </>
  );
};

PaymentDetailModal.propTypes = {
  visible: PropTypes.bool.isRequired,
  onCancel: PropTypes.func.isRequired,
  gig: PropTypes.object,
  selectedPackage: PropTypes.string,
  freelancerName: PropTypes.string,
  invoiceNumber: PropTypes.string,
  orderId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  paymentMethod: PropTypes.string,
  paymentDescription: PropTypes.string,
};

PaymentDetailModal.defaultProps = {
  gig: null,
  selectedPackage: 'basic',
  freelancerName: 'Unknown Freelancer',
  invoiceNumber: 'N/A',
  orderId: null,
  paymentMethod: 'N/A',
  paymentDescription: 'N/A',
};

GigDetailModal.propTypes = {
  visible: PropTypes.bool.isRequired,
  onCancel: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  gig: PropTypes.object,
  selectedPackage: PropTypes.string,
  freelancerName: PropTypes.string,
};

GigDetailModal.defaultProps = {
  gig: null,
  selectedPackage: 'basic',
  freelancerName: 'Unknown Freelancer',
  onConfirm: () => {},
};

export default GigDetailModal;