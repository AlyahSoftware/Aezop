import React, { useState, useCallback, useEffect } from 'react';
import { Modal, Button, List, Spin, Empty, Typography, Space, Badge } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import axios from 'axios';
import moment from 'moment';

const { Title, Text } = Typography;

// ------------------------ Constants -------------------------------
const NOTIFICATION_POLL_INTERVAL = 30000; // 30 seconds

/**
 * FreelancerNotification Component
 * 
 * Shows notifications specific to freelancers (e.g., registration approval, skill approval, job updates).
 * Merges standard notifications from '/api/notifications' and announcements from '/api/announcements'.
 *
 * @param {object} props
 * @param {import('antd/es/message').MessageInstance} props.messageApi - AntD message API for feedback
 * @param {boolean} [props.isMobile=false] - Mobile-friendly rendering
 */
const FreelancerNotification = ({ messageApi, isMobile = false }) => {
  // --- State Management ---
  const [notifications, setNotifications] = useState([]);
  const [notificationModal, setNotificationModal] = useState({
    open: false,
    loading: false,
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  // --- API Interaction ---
  const fetchNotifications = useCallback(async (showLoadingSpinner = false) => {
    if (showLoadingSpinner) {
      setNotificationModal(prev => ({ ...prev, loading: true }));
    }
    try {
      // 1. Fetch standard notifications
      const notificationPromise = axios
        .get('/api/notifications', {
          headers: { Accept: 'application/json' },
        })
        .then(res => res.data.data || [])
        .catch(() => {
          console.warn('Failed to fetch standard notifications, defaulting to empty array.');
          return [];
        });

      // 2. Fetch announcements (using the user's endpoint defined in the provided Laravel controller)
      const announcementPromise = axios
        .get('/api/announcements', {
          headers: { Accept: 'application/json' },
        })
        .then(res => res.data.data || [])
        .catch(() => {
          console.warn('Failed to fetch announcements, defaulting to empty array.');
          return [];
        });

      const [standardNotifications, announcements] = await Promise.all([
        notificationPromise,
        announcementPromise,
      ]);

      // 3. Merge and sort by creation date (descending)
      const allNotifications = [...standardNotifications, ...announcements].sort(
        (a, b) => moment(b.created_at).valueOf() - moment(a.created_at).valueOf()
      );

      setNotifications(allNotifications);
    } catch (error) {
      console.error('Error fetching combined notifications:', error);
      messageApi.error(error.response?.data?.message || 'Failed to load notifications');
      setNotifications([]);
    } finally {
      if (showLoadingSpinner) {
        setNotificationModal(prev => ({ ...prev, loading: false }));
      }
    }
  }, [messageApi]);

  const markNotificationAsRead = useCallback(
    async (notification) => {
      const originalNotifications = [...notifications];
      const notificationId = notification.id;
      const isAnnouncement = notification.type === 'announcement';
      
      // Optimistic update: Update the UI immediately
      setNotifications(prev =>
        prev.map(n => (n.id === notificationId && n.type === notification.type ? { ...n, read: true } : n))
      );

      try {
        if (isAnnouncement) {
          // Use the specific announcement read route: PATCH /api/announcements/{id}/read
          await axios.patch(`/api/announcements/${notificationId}/read`, {}, {
            headers: { Accept: 'application/json' },
          });
        } else {
          // Standard notification read route: PATCH /api/notifications/{id}/read
          await axios.patch(`/api/notifications/${notificationId}/read`, {}, {
            headers: { Accept: 'application/json' },
          });
        }
      } catch (error) {
        console.error(`Error marking ${isAnnouncement ? 'announcement' : 'notification'} ${notificationId} as read:`, error);
        messageApi.error('Failed to mark as read. Please try again.');
        setNotifications(originalNotifications); // Revert state on failure
      }
    },
    [notifications, messageApi]
  );

  const handleNotificationModalOpen = useCallback(() => {
    setNotificationModal({ open: true, loading: true });
    fetchNotifications(true);
  }, [fetchNotifications]);

  const handleNotificationModalCancel = useCallback(() => {
    setNotificationModal(prev => ({ ...prev, open: false }));
  }, []);

  useEffect(() => {
    fetchNotifications(false);
    const notificationInterval = setInterval(
      () => fetchNotifications(false),
      NOTIFICATION_POLL_INTERVAL
    );
    return () => clearInterval(notificationInterval);
  }, [fetchNotifications]);

  const renderNotificationList = () => {
    if (notifications.length === 0 && !notificationModal.loading) {
      return <Empty description="No notifications found." />;
    }

    return (
      <List
        dataSource={notifications}
        renderItem={(notification) => {
          const isAnnouncement = notification.type === 'announcement';
          const titleText = isAnnouncement ? 
                            `Announcement: ${notification.title || (notification.message.startsWith('Announcement:') ? notification.message.substring(13).trim() : notification.message)}` : 
                            notification.message || 'No message content';

          // Use a compound key to distinguish between notification types with the same ID
          const listItemKey = `${notification.type || 'notification'}-${notification.id}`; 
          
          return (
            <List.Item
              key={listItemKey}
              actions={[
                !notification.read && (
                  <Button
                    size="small"
                    onClick={() => markNotificationAsRead(notification)}
                    aria-label={`Mark as read: ${notification.message}`}
                  >
                    Mark as Read
                  </Button>
                ),
              ]}
            >
              <List.Item.Meta
                title={
                  <Text strong={!notification.read}>
                    {titleText}
                  </Text>
                }
                description={
                  <Space direction="vertical" size="small">
                    {/* Display full content for announcements as a secondary text field */}
                    {isAnnouncement && notification.content && (
                      <Text type="secondary" style={{ whiteSpace: 'pre-wrap' }}>
                        {notification.content.length > 100 
                          ? `${notification.content.substring(0, 100)}... (Click to view full)` 
                          : notification.content}
                      </Text>
                    )}
                    <Text type="secondary">
                      {notification.created_at
                        ? moment(notification.created_at).format('MMMM Do YYYY, h:mm:ss a')
                        : 'N/A'}
                    </Text>
                    {notification.data && (
                      <Text type="secondary">
                        Job ID: {notification.data?.job_id || 'N/A'} | Invoice: {notification.data?.invoice_number || 'N/A'}
                      </Text>
                    )}
                  </Space>
                }
              />
            </List.Item>
          );
        }}
      />
    );
  };

  return (
    <>
      <Badge count={unreadCount} title={`${unreadCount} unread notifications`}>
        <Button
          icon={<BellOutlined />}
          onClick={handleNotificationModalOpen}
          aria-label="View notifications"
        >
          {!isMobile && ''}
        </Button>
      </Badge>

      <Modal
        title={
          <Title level={4} style={{ margin: 0 }}>
            Freelancer Notifications
          </Title>
        }
        open={notificationModal.open}
        onCancel={handleNotificationModalCancel}
        footer={[
          <Button key="close" onClick={handleNotificationModalCancel}>
            Close
          </Button>,
        ]}
        width={isMobile ? '95vw' : 600}
        destroyOnClose
      >
        <Spin spinning={notificationModal.loading} tip="Loading notifications...">
          {renderNotificationList()}
        </Spin>
      </Modal>
    </>
  );
};

export default FreelancerNotification;