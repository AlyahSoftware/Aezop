import React from 'react';
import { Table, Button, Switch, Tag, Typography, Space, Popconfirm, Tooltip } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';

const { Title } = Typography;

const FreelancerVerificationFileManagement = ({
  profile,
  onVerifySkill,
  verifyLoading,
  onEdit, // New prop
  onDelete, // New prop
}) => {
  const verificationColumns = [
    // ... (other columns: Skill Name, Description, etc. remain the same)
    {
      title: 'Skill Name',
      dataIndex: 'skill_name',
      key: 'skill_name',
      render: (text) => text || 'N/A',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (text) => text || 'N/A',
    },
    {
      title: 'Document',
      dataIndex: 'document_url',
      key: 'document_url',
      render: (text) =>
        text ? (
          <Button type="link" href={text} target="_blank" rel="noopener noreferrer">
            View Document
          </Button>
        ) : (
          'No document uploaded'
        ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <Tag color="blue">{status || 'N/A'}</Tag>,
    },
    {
      title: 'Submitted At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text) => (text ? new Date(text).toLocaleString() : 'N/A'),
    },
    {
      title: 'Verify',
      key: 'verify',
      width: 100,
      align: 'center',
      render: (_, record) => {
        const skill = profile?.skills.find(s => s.id === record.skill_id);
        return (
          <Switch
            checked={skill?.verified || false}
            onChange={(checked) => onVerifySkill(
              profile?.user_id,
              record.skill_name,
              checked,
              record.id
            )}
            size="small"
            loading={verifyLoading[record.id] || false}
          />
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center',
      width: 120,
      render: (_, record) => (
        <Space>
          <Tooltip title="Edit Verification">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              onClick={() => onEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Delete Verification">
            <Popconfirm
              title="Delete this verification?"
              description="This action is permanent and cannot be undone."
              onConfirm={() => onDelete(record.id)}
              okText="Yes, Delete"
              cancelText="No"
            >
              <Button type="primary" shape="circle" icon={<DeleteOutlined />} danger />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  // ... (return statement remains the same)
  return (
    <div style={{ padding: '8px 16px', backgroundColor: '#fafafa' }}>
      <Title level={4} style={{ marginTop: 16 }}>
        Skill Verification Details
      </Title>
      {!profile.verifications?.skills || profile.verifications.skills.length === 0 ? (
        <p>No verification requests found for this profile.</p>
      ) : (
        <Table
          columns={verificationColumns}
          dataSource={profile.verifications.skills}
          rowKey="id"
          pagination={false}
          scroll={{ x: 'max-content' }}
          style={{ marginTop: 8 }}
        />
      )}
    </div>
  );
};

export default FreelancerVerificationFileManagement;