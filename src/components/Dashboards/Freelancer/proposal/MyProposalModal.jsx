/* eslint-disable no-unused-vars */
import React from 'react';
import { Modal, Button, Descriptions, Tag, Typography } from 'antd';
import { Link } from 'react-router-dom';
import moment from 'moment';
const {Paragraph, Text} = Typography;
const MyProposalModal = ({
  viewModal,
  handleViewModalCancel,
  chatModalVisible,
  setChatModalVisible,
  confirmChatModalVisible,
  setConfirmChatModalVisible,
  selectedProposalForChat,
  setSelectedProposalForChat,
  chatParticipants,
  setChatParticipants,
  messageApi,
  isMobile,
}) => {
  const getFileName = (url, index) => {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      const extension = pathname.split('.').pop() || 'file';
      return `attachment-${index + 1}.${extension}`;
    } catch (e) {
      return `attachment-${index + 1}`;
    }
  };

  return (
    <>
      {viewModal.proposal && (
        <Modal
          title={<h4 style={{ margin: 0 }}>Proposal Details</h4>}
          open={viewModal.open}
          onCancel={handleViewModalCancel}
          footer={[<Button key="close" onClick={handleViewModalCancel}>Close</Button>]}
          width={isMobile ? '95vw' : 600}
        >
          <Descriptions bordered column={1} size="small" style={{ marginTop: 24 }} labelStyle={{ fontWeight: '600' }}>
            <Descriptions.Item label="Job Title">
              <Link to={`/jobs/${viewModal.proposal.job_id}`} className="text-blue-600 hover:underline">
                {viewModal.proposal.job_title || 'N/A'}
              </Link>
            </Descriptions.Item>
            <Descriptions.Item label="Proposal ID">{viewModal.proposal.id}</Descriptions.Item>
            <Descriptions.Item label="Submitted On">{moment(viewModal.proposal.created_at).format('MMMM Do YYYY, h:mm a')}</Descriptions.Item>
            <Descriptions.Item label="Proposed Duration">{viewModal.proposal.duration ? viewModal.proposal.duration.replace(/_/g, ' ') : 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color={
                viewModal.proposal.acceptance_status === 'accepted' ? 'green' :
                viewModal.proposal.acceptance_status === 'rejected' ? 'red' :
                viewModal.proposal.acceptance_status === 'under_interview' ? 'blue' :
                viewModal.proposal.acceptance_status === 'pending' ? 'orange' : 'default'
              }>
                {viewModal.proposal.acceptance_status ? viewModal.proposal.acceptance_status.replace(/_/g, ' ').toUpperCase() : 'N/A'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Portfolio">
              {viewModal.proposal.portfolio ? (
                <a href={viewModal.proposal.portfolio} target="_blank" rel="noopener noreferrer">View Portfolio</a>
              ) : (
                <Text type="secondary">Not provided</Text>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Attachments">
              {viewModal.proposal.attachments?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {viewModal.proposal.attachments.map((url, idx) => (
                    <a key={idx} href={url} download={getFileName(url, idx)}>
                      {getFileName(url, idx)}
                    </a>
                  ))}
                </div>
              ) : (
                <Text type="secondary">No attachments</Text>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Cover Letter">
              <Paragraph style={{ whiteSpace: 'pre-wrap', margin: 0 }}>
                {viewModal.proposal.cover_letter || <Text type="secondary">Not provided</Text>}
              </Paragraph>
            </Descriptions.Item>
          </Descriptions>
        </Modal>
      )}

      <Modal
        title="Start Chat"
        open={chatModalVisible}
        onOk={() => {
          setChatModalVisible(false);
          // The actual chat creation is handled in FreelancerMessage
        }}
        onCancel={() => {
          setChatModalVisible(false);
          setSelectedProposalForChat(null);
        }}
        okText="Start Chat"
        cancelText="Cancel"
        okButtonProps={{
          disabled: !selectedProposalForChat || selectedProposalForChat?.acceptance_status !== 'accepted' || !selectedProposalForChat?.job?.client_id,
        }}
        width={isMobile ? '95vw' : 400}
      >
        <Text>Start a chat for job: {selectedProposalForChat?.job_title || 'N/A'}</Text>
        {selectedProposalForChat?.job?.client_id && selectedProposalForChat?.acceptance_status === 'accepted' ? (
          <Paragraph>
            Chat will include:
            <ul>
              <li>Client: {selectedProposalForChat?.job?.client?.name || 'N/A'}</li>
              <li>Freelancer: You</li>
              <li>Admin: (Selected by system)</li>
            </ul>
          </Paragraph>
        ) : (
          <Paragraph type="secondary">
            Please ensure the proposal is accepted and a valid client is assigned to the job.
          </Paragraph>
        )}
      </Modal>

      <Modal
        title="Confirm Chat Creation"
        open={confirmChatModalVisible}
        onOk={() => {
          setConfirmChatModalVisible(false);
          setSelectedProposalForChat(null);
        }}
        onCancel={() => {
          setConfirmChatModalVisible(false);
          setSelectedProposalForChat(null);
        }}
        okText="OK"
        cancelText="Cancel"
        width={isMobile ? '95vw' : 400}
      >
        <Text>Chat created for job: {selectedProposalForChat?.job_title || 'N/A'}</Text>
        <Paragraph>
          Participants:
          <ul>
            <li>Client: {chatParticipants.client_name}</li>
            <li>Admin: {chatParticipants.admin_name}</li>
          </ul>
        </Paragraph>
      </Modal>
    </>
  );
};

export default MyProposalModal;