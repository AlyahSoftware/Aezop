/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Card, Input, Tag, message, Popconfirm, Space, Select } from 'antd';
import { SearchOutlined, PauseCircleOutlined, PlayCircleOutlined, DeleteOutlined, EyeOutlined, MessageOutlined } from '@ant-design/icons';
import { fetchAllJobsForAdmin, adminUpdateJob, adminDeleteJob, fetchJobProposals, createChat, getChats } from '../../../../services/api';
import ProposalManagement from './ProposalManagement';
import AdminJobOverview from './AdminJobOverview';
import AdminJobManagementDetailsModal from './AdminJobManagementDetailsModal';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Grid } from 'antd';
const { Option } = Select;

const BASE_URL = 'https://aezope.com';

const AdminJobManagement = () => {
  const { useBreakpoint } = Grid;
   const screens = useBreakpoint();
  const isMobile = !screens.md;
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  
  // State for jobs and related data
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 6,
    total: 0,
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [fundStatusFilter, setFundStatusFilter] = useState('all');
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [proposals, setProposals] = useState({});
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [chats, setChats] = useState({});
  const [chatModalVisible, setChatModalVisible] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState(null);
  const [selectedJobForChat, setSelectedJobForChat] = useState(null);
  
  // State for overview statistics
  const [overview, setOverview] = useState({
    totalJobs: 0,
    activeJobs: 0,
    deactivatedJobs: 0,
    totalBudget: 0,
    verifiedFunds: 0,
    pendingFunds: 0,
    rejectedFunds: 0,
  });

  // Fetch transactions for a job
  const fetchTransactionStatus = async (jobId) => {
    try {
      const response = await axios.get(`/api/transactions?job_id=${jobId}`, {
        headers: { 'Accept': 'application/json' }
      });
      const transactions = response.data.data || [];
      const latestTransaction = transactions[0]; // Assuming latest transaction is most relevant
      return latestTransaction ? latestTransaction.fund_status : 'N/A';
    } catch (error) {
      console.error(`Error fetching transaction status for job ${jobId}:`, error);
      return 'N/A';
    }
  };

  // Fetch chats
  const loadChats = async () => {
    try {
      const response = await getChats();
      const chatMap = {};
      response.chats.forEach(chat => {
        if (chat.client_id && chat.freelancer_id && chat.admin_id) {
          chatMap[`${chat.job_id}-group`] = chat; // Group chat
        } else if (chat.client_id && !chat.freelancer_id) {
          chatMap[`${chat.job_id}-client`] = chat; // Admin-client chat
        } else if (chat.freelancer_id && !chat.client_id) {
          chatMap[`${chat.job_id}-freelancer`] = chat; // Admin-freelancer chat
        }
      });
      setChats(chatMap);
    } catch (error) {
      console.error('Error loading chats:', error);
      messageApi.error('Failed to load chats.');
    }
  };

  // Calculate overview statistics
  const calculateOverview = (jobsData) => {
    const totalJobs = jobsData.length;
    const activeJobs = jobsData.filter(job => job.status === 'active').length;
    const deactivatedJobs = jobsData.filter(job => job.status === 'deactivated').length;
    const totalBudget = jobsData.reduce((sum, job) => sum + (parseFloat(job.budget) || 0), 0);
    const verifiedFunds = jobsData.filter(job => job.fundStatus === 'verified').length;
    const pendingFunds = jobsData.filter(job => job.fundStatus === 'pending').length;
    const rejectedFunds = jobsData.filter(job => job.fundStatus === 'rejected').length;

    setOverview({
      totalJobs,
      activeJobs,
      deactivatedJobs,
      totalBudget,
      verifiedFunds,
      pendingFunds,
      rejectedFunds,
    });
  };

  // Fetch jobs with pagination, search, and filters
  const fetchJobs = async (page = 1, perPage = 6, search = '', status = 'all', fundStatus = 'all') => {
    setLoading(true);
    try {
      const jobsResponse = await fetchAllJobsForAdmin(page, perPage, search);
      const jobsWithDetails = await Promise.all(
        (jobsResponse.data || []).map(async (job) => {
          try {
            const proposalsResponse = await fetchJobProposals(job.id).catch(() => ({ data: [] }));
            const proposals = proposalsResponse.data || [];
            const acceptedProposal = proposals.find(p => p.acceptance_status === 'accepted');
            const fundStatus = await fetchTransactionStatus(job.id);
            return {
              ...job,
              proposals,
              proposalsLoading: false,
              acceptedFreelancer: acceptedProposal 
                ? (acceptedProposal.freelancer_name || `ID: ${acceptedProposal.freelancer_id}`)
                : 'No proposal accepted',
              acceptedFreelancerId: acceptedProposal ? acceptedProposal.freelancer_id : null,
              fundStatus: fundStatus || 'N/A',
            };
          } catch (error) {
            console.error(`Error fetching details for job ${job.id}:`, error);
            return {
              ...job,
              proposals: [],
              proposalsLoading: false,
              acceptedFreelancer: 'No proposal accepted',
              acceptedFreelancerId: null,
              fundStatus: 'N/A',
            };
          }
        })
      );

      // Apply filters
      const filteredJobs = jobsWithDetails.filter(job => {
        const statusMatch = status === 'all' || job.status === status;
        const fundStatusMatch = fundStatus === 'all' || job.fundStatus === fundStatus;
        return statusMatch && fundStatusMatch;
      });

      setJobs(filteredJobs);
      calculateOverview(filteredJobs);
      setPagination({
        current: jobsResponse.current_page,
        pageSize: jobsResponse.per_page,
        total: jobsResponse.total,
      });
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
      messageApi.error(error.response?.data?.message || 'Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch proposals for a specific job
  const fetchProposals = async (jobId) => {
    if (proposals[jobId]?.data) return;
    try {
      setProposals(prev => ({ ...prev, [jobId]: { data: [], loading: true } }));
      const response = await fetchJobProposals(jobId);
      setProposals(prev => ({ ...prev, [jobId]: { data: response.data || [], loading: false } }));
      setSelectedJob(prev => prev && prev.id === jobId ? { ...prev, proposals: response.data || [], proposalsLoading: false } : prev);
    } catch (error) {
      console.error('Failed to fetch proposals:', error);
      messageApi.error(error.response?.data?.message || 'Failed to load proposals.');
      setProposals(prev => ({ ...prev, [jobId]: { data: [], loading: false } }));
    }
  };

  // Handle chat initiation
  const handleChatInitiate = (job) => {
    setSelectedJobForChat(job);
    setChatModalVisible(true);
  };

  // Navigate to existing chat
  const handleChatNavigate = (jobId, recipient) => {
    const chatKey = recipient ? `${jobId}-${recipient}` : `${jobId}-group`;
    const chat = chats[chatKey];
    if (chat) {
      navigate(`/aezop-admin/messages?chat_id=${chat.id}`);
    } else {
      messageApi.error(`No ${recipient || 'group'} chat exists for this job.`);
    }
  };

  // Create new chat
  const handleCreateChat = async () => {
    if (!selectedRecipient || !selectedJobForChat) {
      messageApi.error('Please select a recipient.');
      return;
    }
    const recipientId = selectedRecipient === 'client' ? selectedJobForChat.client_id || selectedJobForChat.client?.id : selectedJobForChat.acceptedFreelancerId;
    if (!recipientId && selectedRecipient === 'freelancer') {
      messageApi.error('No freelancer assigned to this job.');
      return;
    }
    try {
      const chatData = {
        job_id: selectedJobForChat.id,
        client_id: selectedRecipient === 'client' ? recipientId : null,
        freelancer_id: selectedRecipient === 'freelancer' ? recipientId : null,
        admin_id: parseInt(localStorage.getItem('user_id')),
      };
      const response = await createChat(chatData);
      await loadChats();
      const newChat = response.chat;
      if (newChat) {
        navigate(`/aezop-admin/messages?chat_id=${newChat.id}`);
        messageApi.success(`${selectedRecipient === 'client' ? 'Client' : 'Freelancer'} chat created successfully.`);
      }
      setChatModalVisible(false);
      setSelectedRecipient(null);
      setSelectedJobForChat(null);
    } catch (error) {
      console.error('Error creating chat:', error);
      messageApi.error(error.response?.data?.message || 'Failed to create chat.');
    }
  };

  // Initial fetch and refetch on search/pagination/filter change
  useEffect(() => {
    Promise.all([
      fetchJobs(pagination.current, pagination.pageSize, searchTerm, statusFilter, fundStatusFilter),
      loadChats()
    ]).catch(() => {
      messageApi.error('Failed to load initial data.');
    });
  }, [pagination.current, pagination.pageSize, searchTerm, statusFilter, fundStatusFilter]);

  // Handle pagination and page size changes
  const handleTableChange = (pagination) => {
    fetchJobs(pagination.current, pagination.pageSize, searchTerm, statusFilter, fundStatusFilter);
  };

  // Handle search input change
  const handleSearch = (value) => {
    setSearchTerm(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  // Handle status filter change
  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  // Handle fund status filter change
  const handleFundStatusFilter = (value) => {
    setFundStatusFilter(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  // Toggle job status (active/deactivated)
  const handleToggleStatus = async (job) => {
    try {
      const newStatus = job.status === 'active' ? 'deactivated' : 'active';
      await adminUpdateJob(job.id, { status: newStatus });
      messageApi.success(`Job ${newStatus === 'active' ? 'resumed' : 'paused'} successfully!`);
      fetchJobs(pagination.current, pagination.pageSize, searchTerm, statusFilter, fundStatusFilter);
    } catch (error) {
      console.error('Failed to update job status:', error);
      messageApi.error(error.response?.data?.message || 'Failed to update job status.');
    }
  };

  // Delete job
  const handleDelete = async (jobId) => {
    try {
      await adminDeleteJob(jobId);
      messageApi.success('Job deleted successfully!');
      fetchJobs(pagination.current, pagination.pageSize, searchTerm, statusFilter, fundStatusFilter);
    } catch (error) {
      console.error('Failed to delete job:', error);
      messageApi.error(error.response?.data?.message || 'Failed to delete job.');
    }
  };

  // Show job details modal
  const showDetailsModal = (job) => {
    setSelectedJob({
      ...job,
      proposals: proposals[job.id]?.data || [],
      proposalsLoading: proposals[job.id]?.loading || false,
    });
    setDetailsModalVisible(true);
    fetchProposals(job.id);
  };

  // Table columns
  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      width: 200,
    },
    {
      title: 'Client',
      dataIndex: ['client', 'name'],
      key: 'client_name',
      render: (name) => name || 'N/A',
    },
    {
      title: 'Budget (ETB)',
      dataIndex: 'budget',
      key: 'budget',
      render: (budget) => (budget ? `ETB${parseFloat(budget).toFixed(2)}` : 'N/A'),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : status === 'deactivated' ? 'red' : 'blue'}>
          {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'N/A'}
        </Tag>
      ),
    },
    {
      title: 'Fund Status',
      dataIndex: 'fundStatus',
      key: 'fundStatus',
      render: (status) => (
        <Tag color={status === 'verified' ? 'green' : status === 'rejected' ? 'red' : 'orange'}>
          {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'N/A'}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => showDetailsModal(record)}
            title="View Details"
          />
          <Popconfirm
            title={`Are you sure you want to ${record.status === 'active' ? 'pause' : 'resume'} this job?`}
            onConfirm={() => handleToggleStatus(record)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="link"
              icon={record.status === 'active' ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
              title={record.status === 'active' ? 'Pause' : 'Resume'}
            />
          </Popconfirm>
          <Popconfirm
            title="Are you sure you want to delete this job?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
          >
            <Button
              type="link"
              icon={<DeleteOutlined />}
              danger
              title="Delete"
            />
          </Popconfirm>
          <Button
            type="link"
            icon={<MessageOutlined />}
            onClick={() => handleChatInitiate(record)}
            title="Start Chat"
          />
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Job Management"
      style={{ margin: 4 }}
    >
      {contextHolder}
      {/* Overview Statistics */}
      <AdminJobOverview overview={overview} isMobile={!screens.md} />

      {/* Filters and Search */}
      <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Input
          placeholder="Search jobs by title, description, or skills"
          prefix={<SearchOutlined />}
          style={{ width: !screens.md ? '100%' : 300 }}
          onChange={(e) => handleSearch(e.target.value)}
          value={searchTerm}
          allowClear
        />
        <Space>
          <Select
            style={{ width: !screens.md ? '100%' : 200 }}
            value={statusFilter}
            onChange={handleStatusFilter}
            placeholder="Filter by Job Status"
          >
            <Option value="all">All Statuses</Option>
            <Option value="active">Active</Option>
            <Option value="deactivated">Deactivated</Option>
          </Select>
          <Select
            style={{ width: !screens.md ? '100%' : 200 }}
            value={fundStatusFilter}
            onChange={handleFundStatusFilter}
            placeholder="Filter by Fund Status"
          >
            <Option value="all">All Fund Statuses</Option>
            <Option value="verified">Verified</Option>
            <Option value="pending">Pending</Option>
            <Option value="rejected">Rejected</Option>
            <Option value="N/A">No Transaction</Option>
          </Select>
        </Space>
      </Space>

      {/* Jobs Table */}
      <Table
        columns={columns}
        dataSource={jobs}
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          pageSizeOptions: ['6', '12', '24', '48'],
        }}
        onChange={handleTableChange}
        scroll={{ x: 'max-content' }}
        expandable={{
          expandedRowRender: (record) => (
            <ProposalManagement
              proposals={proposals[record.id]?.data || []}
              isMobile={false}
              proposalsLoading={proposals[record.id]?.loading || false}
              onViewDetails={(proposal) => setSelectedProposal(proposal)}
            />
          ),
          onExpand: (expanded, record) => {
            if (expanded) fetchProposals(record.id);
          },
        }}
      />

      {/* Job Details and Proposal Modals */}
      <AdminJobManagementDetailsModal
        detailsModalVisible={detailsModalVisible}
        setDetailsModalVisible={setDetailsModalVisible}
        selectedJob={selectedJob}
        setSelectedJob={setSelectedJob}
        selectedProposal={selectedProposal}
        setSelectedProposal={setSelectedProposal}
        chats={chats}
        handleChatNavigate={handleChatNavigate}
        isMobile={!screens.md}
      />

      {/* Chat Recipient Selection Modal */}
      <Modal
        title="Select Chat Recipient"
        open={chatModalVisible}
        onOk={handleCreateChat}
        onCancel={() => {
          setChatModalVisible(false);
          setSelectedRecipient(null);
          setSelectedJobForChat(null);
        }}
        okText="Start Chat"
        cancelText="Cancel"
        width={!screens.md ? '95vw' : 400}
      >
        <Select
          style={{ width: '100%' }}
          placeholder="Select recipient"
          value={selectedRecipient}
          onChange={setSelectedRecipient}
        >
          <Option value="group">Group (Client, Freelancer, Admin)</Option>
          <Option value="client">Client ({selectedJobForChat?.client?.name || 'N/A'})</Option>
          {selectedJobForChat?.acceptedFreelancerId && (
            <Option value="freelancer">Freelancer ({selectedJobForChat?.acceptedFreelancer || 'N/A'})</Option>
          )}
        </Select>
      </Modal>
    </Card>
  );
};

export default AdminJobManagement;