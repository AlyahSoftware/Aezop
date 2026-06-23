import React from 'react';
import { Modal, Button, Typography, Descriptions, Image, Spin, Grid } from 'antd';
import { MessageOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import moment from 'moment';

const { Title, Text } = Typography;

const OrderDetailsModal = ({ isVisible, setIsVisible, order, loading, handleStartChat, getStatusTag, screens }) => {
  const capitalize = (s) => s && s.charAt(0).toUpperCase() + s.slice(1);

  if (!order) return null;

  const modalTitle = (
    <Title level={4} style={{ margin: 0, paddingRight: 30 }} ellipsis={{ tooltip: order.title }}>
      {order.title || 'Order Details'}
    </Title>
  );

  return (
    <Modal
      title={modalTitle}
      open={isVisible}
      onCancel={() => setIsVisible(false)}
      width={screens.lg ? 600 : screens.sm ? 'calc(40vw + 100px)' : 'calc(50vw + 150px)'}
      destroyOnClose
      footer={[
        <Button key="close" onClick={() => setIsVisible(false)}>
          Close
        </Button>,
        order.client?.id && (
          <Button
            key="chat"
            type="primary"
            icon={<MessageOutlined />}
            onClick={() => handleStartChat(order.client?.id)}
          >
            Start Chat
          </Button>
        ),
      ]}
      bodyStyle={{ padding: screens.sm ? 24 : 16 }}
    >
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <Spin size="large" />
        </div>
      ) : (
        <div style={{ maxWidth: '100%', overflowX: 'auto' }}>
          <Descriptions
            bordered
            column={1}
            size={screens.sm ? 'middle' : 'small'}
            labelStyle={{ width: screens.sm ? '200px' : '150px', fontWeight: 'bold' }}
            contentStyle={{ minWidth: '150px' }}
            style={{ marginBottom: '24px' }}
          >
            <Descriptions.Item label="Gig Title">{order.title || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Gig ID">{order.gig_id || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Client">
              {order.client?.id ? (
                <Link to={`/profile/${order.client.id}`}>{order.client?.name || 'Unknown Client'}</Link>
              ) : (
                order.client?.name || 'Unknown Client'
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Client ID">{order.client?.id || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Invoice Number">
              <Text copyable={{ tooltips: ['Copy', 'Copied!'] }}>{order.invoice_number || 'N/A'}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Price">ETB {order.price || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Package Type">{capitalize(order.package_type) || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Status">
              {getStatusTag(order.status, order.id, order.purchase_date, order.delivery_duration)}
            </Descriptions.Item>
            <Descriptions.Item label="Purchase Date">
              {moment(order.purchase_date).format('MMM Do YYYY, h:mm:ss A') || 'N/A'}
            </Descriptions.Item>
            {order.delivery_duration && (
              <Descriptions.Item label="Delivery Duration">{order.delivery_duration} days</Descriptions.Item>
            )}
          </Descriptions>
          {order.featured_image && (
            <div style={{ textAlign: 'center', marginTop: '24px' }}>
              <Text strong style={{ display: 'block', marginBottom: '8px' }}>
                Featured Image
              </Text>
              <Image
                src={order.featured_image}
                alt="Gig Featured Image"
                style={{
                  maxWidth: screens.sm ? '400px' : '100%',
                  width: '100%',
                  objectFit: 'contain',
                  borderRadius: '8px',
                }}
              />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};

export default OrderDetailsModal;