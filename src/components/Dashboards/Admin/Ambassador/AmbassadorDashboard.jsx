import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Tag, 
  Button, 
  Modal, 
  Typography, 
  Space, 
  Avatar, 
  Tooltip, 
  Popconfirm, 
  message,
  Divider,
  Collapse // Import Collapse for the accordion effect
} from 'antd';
import { 
  EyeOutlined, 
  DeleteOutlined, 
  MailOutlined, 
  PhoneOutlined,
  LinkOutlined, // Changed icon to generic Link
  UserOutlined,
  BankOutlined,
  CaretRightOutlined
} from '@ant-design/icons';
import { 
  getAmbassadorApplications, 
  updateAmbassadorStatus, 
  deleteAmbassadorApplication 
} from '../../../../services/api'; 
import './AmbassadorDashboard.css';

const { Title, Text } = Typography;

const AmbassadorDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [selectedApp, setSelectedApp] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const response = await getAmbassadorApplications(page);
      if (response && response.data) {
        setApplications(response.data);
        setPagination({
          current: response.current_page || 1,
          pageSize: response.per_page || pageSize,
          total: response.total || 0,
        });
      } else {
        setApplications([]);
      }
    } catch (error) {
      message.error("Failed to load applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTableChange = (pagination) => {
    fetchData(pagination.current, pagination.pageSize);
  };

  const openModal = (record) => {
    setSelectedApp(record);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedApp(null);
  };

  const handleStatusChange = async (id, newStatus) => {
    setActionLoading(true);
    try {
      await updateAmbassadorStatus(id, newStatus);
      message.success(`Status updated to ${newStatus}`);
      
      const updatedList = applications.map(app => 
        app.id === id ? { ...app, status: newStatus } : app
      );
      setApplications(updatedList);
      
      if (selectedApp?.id === id) {
        setSelectedApp(prev => ({ ...prev, status: newStatus }));
      }
    } catch (error) {
      message.error("Failed to update status.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setActionLoading(true);
    try {
      await deleteAmbassadorApplication(id);
      message.success("Application deleted");
      setApplications(apps => apps.filter(app => app.id !== id));
      if (selectedApp?.id === id) closeModal();
      if (applications.length === 1 && pagination.current > 1) {
        fetchData(pagination.current - 1);
      }
    } catch (error) {
      message.error("Failed to delete.");
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusTag = (status) => {
    const colors = { pending: 'warning', approved: 'success', rejected: 'error', contacted: 'processing' };
    return <Tag color={colors[status] || 'default'} style={{ margin: 0 }}>{status.toUpperCase()}</Tag>;
  };

  // Helper to ensure link is clickable even if user forgot "https://"
  const formatLink = (link) => {
    if (!link) return '';
    return link.startsWith('http') ? link : `https://${link}`;
  };

  const columns = [
    {
      title: 'Candidate',
      dataIndex: 'full_name',
      key: 'full_name',
      render: (text, record) => (
        <Space>
          <Avatar style={{ backgroundColor: '#1890ff' }} icon={<UserOutlined />}>
            {text?.charAt(0).toUpperCase()}
          </Avatar>
          <div>
            <div style={{ fontWeight: 600, color: '#262626' }}>{text}</div>
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>{record.department_year}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'University',
      dataIndex: 'university',
      key: 'university',
      responsive: ['lg'], 
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
    {
      title: 'Applied',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => (
        <span style={{ fontSize: '13px', color: '#595959' }}>
          {new Date(date).toLocaleDateString()}
        </span>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      align: 'center',
      width: 100,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View Details">
            <Button 
              type="text" 
              shape="circle"
              icon={<EyeOutlined style={{ color: '#1890ff' }} />} 
              onClick={(e) => { e.stopPropagation(); openModal(record); }} 
            />
          </Tooltip>
          <Popconfirm
            title="Delete?"
            onConfirm={(e) => { e.stopPropagation(); handleDelete(record.id); }}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
          >
            <Button 
              type="text" 
              shape="circle"
              danger 
              icon={<DeleteOutlined />} 
              onClick={e => e.stopPropagation()} 
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const ModalFooter = () => {
    if (!selectedApp) return null;
    return (
      <div className="modal-footer-actions">
        <Button onClick={closeModal} type="text">Close</Button>
        <div className="action-buttons-group">
          {selectedApp.status !== 'contacted' && (
            <Button 
              onClick={() => handleStatusChange(selectedApp.id, 'contacted')} 
              loading={actionLoading}
            >
              Mark Contacted
            </Button>
          )}
          {selectedApp.status === 'pending' && (
            <>
              <Popconfirm title="Reject?" onConfirm={() => handleStatusChange(selectedApp.id, 'rejected')} okButtonProps={{ danger: true }}>
                <Button danger loading={actionLoading}>Reject</Button>
              </Popconfirm>
              <Popconfirm title="Approve?" onConfirm={() => handleStatusChange(selectedApp.id, 'approved')} okButtonProps={{ type: 'primary' }}>
                <Button type="primary" loading={actionLoading}>Approve</Button>
              </Popconfirm>
            </>
          )}
        </div>
      </div>
    );
  };

  // Accordion Items for the answers
  const getCollapseItems = () => [
    {
      key: '1',
      label: 'Motivation',
      children: <p className="collapse-text">{selectedApp?.motivation || 'No answer provided.'}</p>,
    },
    {
      key: '2',
      label: 'Influence & Reach',
      children: <p className="collapse-text">{selectedApp?.influence || 'No answer provided.'}</p>,
    },
    {
      key: '3',
      label: 'Strategy',
      children: <p className="collapse-text">{selectedApp?.introduction || 'No answer provided.'}</p>,
    },
  ];

  return (
    <div className="ambassador-container">
      <div className="simple-header">
        <div>
          <Title level={3} style={{ margin: 0, color: '#262626' }}>Ambassador Program</Title>
          <Text type="secondary">Manage candidates and applications</Text>
        </div>
        <Tag color="geekblue">Total: {pagination.total}</Tag>
      </div>

      <Table
        columns={columns}
        dataSource={applications}
        rowKey="id"
        pagination={pagination}
        loading={loading}
        onChange={handleTableChange}
        scroll={{ x: 650 }} 
        onRow={(record) => ({
          onClick: () => openModal(record),
          className: 'clickable-row'
        })}
        size="middle" 
      />

      <Modal
        title={null}
        open={isModalOpen}
        onCancel={closeModal}
        footer={<ModalFooter />}
        width={480} // Reduced width
        centered
        className="compact-modal"
        styles={{ body: { padding: '20px 24px 10px' } }} // Tighter padding
      >
        {selectedApp && (
          <div className="modal-body-content">
            
            {/* Compact Header */}
            <div className="profile-header compact">
              <Avatar size={64} style={{ backgroundColor: '#1890ff', fontSize: '24px', marginBottom: '8px' }}>
                {selectedApp.full_name.charAt(0).toUpperCase()}
              </Avatar>
              <Title level={4} style={{ margin: '0 0 2px' }}>{selectedApp.full_name}</Title>
              <Text type="secondary" style={{ fontSize: '13px', marginBottom: '8px', display: 'block' }}>
                <BankOutlined /> {selectedApp.university}
              </Text>
              {getStatusTag(selectedApp.status)}
            </div>

            <Divider style={{ margin: '16px 0' }} />

            {/* Contact Info */}
            <div className="contact-section compact">
               <div className="contact-row">
                  <div className="icon-box blue small"><MailOutlined /></div>
                  <div className="info-text">
                    <span className="label">Email</span>
                    <Text copyable className="value">{selectedApp.email}</Text>
                  </div>
               </div>
               
               <div className="contact-row">
                  <div className="icon-box green small"><PhoneOutlined /></div>
                  <div className="info-text">
                    <span className="label">Phone</span>
                    <span className="value">{selectedApp.phone_number}</span>
                  </div>
               </div>

               <div className="contact-row">
                  <div className="icon-box purple small"><LinkOutlined /></div>
                  <div className="info-text" style={{ overflow: 'hidden' }}>
                    <span className="label">Social Media</span>
                    {selectedApp.social_media ? (
                      <a 
                        href={formatLink(selectedApp.social_media)} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="link-value text-truncate"
                        title={selectedApp.social_media} // Tooltip on hover
                      >
                        {selectedApp.social_media}
                      </a>
                    ) : <span className="value text-muted">Not provided</span>}
                  </div>
               </div>
            </div>

            <Divider style={{ margin: '16px 0' }} />

            {/* Accordion for Answers (Saves Height) */}
            <Collapse 
              items={getCollapseItems()} 
              bordered={false} 
              accordion
              ghost
              expandIcon={({ isActive }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
              className="custom-collapse"
            />

          </div>
        )}
      </Modal>
    </div>
  );
};

export default AmbassadorDashboard;