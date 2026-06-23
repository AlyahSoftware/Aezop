import React from 'react';
import { Card, Space, Typography } from 'antd';
import PropTypes from 'prop-types';
import FreelancerNotification from './FreelancerNotification';

const { Title } = Typography;

const ProposalHeader = ({
  isMobile,
  unreadCount,
  handleNotificationModalOpen,
  notificationModal,
  notifications,
  markNotificationAsRead,
  handleNotificationModalCancel,
}) => (
  <Card
    style={{ marginBottom: 24, borderRadius: 8 }}
    bodyStyle={{ padding: isMobile ? 16 : 24 }}
  >
    <Space align="center" style={{ width: '100%', justifyContent: 'space-between' }}>
      <Title level={isMobile ? 4 : 2} style={{ margin: 0 }}>
        My Proposals
      </Title>
      <FreelancerNotification
        unreadCount={unreadCount}
        handleNotificationModalOpen={handleNotificationModalOpen}
        notificationModal={notificationModal}
        notifications={notifications}
        markNotificationAsRead={markNotificationAsRead}
        handleNotificationModalCancel={handleNotificationModalCancel}
        isMobile={isMobile}
      />
    </Space>
  </Card>
);

ProposalHeader.propTypes = {
  isMobile: PropTypes.bool.isRequired,
  unreadCount: PropTypes.number.isRequired,
  handleNotificationModalOpen: PropTypes.func.isRequired,
  notificationModal: PropTypes.object.isRequired,
  notifications: PropTypes.arrayOf(PropTypes.object).isRequired,
  markNotificationAsRead: PropTypes.func.isRequired,
  handleNotificationModalCancel: PropTypes.func.isRequired,
};

export default ProposalHeader;