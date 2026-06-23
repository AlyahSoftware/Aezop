/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-constant-condition */
import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useSettings } from '../../../../context/SettingsProvider';

import {
  Table,
  Typography,
  message,
  Spin,
  Button,
  Tag,
  Space,
  Popconfirm,
  Card,
  Grid,
  Empty,
  Tooltip,
  Row,
  Col,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SolutionOutlined,
  InboxOutlined,
  DollarOutlined,
} from '@ant-design/icons';

import PostJobs from './PostJobs';
import ProposalManagement from './ProposalManagement';
import JobDetailsModal from './JobDetailsModal';
import FundsModal from './FundsModal';
import ClientMessage from './ClientMessage';
import MyJobsOverview from './MyJobsOverview';

import {
  fetchJobs,
  createJob,
  updateJob,
  deleteJob,
  fetchJobProposals,
} from '../../../../services/api';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

/** Scoped blinking animation - only affects Fund Now buttons */
const BlinkStyle = () => (
  <style jsx>{`
    @keyframes blink-fund-button {
      0%,
      100% {
        opacity: 1;
      }
      50% {
        opacity: 0.3;
      }
    }
    .blink-fund-now {
      animation: blink-fund-button 1.4s infinite;
    }
  `}</style>
);

const MyJobs = () => {
  const screens = useBreakpoint();
  const [messageApi, contextHolder] = message.useMessage();
  const isMobile = !screens.md;

  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [loading, setLoading] = useState(false);

  const [editModal, setEditModal] = useState({ open: false, job: null });
  const [viewModal, setViewModal] = useState({
    open: false,
    job: null,
    proposals: [],
    proposalsLoading: false,
  });
  const [fundModal, setFundModal] = useState({ open: false, job: null });

  const [proposals, setProposals] = useState({});
  const [skillsMap, setSkillsMap] = useState({});
  const [categoriesMap, setCategoriesMap] = useState({});
  const [subCategoriesMap, setSubCategoriesMap] = useState({});
  const [tagsMap, setTagsMap] = useState({});
  const [freelancersMap, setFreelancersMap] = useState({});

  const [statusFilter, setStatusFilter] = useState('all');
  const [fundStatusFilter, setFundStatusFilter] = useState('all');

  const userId = parseInt(localStorage.getItem('user_id'));
  const { post } = useSettings();

  // === Supporting Data ===
  const fetchSupportingData = useCallback(async () => {
    try {
      const [
        skillsRes,
        categoriesRes,
        subCategoriesRes,
        tagsRes,
        freelancersRes,
      ] = await Promise.all([
        axios.get('/admin/skills', { headers: { Accept: 'application/json' } }).catch(() => ({ data: { data: [] } })),
        axios.get('/categories/root', { headers: { Accept: 'application/json' } }).catch(() => ({ data: { data: [] } })),
        axios.get('/categories/sub', { headers: { Accept: 'application/json' } }).catch(() => ({ data: { data: [] } })),
        axios.get('/tags', { headers: { Accept: 'application/json' } }).catch(() => ({ data: { data: [] } })),
        axios.get('/users/freelancers', { headers: { Accept: 'application/json' } }).catch(() => ({ data: { data: [] } })),
      ]);

      setSkillsMap(Object.fromEntries((skillsRes.data.data || []).map(s => [s.id, s.name || `ID: ${s.id}`])));
      setCategoriesMap(Object.fromEntries((categoriesRes.data.data || []).map(c => [c.id, c.name || `ID: ${c.id}`])));
      setSubCategoriesMap(Object.fromEntries((subCategoriesRes.data.data || []).map(sc => [sc.id, sc.name || `ID: ${sc.id}`])));
      setTagsMap(Object.fromEntries((tagsRes.data.data || []).map(t => [t.id, t.name || `ID: ${t.id}`])));
      setFreelancersMap(Object.fromEntries((freelancersRes.data.data || []).map(f => [f.id, f.name || `ID: ${f.id}`])));
    } catch (error) {
      console.error('Error loading support data:', error);
      messageApi.warning('Could not load some reference data. Some names may appear as IDs.');
    }
  }, [messageApi]);

  // === Load Jobs ===
  const loadJobs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const response = await fetchJobs(page);
      const { data = [], current_page = 1, per_page = 10, total = 0 } = response || {};

      const jobsWithDetails = await Promise.all(
        (data || []).map(async (job) => {
          try {
            const [transactionResponse, proposalsResponse] = await Promise.all([
              axios.get(`/api/transactions?job_id=${job.id}`, { headers: { Accept: 'application/json' } }).catch(() => ({ data: { data: [] } })),
              fetchJobProposals(job.id),
            ]);

            const proposals = proposalsResponse.data || [];
            const acceptedProposal = proposals.find(p => p.acceptance_status === 'accepted');

            return {
              ...job,
              skills: job.skills || [],
              categories: job.categories || [],
              subcategories: job.subcategories || [],
              tags: job.tags || [],
              request_freelancers: job.request_freelancers || [],
              transaction: transactionResponse.data.data?.[0] || null,
              proposalCount: proposals.length,
              acceptedFreelancer: acceptedProposal
                ? acceptedProposal.freelancer_name || `ID: ${acceptedProposal.freelancer_id}`
                : 'No proposal accepted',
              acceptedFreelancerId: acceptedProposal ? acceptedProposal.freelancer_id : null,
            };
          } catch (error) {
            console.error(`Error fetching details for job ${job.id}:`, error);
            return {
              ...job,
              skills: [], categories: [], subcategories: [], tags: [], request_freelancers: [],
              transaction: null,
              proposalCount: 0,
              acceptedFreelancer: 'Error loading details',
              acceptedFreelancerId: null,
            };
          }
        })
      );

      const filteredJobs = jobsWithDetails.filter(job => {
        const statusMatch = statusFilter === 'all' || job.status === statusFilter;
        const fundStatusMatch =
          fundStatusFilter === 'all' ||
          (fundStatusFilter === 'N/A' && !job.transaction) ||
          (job.transaction && job.transaction.fund_status === fundStatusFilter);
        return statusMatch && fundStatusMatch;
      });

      setJobs(filteredJobs);
      setPagination({ current: current_page, pageSize: per_page, total });
    } catch (error) {
      console.error('Error loading jobs:', error);
      messageApi.error(error.response?.data?.message || 'Failed to load jobs');
      setJobs([]);
      setPagination({ current: 1, pageSize: 10, total: 0 });
    } finally {
      setLoading(false);
    }
  }, [messageApi, statusFilter, fundStatusFilter]);

  // === Fetch Proposals (with cache) ===
  const fetchProposals = useCallback(async (jobId, forceRefresh = false) => {
    if (proposals[jobId]?.data && !forceRefresh) return;

    setViewModal(prev => ({ ...prev, proposalsLoading: true }));
    try {
      const response = await fetchJobProposals(jobId);
      const fetchedProposals = response.data || [];
      const acceptedProposal = fetchedProposals.find(p => p.acceptance_status === 'accepted');

      setProposals(prev => ({
        ...prev,
        [jobId]: { data: fetchedProposals, loading: false },
      }));
      setViewModal(prev => ({ ...prev, proposals: fetchedProposals, proposalsLoading: false }));

      setJobs(prevJobs =>
        prevJobs.map(job =>
          job.id === jobId
            ? {
                ...job,
                proposalCount: fetchedProposals.length,
                acceptedFreelancer: acceptedProposal
                  ? acceptedProposal.freelancer_name || `ID: ${acceptedProposal.freelancer_id}`
                  : 'No proposal accepted',
                acceptedFreelancerId: acceptedProposal ? acceptedProposal.freelancer_id : null,
              }
            : job
        )
      );
    } catch (error) {
      console.error('Error fetching proposals:', error);
      messageApi.error(error.response?.data?.message || 'Failed to load proposals');
    } finally {
      setViewModal(prev => ({ ...prev, proposalsLoading: false }));
    }
  }, [proposals, messageApi]);

  // === Effects ===
  useEffect(() => {
    setLoading(true);
    Promise.all([fetchSupportingData(), loadJobs(1)]).finally(() => setLoading(false));
  }, [fetchSupportingData, loadJobs]);

  // === Handlers ===
  const handleTableChange = useCallback(({ current }) => loadJobs(current), [loadJobs]);
  const handleProposalStatusChange = useCallback((jobId) => {
    fetchProposals(jobId, true);
    loadJobs(pagination.current);
  }, [fetchProposals, loadJobs, pagination.current]);

  const handleCreate = useCallback(() => {
    if (!post) return messageApi.warning('Job posting is currently disabled.');
    setEditModal({ open: true, job: null });
  }, [post, messageApi]);

  const handleEdit = useCallback((job) => setEditModal({ open: true, job }), []);
  const handleFundJob = useCallback((job) => setFundModal({ open: true, job }), []);
  const handleViewDetails = useCallback((job) => {
    setViewModal({
      open: true,
      job,
      proposals: proposals[job.id]?.data || [],
      proposalsLoading: !proposals[job.id]?.data,
    });
    fetchProposals(job.id);
  }, [proposals, fetchProposals]);

  const handleCancel = useCallback(() => setEditModal({ open: false, job: null }), []);
  const handleViewModalCancel = useCallback(() => setViewModal({ open: false, job: null, proposals: [], proposalsLoading: false }), []);

  const handleSubmit = useCallback(async (values) => {
    const isUpdate = !!editModal.job;
    const action = isUpdate ? updateJob(editModal.job.id, values) : createJob(values);
    const key = 'submitting';
    messageApi.loading({ content: 'Saving job...', key });
    try {
      await action;
      handleCancel();
      messageApi.success({ content: `Job successfully ${isUpdate ? 'updated' : 'created'}`, key });
      await loadJobs(isUpdate ? pagination.current : 1);
    } catch (error) {
      console.error('Error saving job:', error);
      messageApi.error({ content: error.response?.data?.message || 'Failed to save job', key });
    }
  }, [editModal.job, messageApi, handleCancel, loadJobs, pagination.current]);

  const handleDelete = useCallback(async (id) => {
    try {
      await deleteJob(id);
      messageApi.success('Job successfully deleted');
      const newPage = jobs.length === 1 && pagination.current > 1 ? pagination.current - 1 : pagination.current;
      await loadJobs(newPage);
    } catch (error) {
      console.error('Error deleting job:', error);
      messageApi.error(error.response?.data?.message || 'Failed to delete job');
    }
  }, [jobs.length, messageApi, loadJobs, pagination.current]);

  // === Columns (Desktop) ===
  const columns = useMemo(() => [
    {
      title: 'Job Title',
      dataIndex: 'title',
      key: 'title',
      width: '25%',
      render: (text) => <Text ellipsis>{text || 'N/A'}</Text>,
    },
    {
      title: 'Number of Proposals',
      dataIndex: 'proposalCount',
      key: 'proposalCount',
      align: 'center',
      width: '15%',
      render: (count) => <Text>{count ?? 0}</Text>,
    },
   {
      title: 'Accepted Proposal',
      dataIndex: 'acceptedFreelancer',
      key: 'acceptedFreelancer',
      align: 'center',
      width: '20%',
      render: (freelancer, record) => (
        freelancer === 'No proposal accepted'
          ? <Text type="secondary">{freelancer}</Text>
          : <Link to={`/profile/${record.acceptedFreelancerId}`} className="text-blue-600 hover:underline">{freelancer}</Link>
      ),
    },
    {
      title: 'Fund Budget',
      key: 'fund',
      align: 'center',
      width: '15%',
      render: (_, record) => {
        if (record.transaction) {
          const status = record.transaction.fund_status;
          return (
            <Tag color={status === 'verified' ? 'green' : status === 'rejected' ? 'red' : 'orange'}>
              {status === 'verified' ? 'Budget Funded' : status === 'rejected' ? 'Fund Rejected' : 'Waiting for Verification'}
            </Tag>
          );
        }

        return (
          <Tooltip title="Fund this job to allow freelancers to start work">
            <Button
              type="primary"
              danger
              size="small"
              icon={<DollarOutlined />}
              onClick={() => handleFundJob(record)}
              disabled={record.status === 'hired'}
              className="blink-fund-now" // This triggers the blink
              style={{ minWidth: 92 }}
            >
              Fund Now
            </Button>
          </Tooltip>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      align: 'center',
      width: '15%',
      render: (status) => (
        status ? (
          <Tag color={status === 'active' ? 'green' : status === 'hired' ? 'blue' : 'red'}>
            {status}
          </Tag>
        ) : (
          <Text type="secondary">N/A</Text>
        )
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: '15%',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View Details">
            <Button icon={<EyeOutlined />} onClick={() => handleViewDetails(record)} size="small" />
          </Tooltip>
          <Tooltip title="Edit">
            <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} size="small" />
          </Tooltip>
          <Popconfirm
            title="Delete this job?"
            description="This action cannot be undone."
            onConfirm={() => handleDelete(record.id)}
            okText="Yes, Delete"
            cancelText="No"
          >
            <Tooltip title="Delete">
              <Button icon={<DeleteOutlined />} size="small" danger />
            </Tooltip>
          </Popconfirm>
          <ClientMessage job={record} freelancersMap={freelancersMap} userId={userId} messageApi={messageApi} isMobile={isMobile} />
        </Space>
      ),
    },
  ], [handleViewDetails, handleEdit, handleDelete, handleFundJob, freelancersMap, userId, messageApi, isMobile]);

  // === Mobile Card ===
  const renderMobileCard = (job) => (
    <Card key={job.id} style={{ marginBottom: 16 }} bodyStyle={{ padding: '16px' }}>
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <Title level={5} style={{ margin: 0 }}>{job.title || 'N/A'}</Title>

        <Row justify="space-between" align="middle">
          <Col>
            <Space direction="vertical" size={0}>
              <Text type="secondary" style={{ fontSize: '0.8rem' }}>Proposals</Text>
              <Text strong>{job.proposalCount ?? 0}</Text>
            </Space>
          </Col>
          <Col>
            {job.transaction ? (
              <Tag color={job.transaction.fund_status === 'verified' ? 'green' : 'orange'}>
                {job.transaction.fund_status === 'verified' ? 'Funded' : 'Pending'}
              </Tag>
            ) : (
              <Button
                type="primary"
                danger
                size="small"
                icon={<DollarOutlined />}
                onClick={() => handleFundJob(job)}
                disabled={job.status === 'hired'}
                className="blink-fund-now"
              >
                Fund Now
              </Button>
            )}
          </Col>
        </Row>

        <Row justify="space-between" align="middle">
          <Col>
            <Space direction="vertical" size={0}>
              <Text type="secondary" style={{ fontSize: '0.8rem' }}>Accepted</Text>
              {job.acceptedFreelancer === 'No proposal accepted' ? (
                <Text type="secondary">None</Text>
              ) : (
                <Link to={`/profile/${job.acceptedFreelancerId}`} className="text-blue-600">
                  {job.acceptedFreelancer}
                </Link>
              )}
            </Space>
          </Col>
          <Col>
            <Space direction="vertical" size={0} style={{ textAlign: 'right' }}>
              <Text type="secondary" style={{ fontSize: '0.8rem' }}>Status</Text>
              <Tag color={job.status === 'active' ? 'green' : 'blue'}>{job.status || 'N/A'}</Tag>
            </Space>
          </Col>
        </Row>

        <Row justify="end">
          <Space>
            <Button onClick={() => handleViewDetails(job)} size="small">View</Button>
            <Button onClick={() => handleEdit(job)} size="small">Edit</Button>
            <Popconfirm
              title="Delete job?"
              description="This action cannot be undone."
              onConfirm={() => handleDelete(job.id)}
              okText="Yes"
              cancelText="No"
            >
              <Button size="small" danger>Delete</Button>
            </Popconfirm>
            <ClientMessage job={job} freelancersMap={freelancersMap} userId={userId} messageApi={messageApi} isMobile={isMobile} />
          </Space>
        </Row>
      </Space>
    </Card>
  );

  return (
    <div style={{ padding: isMobile ? 8 : 24, background: '#f0f2f5', minHeight: '100vh' }}>
      {/* Scoped blinking animation */}
      <BlinkStyle />

      {contextHolder}

      <MyJobsOverview
        jobs={jobs}
        isMobile={isMobile}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        fundStatusFilter={fundStatusFilter}
        setFundStatusFilter={setFundStatusFilter}
      />

      <Card style={{ marginBottom: 2, borderRadius: 8 }} bodyStyle={{ padding: isMobile ? 16 : 8 }}>
        <Row align="middle" justify="space-between">
          <Col>
            <Space align="center" size="middle">
              <SolutionOutlined style={{ fontSize: isMobile ? 24 : 32, color: '#1890ff' }} />
              <Title level={isMobile ? 4 : 4} style={{ margin: 0 }}>Jobs List</Title>
            </Space>
          </Col>
          <Col>
            <Tooltip title={post ? 'Create new job' : 'Job posting is temporarily disabled.'}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleCreate}
                disabled={!post}
              >
                {!isMobile && 'Post New Job'}
              </Button>
            </Tooltip>
          </Col>
        </Row>
      </Card>

      <Spin spinning={loading} tip="Loading jobs...">
        {isMobile ? (
          jobs.length > 0 ? (
            jobs.map(renderMobileCard)
          ) : (
            !loading && (
              <Card>
                <Empty
                  image={<InboxOutlined style={{ fontSize: 60, color: '#ccc' }} />}
                  description={
                    <>
                      <Title level={5}>No Jobs Found</Title>
                      <Text>Click the button below to post your first job.</Text>
                    </>
                  }
                >
                  <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate} disabled={!post}>
                    Post a Job
                  </Button>
                </Empty>
              </Card>
            )
          )
        ) : (
          <Card style={{ borderRadius: 8, overflow: 'hidden' }}>
            <Table
              columns={columns}
              dataSource={jobs}
              rowKey="id"
              pagination={{ ...pagination, showSizeChanger: false }}
              onChange={handleTableChange}
              scroll={{ x: 'max-content' }}
              locale={{ emptyText: <Empty description="No jobs posted yet." /> }}
              expandable={{
                expandedRowRender: (record) => (
                  <ProposalManagement
                    proposals={proposals[record.id]?.data || []}
                    loading={proposals[record.id]?.loading || false}
                    isMobile={false}
                    onStatusChange={() => handleProposalStatusChange(record.id)}
                  />
                ),
                onExpand: (expanded, record) => {
                  if (expanded) fetchProposals(record.id);
                },
              }}
            />
          </Card>
        )}
      </Spin>

      {/* Modals */}
      <PostJobs open={editModal.open} initialValues={editModal.job} onOk={handleSubmit} onCancel={handleCancel} />
      <JobDetailsModal
        open={viewModal.open}
        job={viewModal.job}
        proposals={viewModal.proposals}
        proposalsLoading={viewModal.proposalsLoading}
        isMobile={isMobile}
        onCancel={handleViewModalCancel}
        skillsMap={skillsMap}
        categoriesMap={categoriesMap}
        subCategoriesMap={subCategoriesMap}
        tagsMap={tagsMap}
        freelancersMap={freelancersMap}
        onProposalStatusChange={handleProposalStatusChange}
      />
      <FundsModal
        open={fundModal.open}
        job={fundModal.job}
        isMobile={isMobile}
        onCancel={() => setFundModal({ open: false, job: null })}
        onSubmit={() => loadJobs(pagination.current)}
        messageApi={messageApi}
      />
    </div>
  );
};

export default MyJobs;