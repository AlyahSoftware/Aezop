import React from 'react';
import {Card, Descriptions, Space, Typography } from 'antd';
import PropTypes from 'prop-types';
import moment from 'moment';
import CountdownTimer from './CountdownTimer';
import ProposalActions from './ProposalActions';
import { Link } from 'react-router-dom';
const { Title } = Typography;

const ProposalCard = ({
  proposal,
  hiredJobs,
  countdowns,
  isMobile,
  handleViewDetails,
  startJob,
  finishJob,
  uploadFiles,
  chats,
  setChatModalVisible,
  setSelectedProposalForChat,
  setChatParticipants,
  setConfirmChatModalVisible,
  messageApi,
}) => {
  const hiredJob = hiredJobs[proposal.job_id];

  return (
    <Card
      key={proposal.id}
      style={{ marginBottom: 16, borderRadius: 8 }}
      bodyStyle={{ padding: '16px' }}
    >
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <Title level={5} style={{ margin: 0, lineHeight: '1.3' }}>
          <Link to={`/jobs/${proposal.job_id}`} style={{ color: '#1890ff', textDecoration: 'underline' }}>
            {proposal.job?.title || 'N/A'}
          </Link>
        </Title>
        <Descriptions column={1} size="small" labelStyle={{ fontWeight: 600 }}>
          <Descriptions.Item label="Duration">
            {proposal.duration ? proposal.duration.replace(/_/g, ' ') : 'N/A'}
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            <span
              style={{
                color: proposal.acceptance_status === 'accepted' ? '#52c41a' : proposal.acceptance_status === 'rejected' ? '#ff4d4f' : proposal.acceptance_status === 'under_interview' ? '#1890ff' : proposal.acceptance_status === 'pending' ? '#fa8c16' : '#595959',
                border: `1px solid ${proposal.acceptance_status === 'accepted' ? '#b7eb8f' : proposal.acceptance_status === 'rejected' ? '#ffa39e' : proposal.acceptance_status === 'under_interview' ? '#91d5ff' : proposal.acceptance_status === 'pending' ? '#ffd591' : '#d9d9d9'}`,
                background: proposal.acceptance_status === 'accepted' ? '#f6ffed' : proposal.acceptance_status === 'rejected' ? '#fff1f0' : proposal.acceptance_status === 'under_interview' ? '#e6f7ff' : proposal.acceptance_status === 'pending' ? '#fff7e6' : '#fafafa',
                padding: '0 7px',
                borderRadius: '2px',
              }}
            >
              {proposal.acceptance_status ? proposal.acceptance_status.replace(/_/g, ' ').toUpperCase() : 'N/A'}
            </span>
          </Descriptions.Item>
          <Descriptions.Item label="Started At">
            {hiredJob?.started_at ? (
              <Space direction="vertical" size={4}>
                <span>{moment(hiredJob.started_at).format('MMM D, YYYY')}</span>
                <CountdownTimer jobId={proposal.job_id} countdowns={countdowns} />
              </Space>
            ) : '-'}
          </Descriptions.Item>
        </Descriptions>
        <ProposalActions
          proposal={proposal}
          hiredJobs={hiredJobs}
          startJob={startJob}
          finishJob={finishJob}
          uploadFiles={uploadFiles}
          chats={chats}
          handleViewDetails={handleViewDetails}
          setChatModalVisible={setChatModalVisible}
          setSelectedProposalForChat={setSelectedProposalForChat}
          setChatParticipants={setChatParticipants}
          setConfirmChatModalVisible={setConfirmChatModalVisible}
          messageApi={messageApi}
          isMobile={isMobile}
        />
      </Space>
    </Card>
  );
};

ProposalCard.propTypes = {
  proposal: PropTypes.object.isRequired,
  hiredJobs: PropTypes.object.isRequired,
  countdowns: PropTypes.object.isRequired,
  isMobile: PropTypes.bool.isRequired,
  handleViewDetails: PropTypes.func.isRequired,
  startJob: PropTypes.func.isRequired,
  finishJob: PropTypes.func.isRequired,
  uploadFiles: PropTypes.func.isRequired,
  chats: PropTypes.object.isRequired,
  setChatModalVisible: PropTypes.func.isRequired,
  setSelectedProposalForChat: PropTypes.func.isRequired,
  setChatParticipants: PropTypes.func.isRequired,
  setConfirmChatModalVisible: PropTypes.func.isRequired,
  messageApi: PropTypes.object.isRequired,
};

export default ProposalCard;