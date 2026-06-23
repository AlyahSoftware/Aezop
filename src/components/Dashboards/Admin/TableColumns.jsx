import React from 'react';
import {
  Table,
  Button,
  Popconfirm,
  Switch,
  Tag,
  Space,
  Tooltip,
  Avatar,
  Typography,
  Badge,
  Image,
} from 'antd';
import {
  EyeOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FileSearchOutlined,
  UserOutlined,
  IdcardOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';

const { Text } = Typography;

const statusTag = (on) => (
  <Tag color={on ? 'green' : 'red'}>{on ? 'Active' : 'Inactive'}</Tag>
);

const verifyTag = (on) => (
  <Tag color={on ? 'blue' : 'default'}>{on ? 'Verified' : 'Unverified'}</Tag>
);

export const getColumns = ({
  verifyLoading,
  handleVerifySkill,
  handleVerifyIdentity,
  handleVerifyPayment,
  handleDelete,
  handleDeactivate,
  handleActivate,
}) => [
  {
    title: 'Freelancer',
    dataIndex: 'name',
    key: 'name',
    ellipsis: true,
    responsive: ['xs', 'sm', 'md', 'lg', 'xl'],
    render: (_, record) => (
      <Space>
        <Badge dot={!record.isActive}>
          <Avatar size={40} src={record.profile_image_url} icon={<UserOutlined />} />
        </Badge>
        <div>
          <Tooltip title={record.name}>
            <Link to={`/profile/${record.user_id}`} style={{ fontWeight: 600 }}>
              {record.name || 'N/A'}
            </Link>
          </Tooltip>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.title || '—'}
          </Text>
        </div>
      </Space>
    ),
    sorter: (a, b) => (a.name || '').localeCompare(b.name || ''),
  },
  {
    title: 'Skills',
    key: 'skills',
    ellipsis: true,
    responsive: ['sm', 'md', 'lg', 'xl'],
    render: (_, record) => {
      const skills = record.skills || [];
      if (!skills.length) return <Text type="secondary">No skills</Text>;
      return (
        <Space wrap size={[6, 6]}>
          {skills.map((skill) => {
            const color =
              skill.verified ? 'success' : skill.verification_status === 'pending' ? 'orange' : 'default';
            return (
              <Tag key={skill.id || skill.name} color={color}>
                <Space size={6}>
                  <span style={{ fontWeight: 500 }}>{skill.name}</span>
                  <Switch
                    checked={!!skill.verified}
                    onChange={(checked) =>
                      handleVerifySkill(record.user_id, skill.name, checked, skill.id)
                    }
                    size="small"
                    loading={!!verifyLoading[skill.id]}
                  />
                  {skill.verification_status && (
                    <Tooltip title="View Verification Submissions">
                      <Button
                        type="text"
                        icon={<FileSearchOutlined />}
                        size="small"
                        onClick={() => {
                          const row = document.querySelector(`[data-row-key="${record.user_id}"]`);
                          const btn = row?.querySelector('.ant-table-row-expand-icon');
                          if (btn && !btn.classList.contains('ant-table-row-expand-icon-expanded')) {
                            btn.click();
                          }
                        }}
                      />
                    </Tooltip>
                  )}
                </Space>
              </Tag>
            );
          })}
        </Space>
      );
    },
  },
  {
    title: 'Identity',
    key: 'identity_verified',
    align: 'center',
    ellipsis: true,
    responsive: ['md', 'lg', 'xl'],
    render: (_, record) => (
      <Space>
        <Switch
          checked={!!record.verifications?.identity}
          onChange={(c) => handleVerifyIdentity(record.user_id, c)}
          size="small"
          loading={!!verifyLoading[`identity_${record.user_id}`]}
        />
        {verifyTag(!!record.verifications?.identity)}
      </Space>
    ),
  },
  {
    title: 'Payment',
    key: 'payment_verified',
    align: 'center',
    ellipsis: true,
    responsive: ['md', 'lg', 'xl'],
    render: (_, record) => (
      <Space>
        <Switch
          checked={!!record.verifications?.payment}
          onChange={(c) => handleVerifyPayment(record.user_id, c)}
          size="small"
          loading={!!verifyLoading[`payment_${record.user_id}`]}
        />
        {verifyTag(!!record.verifications?.payment)}
      </Space>
    ),
  },
  {
    title: 'National ID',
    key: 'national_id',
    align: 'center',
    ellipsis: true,
    responsive: ['md', 'lg', 'xl'],
    render: (_, record) => (
      <Space>
        {record.nationalIdImageUrl ? (
          <Image
            src={record.nationalIdImageUrl}
            alt="National ID"
            width={60}
            height={40}
            preview
            style={{ objectFit: 'cover', borderRadius: '4px' }}
            onError={() => console.error('Failed to load National ID image')}
          />
        ) : (
          <Text type="secondary">No ID uploaded</Text>
        )}
        <IdcardOutlined
          style={{ color: record.nationalIdImageUrl ? '#52c41a' : '#d9d9d9', fontSize: '16px' }}
        />
      </Space>
    ),
  },
  {
    title: 'Status',
    key: 'status',
    align: 'center',
    ellipsis: true,
    responsive: ['sm', 'md', 'lg', 'xl'],
    render: (_, record) => statusTag(!!record.isActive),
  },
  {
    title: 'Actions',
    key: 'actions',
    align: 'center',
    ellipsis: true,
    responsive: ['xs', 'sm', 'md', 'lg', 'xl'],
    render: (_, record) => (
      <Space>
        <Tooltip title="View Profile">
          <Button
            type="default"
            shape="circle"
            icon={<EyeOutlined />}
            href={`/profile/${record.user_id}`}
          />
        </Tooltip>
        <Popconfirm
          title="Delete this profile?"
          onConfirm={() => handleDelete(record.user_id)}
        >
          <Tooltip title="Delete Profile">
            <Button type="primary" shape="circle" icon={<DeleteOutlined />} danger />
          </Tooltip>
        </Popconfirm>
        {record.isActive ? (
          <Popconfirm
            title="Deactivate this profile?"
            onConfirm={() => handleDeactivate(record.user_id)}
          >
            <Tooltip title="Deactivate">
              <Button type="default" shape="circle" icon={<CloseCircleOutlined />} danger />
            </Tooltip>
          </Popconfirm>
        ) : (
          <Popconfirm
            title="Activate this profile?"
            onConfirm={() => handleActivate(record.user_id)}
          >
            <Tooltip title="Activate">
              <Button type="primary" shape="circle" icon={<CheckCircleOutlined />} />
            </Tooltip>
          </Popconfirm>
        )}
      </Space>
    ),
  },
];

export default getColumns;