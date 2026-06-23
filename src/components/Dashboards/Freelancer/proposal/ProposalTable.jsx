import React from 'react';
import { Table, Tag } from 'antd';
import PropTypes from 'prop-types';
import moment from 'moment';
import CountdownTimer from './CountdownTimer';
import ProposalActions from './ProposalActions';
import { Link } from 'react-router-dom';

const ProposalTable = ({
  proposals,
  hiredJobs,
  countdowns,
  pagination,
  handleTableChange,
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
  isMobile,
}) => {
  const columns = [
    {
      title: 'Job Title',
      dataIndex: 'job_title',
      key: 'job_title',
      render: (_, record) => (
        <Link to={`/jobs/${record.job_id}`} style={{ color: '#1890ff', textDecoration: 'underline' }}>
          {record.job?.title || 'N/A'}
        </Link>
      ),
      width: '25%',
    },
    {
      title: 'Duration',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration) => duration ? duration.replace(/_/g, ' ') : 'N/A',
      width: '20%',
    },
    {
      title: 'Status',
      dataIndex: 'acceptance_status',
      key: 'acceptance_status',
      align: 'center',
      render: (status) => (
        <Tag
          style={{
            color: status === 'accepted' ? '#52c41a' : status === 'rejected' ? '#ff4d4f' : status === 'under_interview' ? '#1890ff' : status === 'pending' ? '#fa8c16' : '#595959',
            border: `1px solid ${status === 'accepted' ? '#b7eb8f' : status === 'rejected' ? '#ffa39e' : status === 'under_interview' ? '#91d5ff' : status === 'pending' ? '#ffd591' : '#d9d9d9'}`,
            background: status === 'accepted' ? '#f6ffed' : status === 'rejected' ? '#fff1f0' : status === 'under_interview' ? '#e6f7ff' : status === 'pending' ? '#fff7e6' : '#fafafa',
            padding: '0 7px',
            borderRadius: '2px',
          }}
        >
          {status ? status.replace(/_/g, ' ').toUpperCase() : 'N/A'}
        </Tag>
      ),
      width: '15%',
    },
    {
      title: 'Started At',
      key: 'started_at',
      align: 'center',
      render: (_, record) => {
        const hiredJob = hiredJobs[record.job_id];
        return hiredJob?.started_at ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span>{moment(hiredJob.started_at).format('MMM D, YYYY')}</span>
            <CountdownTimer jobId={record.job_id} countdowns={countdowns} />
          </div>
        ) : '-';
      },
      width: '15%',
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, record) => (
        <ProposalActions
          proposal={record}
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
      ),
      width: '20%',
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={proposals}
      rowKey="id"
      pagination={{ ...pagination, showSizeChanger: false }}
      onChange={handleTableChange}
      scroll={{ x: 'max-content' }}
      locale={{ emptyText: <div>No proposals submitted yet.</div> }}
    />
  );
};

ProposalTable.propTypes = {
  proposals: PropTypes.arrayOf(PropTypes.object).isRequired,
  hiredJobs: PropTypes.object.isRequired,
  countdowns: PropTypes.object.isRequired,
  pagination: PropTypes.object.isRequired,
  handleTableChange: PropTypes.func.isRequired,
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
  isMobile: PropTypes.bool.isRequired,
};

export default ProposalTable;