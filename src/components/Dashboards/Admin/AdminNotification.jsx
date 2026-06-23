import React, { useState, useCallback, useEffect } from 'react';
import { Modal, Button, List, Spin, Empty, Typography, Space, Badge } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import axios from 'axios';
import moment from 'moment';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

const echo = new Echo({
    broadcaster: 'pusher',
    key: import.meta.env.VITE_PUSHER_APP_KEY,
    cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
    forceTLS: true,
    authEndpoint: '/broadcasting/auth',
    auth: {
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
            Accept: 'application/json',
        },
    },
});

const { Title, Text } = Typography;

const AdminNotification = ({ messageApi, isMobile }) => {
  const [notifications, setNotifications] = useState([]);
  const [notificationModal, setNotificationModal] = useState({ open: false, loading: false });
  const unreadCount = notifications.filter(n => !n.read).length;

  const fetchNotifications = useCallback(async (showLoadingSpinner = false) => {
    if (showLoadingSpinner) {
      setNotificationModal(prev => ({ ...prev, loading: true }));
    }
    try {
      const notificationPromise = axios.get('/api/notification', { headers: { 'Accept': 'application/json' } }).then(res => res.data.data || []);
      const announcementPromise = axios.get('/api/announcements', { headers: { 'Accept': 'application/json' } }).then(res => res.data.data || []);
        
      const [standardNotifications, announcements] = await Promise.all([notificationPromise, announcementPromise]);

      const allNotifications = [...standardNotifications, ...announcements].sort(
        (a, b) => moment(b.created_at).valueOf() - moment(a.created_at).valueOf()
      );

      setNotifications(allNotifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setNotifications([]);
    } finally {
      if (showLoadingSpinner) {
        setNotificationModal(prev => ({ ...prev, loading: false }));
      }
    }
  }, []);

  const markNotificationAsRead = useCallback(async (notification) => {
    const originalNotifications = [...notifications];
    setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, read: true } : n));
    try {
      const url = notification.type === 'announcement' ? `/api/announcements/${notification.id}/read` : `/api/notification/${notification.id}/read`;
      await axios.patch(url);
    } catch (error) {
      messageApi.error('Failed to mark as read');
      setNotifications(originalNotifications);
    }
  }, [notifications, messageApi]);

  const handleNotificationModalOpen = useCallback(() => {
    setNotificationModal({ open: true, loading: true });
    fetchNotifications(true);
  }, [fetchNotifications]);

  useEffect(() => {
    fetchNotifications(false);
    const interval = setInterval(() => fetchNotifications(false), 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  useEffect(() => {
    // 1. Get User ID securely
    const userId = localStorage.getItem('user_id');
    if (!userId) return;

    // 2. Define the channel
    const channel = echo.private(`App.Models.User.${userId}`);

    // 3. Listen for the event
    // The '.' prefix prevents Laravel Echo from appending the namespace again
    channel.listen('.Illuminate\\Notifications\\Events\\BroadcastNotificationCreated', (e) => {
        console.log('Notification received:', e);
        
        // Refresh the notification list
        fetchNotifications(false);
        
        // Show popup toast
        messageApi.info(e.message || 'New Notification received');
    });

    // 4. Cleanup on unmount
    return () => {
        channel.stopListening('.Illuminate\\Notifications\\Events\\BroadcastNotificationCreated');
        echo.leave(`App.Models.User.${userId}`);
    };
  }, [fetchNotifications, messageApi]);

  // Helper to determine Title based on type
  const getNotificationTitle = (n) => {
    if (n.type === 'announcement') return n.title || 'Announcement';
    if (n.type === 'transaction_created') return 'New Transaction Alert';
    if (n.type === 'transaction_update') return 'Transaction Status Update';
    if (n.type === 'new_job') return 'New Job Posted';
    return 'Admin Notification';
  };

  return (
    <>
      <Badge count={unreadCount}>
        <Button icon={<BellOutlined />} onClick={handleNotificationModalOpen} style={{ color: isMobile ? '#fff' : '#000' }} />
      </Badge>

      <Modal
        title={<Title level={4} style={{ margin: 0 }}>Admin Notifications</Title>}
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
                  style={{ background: notification.read ? 'transparent' : '#f0faff', padding: '12px', borderRadius: '8px', marginBottom: '8px' }}
                  actions={[
                    !notification.read && <Button size="small" type="link" onClick={() => markNotificationAsRead(notification)}>Mark as Read</Button>
                  ]}
                >
                  <List.Item.Meta
                    title={<Text strong>{getNotificationTitle(notification)}</Text>}
                    description={
                      <Space direction="vertical" style={{ width: '100%' }} size={2}>
                        <Text style={{ whiteSpace: 'pre-wrap', color: '#595959' }}>
                           {/* Display the message body here */}
                           {notification.content || notification.message}
                        </Text>
                        <Text type="secondary" style={{ fontSize: '12px', marginTop: '4px' }}>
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

export default AdminNotification;