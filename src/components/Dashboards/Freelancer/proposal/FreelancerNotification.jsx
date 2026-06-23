import React from 'react';
import { Button, Modal, Spin, List, Space, Tag, Badge, Typography, Empty } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import moment from 'moment';

const { Text } = Typography;

const FreelancerNotification = ({
  unreadCount,
  handleNotificationModalOpen,
  notificationModal,
  notifications,
  markNotificationAsRead,
  handleNotificationModalCancel,
  isMobile,
}) => {
  return (
    <>
      <Badge count={unreadCount}>
        <Button
          icon={<BellOutlined />}
          onClick={handleNotificationModalOpen}
          aria-label="View notifications"
        >
          {!isMobile && 'Notifications'}
        </Button>
      </Badge>

      <Modal
        title="Notifications"
        open={notificationModal?.open || false}
        onCancel={handleNotificationModalCancel}
        footer={[<Button key="close" onClick={handleNotificationModalCancel}>Close</Button>]}
        width={isMobile ? '95vw' : 600}
      >
        <Spin spinning={notificationModal?.loading || false} tip="Loading notifications...">
          {notifications.length > 0 ? (
            <List
              itemLayout="horizontal"
              dataSource={notifications}
              renderItem={(notification) => (
                <List.Item
                  onClick={() => !notification.read && markNotificationAsRead(notification.id)}
                  style={{ cursor: notification.read ? 'default' : 'pointer', padding: '8px 0' }}
                >
                  <List.Item.Meta
                    title={
                      <Text strong={!notification.read}>
                        {notification.message || 'No message content'}
                      </Text>
                    }
                    description={
                      <Space direction="vertical" size="small">
                        <Text type="secondary">
                          {moment(notification.created_at).format('MMMM Do YYYY, h:mm a')}
                        </Text>
                        <Tag color={notification.read ? 'default' : 'blue'}>
                          {notification.read ? 'Read' : 'Unread'}
                        </Tag>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          ) : (
            <Empty description="No notifications available." />
          )}
        </Spin>
      </Modal>
    </>
  );
};

export default FreelancerNotification;