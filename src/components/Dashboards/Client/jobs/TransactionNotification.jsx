import React, { useState, useCallback, useEffect } from 'react';
import { Modal, Button, List, Spin, Empty, Typography, Space, Badge } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import axios from 'axios';
import moment from 'moment';

const { Title, Text } = Typography;

const TransactionNotification = ({ messageApi, isMobile = false }) => {
  const [notifications, setNotifications] = useState([]);
  const [notificationModal, setNotificationModal] = useState({ open: false, loading: false });
  const unreadCount = notifications.filter(n => !n.read).length;

  const fetchNotifications = useCallback(async (showLoadingSpinner = false) => {
    if (showLoadingSpinner) setNotificationModal(prev => ({ ...prev, loading: true }));
    try {
      const notificationPromise = axios.get('/api/notification', { headers: { 'Accept': 'application/json' } }).then(res => res.data.data || []);
      const announcementPromise = axios.get('/api/announcements', { headers: { 'Accept': 'application/json' } }).then(res => res.data.data || []);
      
      const [stdNotifs, announcements] = await Promise.all([notificationPromise, announcementPromise]);
      const all = [...stdNotifs, ...announcements].sort((a, b) => moment(b.created_at).valueOf() - moment(a.created_at).valueOf());
      
      setNotifications(all);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      if (showLoadingSpinner) setNotificationModal(prev => ({ ...prev, loading: false }));
    }
  }, []);

  const markNotificationAsRead = useCallback(async (notification) => {
    setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, read: true } : n));
    try {
      const url = notification.type === 'announcement' ? `/api/announcements/${notification.id}/read` : `/api/notification/${notification.id}/read`;
      await axios.patch(url);
    } catch (error) {
      messageApi.error('Failed to mark as read');
    }
  }, [messageApi]);

  useEffect(() => {
    fetchNotifications(false);
    const interval = setInterval(() => fetchNotifications(false), 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const getTitle = (n) => {
    if (n.type === 'announcement') return n.title || 'Announcement';
    if (n.type === 'transaction_update') return 'Transaction Update';
    if (n.type === 'transaction_created') return 'New Transaction';
    if (n.type === 'new_job') return 'New Job Opportunity';
    return 'Notification';
  };

  return (
    <>
      <Badge count={unreadCount}>
        <Button icon={<BellOutlined />} onClick={() => { setNotificationModal({ open: true, loading: true }); fetchNotifications(true); }} />
      </Badge>

      <Modal
        title={<Title level={4} style={{ margin: 0 }}>Notifications</Title>}
        open={notificationModal.open}
        onCancel={() => setNotificationModal(prev => ({ ...prev, open: false }))}
        footer={[<Button key="close" onClick={() => setNotificationModal(prev => ({ ...prev, open: false }))}>Close</Button>]}
        width={isMobile ? '95vw' : 600}
      >
        <Spin spinning={notificationModal.loading}>
          {notifications.length === 0 && !notificationModal.loading ? (
            <Empty description="No notifications found." />
          ) : (
            <List
              itemLayout="vertical"
              dataSource={notifications}
              renderItem={(notification) => (
                <List.Item
                  key={notification.id}
                  style={{ 
                    background: notification.read ? 'transparent' : '#f0faff', 
                    padding: '12px', 
                    borderRadius: '8px', 
                    marginBottom: '8px',
                    borderBottom: '1px solid #f0f0f0' 
                  }}
                  actions={[
                    !notification.read && <Button size="small" type="link" onClick={() => markNotificationAsRead(notification)}>Mark as Read</Button>
                  ]}
                >
                  <List.Item.Meta
                    title={<Text strong style={{ fontSize: '16px' }}>{getTitle(notification)}</Text>}
                    description={
                      <Space direction="vertical" size={4} style={{ width: '100%' }}>
                        <Text style={{ color: '#595959', whiteSpace: 'pre-wrap' }}>
                          {/* Display the actual message body here */}
                          {notification.content || notification.message}
                        </Text>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {moment(notification.created_at).format('MMMM Do YYYY, h:mm:ss a')}
                        </Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          )}
        </Spin>
      </Modal>
    </>
  );
};

export default TransactionNotification;