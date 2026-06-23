/* eslint-disable no-unused-vars */
import React from 'react';
import { Table, Typography, Spin, Button, Tag, Space, Card, Descriptions, Empty, Tooltip } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import moment from 'moment';

const { Title, Paragraph } = Typography;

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

const ProposalManagement = ({ proposals, isMobile, proposalsLoading, onViewDetails }) => {
  // Columns for the desktop proposals table
  const proposalColumns = [
    {
      title: 'Proposal ID',
      dataIndex: 'id',
      key: 'id',
      width: '10%',
    },
    {
      title: 'Freelancer',
      dataIndex: 'freelancer_id',
      key: 'freelancer_id',
      render: (id, record) => `Name: ${record.freelancer_name || 'N/A'} (ID: ${id})`,
      width: '15%',
    },
    {
      title: 'Duration',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration) => duration.replace(/_/g, ' '),
      width: '15%',
    },
    {
      title: 'Cover Letter',
      dataIndex: 'cover_letter',
      key: 'cover_letter',
      render: (text) => <Paragraph ellipsis={{ rows: 2 }}>{text || 'N/A'}</Paragraph>,
      width: '25%',
    },
    {
      title: 'Attachments',
      dataIndex: 'attachments',
      key: 'attachments',
      render: (attachments) => (
        <Space size="small">
          {attachments?.length ? (
            attachments.map((url, idx) => (
              <Tooltip key={idx} title={`Download ${getFileName(url, idx)}`}>
                <a href={url} download={getFileName(url, idx)}>
                  <Tag>File {idx + 1}</Tag>
                </a>
              </Tooltip>
            ))
          ) : 'None'}
        </Space>
      ),
      width: '15%',
    },
    {
      title: 'Portfolio',
      dataIndex: 'portfolio',
      key: 'portfolio',
      render: (url) => url ? <a href={url} target="_blank" rel="noopener noreferrer">View</a> : 'None',
      width: '10%',
    },
    {
      title: 'Submitted',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => moment(date).format('MMM D, YYYY'),
      width: '15%',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View Details">
            <Button
              icon={<EyeOutlined />}
              onClick={() => onViewDetails(record)}
              size="small"
              aria-label="View proposal details"
            />
          </Tooltip>
        </Space>
      ),
      width: '10%',
    },
  ];

  // Component for mobile proposals view
  const renderMobileProposals = () => (
    <div style={{ marginTop: 16 }}>
      <Title level={5}>Proposals</Title>
      {proposalsLoading ? (
        <Spin tip="Loading proposals..." />
      ) : proposals.length > 0 ? (
        proposals.map(proposal => (
          <Card key={proposal.id} style={{ marginBottom: 12 }} bodyStyle={{ padding: 12 }}>
            <Descriptions column={1} size="small" labelStyle={{ fontWeight: '600' }}>
              <Descriptions.Item label="Proposal ID">{proposal.id}</Descriptions.Item>
              <Descriptions.Item label="Freelancer">{`Name: ${proposal.freelancer_name || 'N/A'} (ID: ${proposal.freelancer_id})`}</Descriptions.Item>
              <Descriptions.Item label="Duration">{proposal.duration.replace(/_/g, ' ')}</Descriptions.Item>
              <Descriptions.Item label="Cover Letter">
                <Paragraph ellipsis={{ rows: 2 }}>{proposal.cover_letter || 'N/A'}</Paragraph>
              </Descriptions.Item>
              <Descriptions.Item label="Attachments">
                {proposal.attachments?.length ? (
                  <Space size="small">
                    {proposal.attachments.map((url, idx) => (
                      <a key={idx} href={url} download={getFileName(url, idx)}>
                        <Tag>File {idx + 1}</Tag>
                      </a>
                    ))}
                  </Space>
                ) : 'None'}
              </Descriptions.Item>
              <Descriptions.Item label="Portfolio">
                {proposal.portfolio ? (
                  <a href={proposal.portfolio} target="_blank" rel="noopener noreferrer">View</a>
                ) : 'None'}
              </Descriptions.Item>
              <Descriptions.Item label="Submitted">{moment(proposal.created_at).format('MMM D, YYYY')}</Descriptions.Item>
            </Descriptions>
            <Button
              onClick={() => onViewDetails(proposal)}
              size="small"
              style={{ marginTop: 8 }}
            >
              View Details
            </Button>
          </Card>
        ))
      ) : (
        <Empty description="No proposals submitted for this job." />
      )}
    </div>
  );

  return isMobile ? renderMobileProposals() : (
    <Spin spinning={proposalsLoading} tip="Loading proposals...">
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
  );
};

export default ProposalManagement;