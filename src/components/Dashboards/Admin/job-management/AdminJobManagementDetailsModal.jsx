import React from 'react';
import { Modal, Button, Descriptions, Tag, Space } from 'antd';
import moment from 'moment';
import ProposalManagement from './ProposalManagement';

const AdminJobManagementDetailsModal = ({
  detailsModalVisible,
  setDetailsModalVisible,
  selectedJob,
  setSelectedJob,
  selectedProposal,
  setSelectedProposal,
  chats,
  handleChatNavigate,
  isMobile,
}) => {
  return (
    <>
      {/* Job Details Modal */}
      <Modal
        title="Job Details"
        open={detailsModalVisible}
        onCancel={() => {
          setDetailsModalVisible(false);
          setSelectedJob(null);
          setSelectedProposal(null);
        }}
        footer={null}
        width={isMobile ? '95vw' : 800}
      >
        {selectedJob && (
          <>
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Title">{selectedJob.title || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label="Description">{selectedJob.description || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label="Budget">
                {selectedJob.budget ? `$${parseFloat(selectedJob.budget).toFixed(2)}` : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Freelancer Level">
                {selectedJob.freelancer_level
                  ? selectedJob.freelancer_level.charAt(0).toUpperCase() + selectedJob.freelancer_level.slice(1)
                  : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Visibility">
                {selectedJob.visibility
                  ? selectedJob.visibility.charAt(0).toUpperCase() + selectedJob.visibility.slice(1)
                  : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={selectedJob.status === 'active' ? 'green' : selectedJob.status === 'deactivated' ? 'red' : 'blue'}>
                  {selectedJob.status ? selectedJob.status.charAt(0).toUpperCase() + selectedJob.status.slice(1) : 'N/A'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Fund Status">
                <Tag color={selectedJob.fundStatus === 'verified' ? 'green' : selectedJob.fundStatus === 'rejected' ? 'red' : 'orange'}>
                  {selectedJob.fundStatus ? selectedJob.fundStatus.charAt(0).toUpperCase() + selectedJob.fundStatus.slice(1) : 'N/A'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Client">{selectedJob.client?.name || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label="Skills">
                {selectedJob.skills?.length ? selectedJob.skills.map((skill) => <Tag key={skill}>{skill}</Tag>) : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Categories">
                {selectedJob.categories?.length ? selectedJob.categories.map((category) => <Tag key={category}>{category}</Tag>) : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Subcategories">
                {selectedJob.subcategories?.length ? selectedJob.subcategories.map((sub) => <Tag key={sub}>{sub}</Tag>) : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Tags">
                {selectedJob.tags?.length ? selectedJob.tags.map((tag) => <Tag key={tag}>{tag}</Tag>) : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Number of Requests">{selectedJob.number_of_requests || 0}</Descriptions.Item>
              <Descriptions.Item label="Request Freelancers">
                {selectedJob.request_freelancers?.length ? selectedJob.request_freelancers.join(', ') : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Created At">
                {selectedJob.created_at ? moment(selectedJob.created_at).format('YYYY-MM-DD HH:mm') : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Updated At">
                {selectedJob.updated_at ? moment(selectedJob.updated_at).format('YYYY-MM-DD HH:mm') : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Chats">
                <Space direction="vertical">
                  {chats[`${selectedJob.id}-group`] && (
                    <Button
                      type="link"
                      onClick={() => handleChatNavigate(selectedJob.id, null)}
                    >
                      Group Chat (Client, Freelancer, Admin)
                    </Button>
                  )}
                  {chats[`${selectedJob.id}-client`] && (
                    <Button
                      type="link"
                      onClick={() => handleChatNavigate(selectedJob.id, 'client')}
                    >
                      Client Chat
                    </Button>
                  )}
                  {chats[`${selectedJob.id}-freelancer`] && (
                    <Button
                      type="link"
                      onClick={() => handleChatNavigate(selectedJob.id, 'freelancer')}
                    >
                      Freelancer Chat
                    </Button>
                  )}
                </Space>
              </Descriptions.Item>
            </Descriptions>
            {isMobile && (
              <ProposalManagement
                proposals={selectedJob.proposals || []}
                isMobile={isMobile}
                proposalsLoading={selectedJob.proposalsLoading || false}
                onViewDetails={(proposal) => setSelectedProposal(proposal)}
              />
            )}
          </>
        )}
      </Modal>

      {/* Proposal Details Modal */}
      <Modal
        title="Proposal Details"
        open={!!selectedProposal}
        onCancel={() => setSelectedProposal(null)}
        footer={[<Button key="close" onClick={() => setSelectedProposal(null)}>Close</Button>]}
        width={isMobile ? '95vw' : 600}
      >
        {selectedProposal && (
          <Descriptions bordered column={1}>
            <Descriptions.Item label="Proposal ID">{selectedProposal.id}</Descriptions.Item>
            <Descriptions.Item label="Freelancer">{`Name: ${selectedProposal.freelancer_name || 'N/A'} (ID: ${selectedProposal.freelancer_id})`}</Descriptions.Item>
            <Descriptions.Item label="Duration">{selectedProposal.duration.replace(/_/g, ' ')}</Descriptions.Item>
            <Descriptions.Item label="Cover Letter">{selectedProposal.cover_letter || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Attachments">
              {selectedProposal.attachments?.length ? (
                <Space direction="vertical" size="small">
                  {selectedProposal.attachments.map((url, idx) => (
                    <a key={idx} href={url} download={`attachment-${idx + 1}.${url.split('.').pop() || 'file'}`}>
                      <Tag>File {idx + 1}: {`attachment-${idx + 1}.${url.split('.').pop() || 'file'}`}</Tag>
                    </a>
                  ))}
                </Space>
              ) : 'None'}
            </Descriptions.Item>
            <Descriptions.Item label="Portfolio">
              {selectedProposal.portfolio ? (
                <a href={selectedProposal.portfolio} target="_blank" rel="noopener noreferrer">View Portfolio</a>
              ) : 'None'}
            </Descriptions.Item>
            <Descriptions.Item label="Submitted">{moment(selectedProposal.created_at).format('MMM D, YYYY')}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </>
  );
};

export default AdminJobManagementDetailsModal;