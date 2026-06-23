/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import {
  Table,
  Typography,
  Tag,
  Space,
  Tooltip,
  Card,
  Descriptions,
  Empty,
  Spin,
  Button,
  Modal,
  Popconfirm,
  message,
} from 'antd';
import { Link } from 'react-router-dom';
import { EyeOutlined, CheckCircleOutlined, CloseCircleOutlined, HourglassOutlined, SyncOutlined } from '@ant-design/icons';
import { updateProposalStatus } from '../../../../services/api';
import moment from 'moment';

const { Title, Paragraph, Text } = Typography;

// Utility function to generate a filename from URL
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

// Component for MOBILE proposals view (in modal)
const renderMobileProposals = (proposals, loading, showDetails, handleStatusChange, messageApi) => (
  <div style={{ marginTop: 16 }}>
    <Title level={5}>Proposals</Title>
    {loading ? (
      <Spin tip="Loading proposals..." />
    ) : proposals.length > 0 ? (
      proposals.map(proposal => (
        <Card key={proposal.id} style={{ marginBottom: 12, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} bodyStyle={{ padding: '12px 16px' }}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Descriptions column={1} size="small" labelStyle={{ fontWeight: '600' }}>
              <Descriptions.Item label="Freelancer">
                <Link to={`/profile/${proposal.freelancer_id}`} className="text-blue-600 hover:underline">
                  {proposal.freelancer_name || `ID: ${proposal.freelancer_id}`}
                </Link>
              </Descriptions.Item>
              <Descriptions.Item label="Submitted">{moment(proposal.created_at).format('MMM D, YYYY')}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={
                  proposal.acceptance_status === 'accepted' ? 'green' :
                  proposal.acceptance_status === 'rejected' ? 'red' :
                  proposal.acceptance_status === 'under_interview' ? 'blue' :
                  proposal.acceptance_status === 'pending' ? 'orange' : 'default'
                }>
                  {proposal.acceptance_status.replace(/_/g, ' ').toUpperCase()}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Actions">
                <Space wrap size="small">
                  <Popconfirm
                    title="Confirm Status Change"
                    description={`Are you sure you want to mark this proposal as Pending?`}
                    onConfirm={() => handleStatusChange(proposal.job_id, proposal.id, 'pending', messageApi)}
                    okText="Yes"
                    cancelText="No"
                    disabled={proposal.acceptance_status === 'accepted'}
                  >
                    <Button
                      type={proposal.acceptance_status === 'pending' ? 'primary' : 'default'}
                      icon={<SyncOutlined />}
                      size="small"
                      disabled={proposal.acceptance_status === 'accepted' || proposal.acceptance_status === 'pending'}
                      style={{ backgroundColor: proposal.acceptance_status === 'pending' ? '#fa8c16' : undefined, color: proposal.acceptance_status === 'pending' ? '#fff' : undefined }}
                    >
                      Pending
                    </Button>
                  </Popconfirm>
                  <Popconfirm
                    title="Confirm Status Change"
                    description={`Are you sure you want to mark this proposal as Accepted?`}
                    onConfirm={() => handleStatusChange(proposal.job_id, proposal.id, 'accepted', messageApi)}
                    okText="Yes"
                    cancelText="No"
                    disabled={proposal.acceptance_status === 'accepted'}
                  >
                    <Button
                      type={proposal.acceptance_status === 'accepted' ? 'primary' : 'default'}
                      icon={<CheckCircleOutlined />}
                      size="small"
                      disabled={proposal.acceptance_status === 'accepted'}
                      style={{ backgroundColor: proposal.acceptance_status === 'accepted' ? '#52c41a' : undefined, color: proposal.acceptance_status === 'accepted' ? '#fff' : undefined }}
                    >
                      Accept
                    </Button>
                  </Popconfirm>
                  <Popconfirm
                    title="Confirm Status Change"
                    description={`Are you sure you want to mark this proposal as Rejected?`}
                    onConfirm={() => handleStatusChange(proposal.job_id, proposal.id, 'rejected', messageApi)}
                    okText="Yes"
                    cancelText="No"
                    disabled={proposal.acceptance_status === 'accepted'}
                  >
                    <Button
                      type={proposal.acceptance_status === 'rejected' ? 'primary' : 'default'}
                      icon={<CloseCircleOutlined />}
                      size="small"
                      disabled={proposal.acceptance_status === 'accepted' || proposal.acceptance_status === 'rejected'}
                      danger
                    >
                      Reject
                    </Button>
                  </Popconfirm>
                  <Popconfirm
                    title="Confirm Status Change"
                    description={`Are you sure you want to mark this proposal as Under Interview?`}
                    onConfirm={() => handleStatusChange(proposal.job_id, proposal.id, 'under_interview', messageApi)}
                    okText="Yes"
                    cancelText="No"
                    disabled={proposal.acceptance_status === 'accepted'}
                  >
                    <Button
                      type={proposal.acceptance_status === 'under_interview' ? 'primary' : 'default'}
                      icon={<HourglassOutlined />}
                      size="small"
                      disabled={proposal.acceptance_status === 'accepted' || proposal.acceptance_status === 'under_interview'}
                      style={{ backgroundColor: proposal.acceptance_status === 'under_interview' ? '#1890ff' : undefined, color: proposal.acceptance_status === 'under_interview' ? '#fff' : undefined }}
                    >
                      Interview
                    </Button>
                  </Popconfirm>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Cover Letter"><Paragraph ellipsis={{ rows: 2 }}>{proposal.cover_letter}</Paragraph></Descriptions.Item>
            </Descriptions>
            <div style={{ textAlign: 'right' }}>
              <Button type="primary" icon={<EyeOutlined />} onClick={() => showDetails(proposal)} size="small">
                View Details
              </Button>
            </div>
          </Space>
        </Card>
      ))
    ) : (
      <Empty description="No proposals submitted for this job." />
    )}
  </div>
);

const ProposalManagement = ({ proposals, loading, isMobile, onStatusChange }) => {
  const [detailModal, setDetailModal] = useState({ open: false, proposal: null });
  const [messageApi, contextHolder] = message.useMessage();

  const showDetails = (proposal) => setDetailModal({ open: true, proposal });
  const hideDetails = () => setDetailModal({ open: false, proposal: null });

  const handleStatusChange = async (jobId, proposalId, status, messageApi) => {
    try {
      await updateProposalStatus(jobId, proposalId, status);
      messageApi.success(`Proposal status updated to ${status.replace(/_/g, ' ')} successfully`);
      // Trigger parent component to refresh proposals
      if (onStatusChange) {
        onStatusChange(jobId);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || `Failed to update proposal status to ${status.replace(/_/g, ' ')}`;
      if (error.response?.status === 403 && errorMessage === 'Cannot change status of an accepted proposal') {
        messageApi.error('This proposal has already been accepted and cannot be modified.');
      } else {
        messageApi.error(errorMessage);
      }
    }
  };

  // Columns for the DESKTOP proposals table
  const proposalColumns = [
    { title: 'Proposal ID', dataIndex: 'id', key: 'id', width: '10%' },
    {
      title: 'Freelancer',
      dataIndex: 'freelancer_name',
      key: 'freelancer_name',
      render: (name, record) => (
        <Link to={`/profile/${record.freelancer_id}`} className="text-blue-600 hover:underline">
          {name || `ID: ${record.freelancer_id}`}
        </Link>
      ),
      width: '15%',
    },
    { title: 'Duration', dataIndex: 'duration', key: 'duration', render: (duration) => duration.replace(/_/g, ' '), width: '15%' },
    {
      title: 'Status',
      dataIndex: 'acceptance_status',
      key: 'acceptance_status',
      render: (status) => (
        <Tag color={
          status === 'accepted' ? 'green' :
          status === 'rejected' ? 'red' :
          status === 'under_interview' ? 'blue' :
          status === 'pending' ? 'orange' : 'default'
        }>
          {status.replace(/_/g, ' ').toUpperCase()}
        </Tag>
      ),
      width: '10%',
    },
    {
      title: 'Pending',
      key: 'pending_action',
      align: 'center',
      width: '10%',
      render: (_, record) => (
        <Popconfirm
          title="Confirm Status Change"
          description={`Are you sure you want to mark this proposal as Pending?`}
          onConfirm={() => handleStatusChange(record.job_id, record.id, 'pending', messageApi)}
          okText="Yes"
          cancelText="No"
          disabled={record.acceptance_status === 'accepted'}
        >
          <Tooltip title="Mark as Pending">
            <Button
              type={record.acceptance_status === 'pending' ? 'primary' : 'default'}
              icon={<SyncOutlined />}
              size="small"
              disabled={record.acceptance_status === 'accepted' || record.acceptance_status === 'pending'}
              style={{ backgroundColor: record.acceptance_status === 'pending' ? '#fa8c16' : undefined, color: record.acceptance_status === 'pending' ? '#fff' : undefined }}
            />
          </Tooltip>
        </Popconfirm>
      ),
    },
    {
      title: 'Accept',
      key: 'accept_action',
      align: 'center',
      width: '10%',
      render: (_, record) => (
        <Popconfirm
          title="Confirm Status Change"
          description={`Are you sure you want to mark this proposal as Accepted?`}
          onConfirm={() => handleStatusChange(record.job_id, record.id, 'accepted', messageApi)}
          okText="Yes"
          cancelText="No"
          disabled={record.acceptance_status === 'accepted'}
        >
          <Tooltip title="Accept Proposal">
            <Button
              type={record.acceptance_status === 'accepted' ? 'primary' : 'default'}
              icon={<CheckCircleOutlined />}
              size="small"
              disabled={record.acceptance_status === 'accepted'}
              style={{ backgroundColor: record.acceptance_status === 'accepted' ? '#52c41a' : undefined, color: record.acceptance_status === 'accepted' ? '#fff' : undefined }}
            />
          </Tooltip>
        </Popconfirm>
      ),
    },
    {
      title: 'Reject',
      key: 'reject_action',
      align: 'center',
      width: '10%',
      render: (_, record) => (
        <Popconfirm
          title="Confirm Status Change"
          description={`Are you sure you want to mark this proposal as Rejected?`}
          onConfirm={() => handleStatusChange(record.job_id, record.id, 'rejected', messageApi)}
          okText="Yes"
          cancelText="No"
          disabled={record.acceptance_status === 'accepted'}
        >
          <Tooltip title="Reject Proposal">
            <Button
              type={record.acceptance_status === 'rejected' ? 'primary' : 'default'}
              icon={<CloseCircleOutlined />}
              size="small"
              disabled={record.acceptance_status === 'accepted' || record.acceptance_status === 'rejected'}
              danger
            />
          </Tooltip>
        </Popconfirm>
      ),
    },
    {
      title: 'Interview',
      key: 'interview_action',
      align: 'center',
      width: '10%',
      render: (_, record) => (
        <Popconfirm
          title="Confirm Status Change"
          description={`Are you sure you want to mark this proposal as Under Interview?`}
          onConfirm={() => handleStatusChange(record.job_id, record.id, 'under_interview', messageApi)}
          okText="Yes"
          cancelText="No"
          disabled={record.acceptance_status === 'accepted'}
        >
          <Tooltip title="Mark as Under Interview">
            <Button
              type={record.acceptance_status === 'under_interview' ? 'primary' : 'default'}
              icon={<HourglassOutlined />}
              size="small"
              disabled={record.acceptance_status === 'accepted' || record.acceptance_status === 'under_interview'}
              style={{ backgroundColor: record.acceptance_status === 'under_interview' ? '#1890ff' : undefined, color: record.acceptance_status === 'under_interview' ? '#fff' : undefined }}
            />
          </Tooltip>
        </Popconfirm>
      ),
    },
    {
      title: 'Details',
      key: 'details_action',
      align: 'center',
      width: '10%',
      render: (_, record) => (
        <Tooltip title="View Full Details">
          <Button icon={<EyeOutlined />} onClick={() => showDetails(record)} size="small" aria-label="View proposal details" />
        </Tooltip>
      ),
    },
  ];

  if (isMobile) {
    return (
      <>
        {contextHolder}
        {renderMobileProposals(proposals, loading, showDetails, handleStatusChange, messageApi)}
        <ProposalDetailModal visible={detailModal.open} onCancel={hideDetails} proposal={detailModal.proposal} handleStatusChange={handleStatusChange} messageApi={messageApi} />
      </>
    );
  }

  // Desktop View
  return (
    <>
      {contextHolder}
      <Spin spinning={loading} tip="Loading proposals...">
        {proposals.length > 0 ? (
          <Table
            columns={proposalColumns}
            dataSource={proposals}
            rowKey="id"
            pagination={false}
            size="small"
            style={{ margin: '0 16px' }}
          />
        ) : (
          <Empty description="No proposals submitted for this job." style={{ margin: '16px' }} />
        )}
      </Spin>
      <ProposalDetailModal visible={detailModal.open} onCancel={hideDetails} proposal={detailModal.proposal} handleStatusChange={handleStatusChange} messageApi={messageApi} />
    </>
  );
};

// A dedicated modal component for displaying proposal details
const ProposalDetailModal = ({ visible, onCancel, proposal, handleStatusChange, messageApi }) => {
  if (!proposal) return null;

  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      title={<Title level={4} style={{ margin: 0 }}>Proposal Details</Title>}
      footer={[<Button key="close" onClick={onCancel}>Close</Button>]}
      width={600}
    >
      <Descriptions bordered column={1} size="small" style={{ marginTop: 24 }} labelStyle={{ fontWeight: '600' }}>
        <Descriptions.Item label="Proposal ID">{proposal.id}</Descriptions.Item>
        <Descriptions.Item label="Freelancer">
          <Link to={`/profile/${proposal.freelancer_id}`} className="text-blue-600 hover:underline">
            {proposal.freelancer_name || `ID: ${proposal.freelancer_id}`}
          </Link>
        </Descriptions.Item>
        <Descriptions.Item label="Submitted On">{moment(proposal.created_at).format('MMMM Do YYYY, h:mm a')}</Descriptions.Item>
        <Descriptions.Item label="Proposed Duration">{proposal.duration.replace(/_/g, ' ')}</Descriptions.Item>
        <Descriptions.Item label="Status">
          <Tag color={
            proposal.acceptance_status === 'accepted' ? 'green' :
            proposal.acceptance_status === 'rejected' ? 'red' :
            proposal.acceptance_status === 'under_interview' ? 'blue' :
            proposal.acceptance_status === 'pending' ? 'orange' : 'default'
          }>
            {proposal.acceptance_status.replace(/_/g, ' ').toUpperCase()}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Actions">
          <Space wrap size="small">
            <Popconfirm
              title="Confirm Status Change"
              description={`Are you sure you want to mark this proposal as Pending?`}
              onConfirm={() => handleStatusChange(proposal.job_id, proposal.id, 'pending', messageApi)}
              okText="Yes"
              cancelText="No"
              disabled={proposal.acceptance_status === 'accepted'}
            >
              <Button
                type={proposal.acceptance_status === 'pending' ? 'primary' : 'default'}
                icon={<SyncOutlined />}
                size="small"
                disabled={proposal.acceptance_status === 'accepted' || proposal.acceptance_status === 'pending'}
                style={{ backgroundColor: proposal.acceptance_status === 'pending' ? '#fa8c16' : undefined, color: proposal.acceptance_status === 'pending' ? '#fff' : undefined }}
              >
                Pending
              </Button>
            </Popconfirm>
            <Popconfirm
              title="Confirm Status Change"
              description={`Are you sure you want to mark this proposal as Accepted?`}
              onConfirm={() => handleStatusChange(proposal.job_id, proposal.id, 'accepted', messageApi)}
              okText="Yes"
              cancelText="No"
              disabled={proposal.acceptance_status === 'accepted'}
            >
              <Button
                type={proposal.acceptance_status === 'accepted' ? 'primary' : 'default'}
                icon={<CheckCircleOutlined />}
                size="small"
                disabled={proposal.acceptance_status === 'accepted'}
                style={{ backgroundColor: proposal.acceptance_status === 'accepted' ? '#52c41a' : undefined, color: proposal.acceptance_status === 'accepted' ? '#fff' : undefined }}
              >
                Accept
              </Button>
            </Popconfirm>
            <Popconfirm
              title="Confirm Status Change"
              description={`Are you sure you want to mark this proposal as Rejected?`}
              onConfirm={() => handleStatusChange(proposal.job_id, proposal.id, 'rejected', messageApi)}
              okText="Yes"
              cancelText="No"
              disabled={proposal.acceptance_status === 'accepted'}
            >
              <Button
                type={proposal.acceptance_status === 'rejected' ? 'primary' : 'default'}
                icon={<CloseCircleOutlined />}
                size="small"
                disabled={proposal.acceptance_status === 'accepted' || proposal.acceptance_status === 'rejected'}
                danger
              >
                Reject
              </Button>
            </Popconfirm>
            <Popconfirm
              title="Confirm Status Change"
              description={`Are you sure you want to mark this proposal as Under Interview?`}
              onConfirm={() => handleStatusChange(proposal.job_id, proposal.id, 'under_interview', messageApi)}
              okText="Yes"
              cancelText="No"
              disabled={proposal.acceptance_status === 'accepted'}
            >
              <Button
                type={proposal.acceptance_status === 'under_interview' ? 'primary' : 'default'}
                icon={<HourglassOutlined />}
                size="small"
                disabled={proposal.acceptance_status === 'accepted' || proposal.acceptance_status === 'under_interview'}
                style={{ backgroundColor: proposal.acceptance_status === 'under_interview' ? '#1890ff' : undefined, color: proposal.acceptance_status === 'under_interview' ? '#fff' : undefined }}
              >
                Interview
              </Button>
            </Popconfirm>
          </Space>
        </Descriptions.Item>
        <Descriptions.Item label="Portfolio">
          {proposal.portfolio ? <a href={proposal.portfolio} target="_blank" rel="noopener noreferrer">View Portfolio</a> : <Text type="secondary">Not provided</Text>}
        </Descriptions.Item>
        <Descriptions.Item label="Attachments">
          {proposal.attachments?.length > 0 ? (
            <Space direction="vertical" size="small">
              {proposal.attachments.map((url, idx) => (
                <a key={idx} href={url} download={getFileName(url, idx)}>
                  {getFileName(url, idx)}
                </a>
              ))}
            </Space>
          ) : (
            <Text type="secondary">No attachments</Text>
          )}
        </Descriptions.Item>
        <Descriptions.Item label="Cover Letter">
          <Paragraph style={{ whiteSpace: 'pre-wrap', margin: 0 }}>
            {proposal.cover_letter || <Text type="secondary">Not provided</Text>}
          </Paragraph>
        </Descriptions.Item>
      </Descriptions>
    </Modal>
  );
};

export default ProposalManagement;