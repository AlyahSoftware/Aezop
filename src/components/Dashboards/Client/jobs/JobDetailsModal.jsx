
import React from 'react';
import { Modal, Button, Descriptions, Tag, Space, Typography } from 'antd';
import { Link } from 'react-router-dom';
import ProposalManagement from './ProposalManagement';

const { Title, Text, Paragraph } = Typography;

const JobDetailsModal = ({
  open,
  job,
  proposals,
  proposalsLoading,
  isMobile,
  onCancel,
  skillsMap,
  categoriesMap,
  subCategoriesMap,
  tagsMap,
  freelancersMap,
  onProposalStatusChange,
}) => {
  return (
    <Modal
      title={<Title level={4} style={{ margin: 0 }}>Job Details</Title>}
      open={open}
      onCancel={onCancel}
      footer={[<Button key="close" onClick={onCancel}>Close</Button>]}
      width={isMobile ? '95vw' : 700}
    >
      {job && (
        <>
          <Descriptions bordered column={1} size="small" labelStyle={{ fontWeight: '600' }}>
            <Descriptions.Item label="Title">{job.title || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Budget">
              <Tag color="green">ETB{Number(job.budget || 0).toFixed(2)}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Fund Status">
              {job.transaction ? (
                <Tag color={job.transaction.fund_status === 'verified' ? 'green' : job.transaction.fund_status === 'rejected' ? 'red' : 'orange'}>
                  {job.transaction.fund_status === 'verified' ? 'Budget Funded' : job.transaction.fund_status === 'rejected' ? 'Fund Rejected' : 'Waiting for Verification'}
                </Tag>
              ) : (
                'Not Funded'
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Deadline">{job.deadline || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Freelancer Level">{job.freelancer_level || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Visibility">{job.visibility || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Status">
              {job.status ? (
                <Tag color={job.status === 'active' ? 'green' : job.status === 'hired' ? 'blue' : job.status === 'deactivated' ? 'red' : 'default'}>
                  {job.status}
                </Tag>
              ) : (
                'N/A'
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Urgent">
              <Tag color={job.is_urgent ? 'red' : 'default'}>
                {job.is_urgent ? 'Urgent' : 'Not Urgent'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Number of Proposals">{proposals.length}</Descriptions.Item>
            <Descriptions.Item label="Accepted Proposal">
              {job.acceptedFreelancer === 'No proposal accepted' ? (
                <Text type="secondary">{job.acceptedFreelancer}</Text>
              ) : (
                <Link to={`/profile/${job.acceptedFreelancerId}`} className="text-blue-600 hover:underline">
                  {job.acceptedFreelancer}
                </Link>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Requesting Freelancers">
              <Space size={[0, 8]} wrap>
                {(job.request_freelancers || []).map(id => (
                  <Tag key={id}>{freelancersMap[id] || id}</Tag>
                ))}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Views">{job.views || '0'}</Descriptions.Item>
            <Descriptions.Item label="Skills">
              <Space size={[0, 8]} wrap>
                {(job.skills || []).map(id => (
                  <Tag key={id}>{skillsMap[id] || id}</Tag>
                ))}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Categories">
              <Space size={[0, 8]} wrap>
                {(job.categories || []).map(id => (
                  <Tag key={id}>{categoriesMap[id] || id}</Tag>
                ))}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Subcategories">
              <Space size={[0, 8]} wrap>
                {(job.subcategories || []).map(id => (
                  <Tag key={id}>{subCategoriesMap[id] || id}</Tag>
                ))}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Tags">
              <Space size={[0, 8]} wrap>
                {(job.tags || []).map(id => (
                  <Tag key={id}>{tagsMap[id] || id}</Tag>
                ))}
              </Space>
            </Descriptions.Item>
          </Descriptions>
          <Descriptions>
            <Descriptions.Item label="Description">
              <Paragraph ellipsis={{ rows: 3, expandable: true, symbol: 'more' }}>
                {job.description || <Text type="secondary">Not provided</Text>}
              </Paragraph>
            </Descriptions.Item>
          </Descriptions>
          {isMobile && (
            <ProposalManagement
              proposals={proposals}
              loading={proposalsLoading}
              isMobile={true}
              onStatusChange={onProposalStatusChange}
            />
          )}
        </>
      )}
    </Modal>
  );
};

export default JobDetailsModal;