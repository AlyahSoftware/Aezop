/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback } from 'react';
import { Row, Col, message, Button, Drawer, Menu } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { fetchAllJobs, publicClientInformation, fetchUser, fetchFreelancerCoins, checkHasApplied, fetchFreelancerProfile } from '../../../../../services/api';
import { debounce } from 'lodash';
import axios from '../../../../../api/axiosConfig'; // Use the same axios config as GigsPage
import HeroSection from './HeroSection';
import JobList from './JobList';
import Sidebar from './SideBar';
import JobDetailModal from './JobDetailModal';
import LoginModal from './LoginModal';
import FundingInfoModal from './FundingInfoModal';
import AezopNavbar from '../../../../pages/AezopNavbar';
import CategoryGigNavbar from '../../../../pages/Category-GigNavbar'; // Adjust path as needed
import { RightOutlined, FilterOutlined, GiftOutlined } from '@ant-design/icons';
import './Alljobs.css';
import CategoryGigCard from "../../../../pages/CategoryGigCard";

const AllJobs = () => {
  const navigate = useNavigate();
  const location = useLocation(); 

  // State management
  const [jobs, setJobs] = useState([]);
  const [clients, setClients] = useState({});
  const [loading, setLoading] = useState(true);
  const [userLoading, setUserLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [isLoginModalVisible, setIsLoginModalVisible] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isDetailsModalVisible, setIsDetailsModalVisible] = useState(false);
  const [isFundingInfoModalVisible, setIsFundingInfoModalVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [messageApi, contextHolder] = message.useMessage();
  const [user, setUser] = useState(null);
  const [coins, setCoins] = useState(0);
  const [hasApplied, setHasApplied] = useState(false);
  const [isCheckingApplication, setIsCheckingApplication] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [filters, setFilters] = useState({
    freelancerLevel: '',
    budgetMin: null,
    budgetMax: null,
    skills: [],
    category: null,
    subcategories: [],
  });
  const [identityVerified, setIdentityVerified] = useState(false);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);


  // NEW: Function to handle view increment, reads new count from backend
  const handleIncrementViews = useCallback(async (jobId) => {
    try {
      // Call the dedicated backend endpoint
      const response = await axios.post(`/jobs/${jobId}/view`);
      // Get the authoritative view count from the backend response (whether it increased or not)
      const newViews = response.data.views; 
      
      // 1. Update the main jobs list state
      setJobs((currentJobs) =>
        currentJobs.map((j) => (j.id === jobId ? { ...j, views: Number(newViews) } : j))
      );
      
      // 2. Update the selected job if it is the one currently in the modal
      setSelectedJob((prevJob) => {
        if (prevJob && prevJob.id === jobId) {
          // IMPORTANT: Use the authoritative count from the backend
          return { ...prevJob, views: Number(newViews) }; 
        }
        return prevJob;
      });
      
      // Return the new view count for the JobCard promise chain
      return { views: Number(newViews) }; 
    } catch (error) {
      console.error(`Error processing view for job ID ${jobId}:`, error);
      // Re-throw to allow JobCard's error handling to prevent localStorage set
      throw error; 
    }
  }, []);


  // Fetch user data and coins on mount
  useEffect(() => {
    const getUser = async () => {
      setUserLoading(true);
      try {
        const userData = await fetchUser();
        const fetchedUser = userData?.user || null;
        setUser(fetchedUser);
        if (fetchedUser) {
          const coinData = await fetchFreelancerCoins(fetchedUser.id);
          setCoins(coinData.totalCoins || 0);
          if (fetchedUser.role?.name === 'aezop-freelance') {
            try {
              const profileData = await fetchFreelancerProfile(fetchedUser.id);
              setIdentityVerified(profileData.verifications?.identity || false);
            } catch (error) {
              messageApi.error(error.message || 'Failed to fetch profile verification status.');
              setIdentityVerified(false);
            }
          }
        }
      } catch (error) {
        setUser(null);
        setCoins(0);
        setIdentityVerified(false);
        console.error('Failed to fetch user or coins:', error);
      } finally {
        setUserLoading(false);
      }
    };
    getUser();
  }, [messageApi]);

  // Fetch categories and subcategories
  useEffect(() => {
    const fetchCategoriesData = async () => {
      try {
        const [catRes, subRes] = await Promise.all([
          axios.get('/categories/root'),
          axios.get('/categories/sub'),
        ]);

        const processedSubCategories = subRes.data.map(sub => ({
          ...sub,
          parent_id: sub.parent_id ? parseInt(sub.parent_id) : null,
        }));

        setCategories(catRes.data || []);
        setSubCategories(processedSubCategories || []);
      } catch (error) {
        messageApi.error('Failed to load categories or subcategories.');
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategoriesData();
  }, [messageApi]);

  // Load jobs
  const loadJobs = useCallback(
    async (page = 1, perPage = pagination.pageSize, search = '', jobId = null, filters = {}) => {
      setLoading(true);
      try {
        const params = {
          page,
          per_page: perPage,
          search,
          
          // ---- ADD SORTING PARAMS HERE FOR THE BACKEND ----
          // Option A: Standard SQL/Sequelize sorting parameters
          order_by: 'created_at', 
          order: 'desc',          
          
          // Option B: Laravel Spatie style (Uncomment if Option A doesn't work)
          // sort: '-created_at', 
          
          ...(jobId && { job_id: jobId }),
          ...(filters.freelancerLevel && { freelancer_level: filters.freelancerLevel }),
          ...(filters.budgetMin && { budget_min: filters.budgetMin }),
          ...(filters.budgetMax && { budget_max: filters.budgetMax }),
          ...(filters.skills.length > 0 && { skills: filters.skills}),
          ...(filters.category && { category: filters.category }),
          ...(filters.subcategories.length > 0 && { subcategories: filters.subcategories.join(',') }),
          ...(filters.location && { location: filters.location }), 
        };

        const response = await fetchAllJobs(page, perPage, search, jobId, params);
        
        // Ensure frontend keeps them ordered just in case
        const sortedJobs = response.data
          ? [...response.data].sort((a, b) => {
              const dateA = new Date(a.created_at || a.createdAt || 0);
              const dateB = new Date(b.created_at || b.createdAt || 0);
              return dateB - dateA; 
            })
          : [];

        setJobs(sortedJobs);

        setPagination((prev) => ({
          ...prev,
          current: response.current_page || 1,
          pageSize: response.per_page || perPage,
          total: response.total || 0,
        }));

        const clientIds = [
          ...new Set(
            response.data
              .map((job) => job.client?.user_id || job.client_id)
              .filter((id) => id && !isNaN(id))
          ),
        ];

        if (clientIds.length > 0) {
          const clientResponse = await publicClientInformation(clientIds);
          const clientMap = clientResponse.data.reduce(
            (map, client) => ({
              ...map,
              [client.user_id]: client,
            }),
            {}
          );
          setClients((prevClients) => ({ ...prevClients, ...clientMap }));
        }
      } catch (error) {
        messageApi.error(error.message || 'Failed to load jobs.');
      } finally {
        setLoading(false);
      }
    },
    [messageApi, pagination.pageSize]
  );

  // Function to load a single job by slug or ID and show the modal (for deep linking)
  const loadJobAndShowModal = useCallback(async (identifier) => {
    setLoading(true);
    setIsCheckingApplication(true);
    try {
      // Determine if the identifier is an ID or a slug
      const isId = !isNaN(parseInt(identifier)) && String(parseInt(identifier)) === identifier;
      // Assume API supports fetching by slug or ID via the params object
      const params = isId ? { job_id: identifier } : { slug: identifier };

      // Fetch the single job
      const response = await fetchAllJobs(1, 1, '', null, params);

      if (response.data.length > 0) {
        const job = response.data[0];

        // Fetch client data if not already available
        if (!clients[job.client?.user_id || job.client_id]) {
          const clientResponse = await publicClientInformation([job.client?.user_id || job.client_id]);
          const clientMap = clientResponse.data.reduce((map, client) => ({ ...map, [client.user_id]: client }), {});
          setClients((prevClients) => ({ ...prevClients, ...clientMap }));
        }

        setSelectedJob(job);
        
        // **FIX: Use the authoritative view increment function**
        await handleIncrementViews(job.id);
        
        // **REMOVED: Optimistic view update for deep-link**

        // Check application status
        if (user && user.role?.name === 'aezop-freelance') {
          const applied = await checkHasApplied(job.id);
          setHasApplied(applied);
        } else {
          setHasApplied(false);
        }
        setIsDetailsModalVisible(true);
      } else {
        messageApi.error('Job not found.');
      }
    } catch (error) {
      messageApi.error(error.message || 'Failed to load job details.');
    } finally {
      setLoading(false);
      setIsCheckingApplication(false);
    }
  }, [user, messageApi, clients, handleIncrementViews]); // Added handleIncrementViews dependency

  // Load a single job (used for internal modal clicks)
  const loadSingleJob = useCallback(
    async (jobId) => {
      try {
        const response = await fetchAllJobs(1, 1, '', jobId);
        if (response.data.length > 0) {
          const job = response.data[0];
          setSelectedJob(job);
          
          // **FIX: Use the authoritative view increment function**
          await handleIncrementViews(job.id);

          // **REMOVED: Optimistic view updates for single job load**

          // Fetch client data if missing (Crucial update for internal clicks)
          if (!clients[job.client?.user_id || job.client_id]) {
            const clientResponse = await publicClientInformation([job.client?.user_id || job.client_id]);
            const clientMap = clientResponse.data.reduce((map, client) => ({ ...map, [client.user_id]: client }), {});
            setClients((prevClients) => ({ ...prevClients, ...clientMap }));
          }

          if (user && user.role?.name === 'aezop-freelance') {
             const applied = await checkHasApplied(job.id);
             setHasApplied(applied);
          } else {
             setHasApplied(false);
          }

        } else {
          messageApi.error('Job not found.');
        }
      } catch (error) {
        messageApi.error(error.message || 'Failed to load job details.');
      }
    },
    [messageApi, user, clients, handleIncrementViews] // Added handleIncrementViews dependency
  );

  useEffect(() => {
    loadJobs(pagination.current, pagination.pageSize, searchTerm, null, filters);
  }, [pagination.current, pagination.pageSize, searchTerm, filters, loadJobs]);

  // New useEffect to handle direct URL access with ?modal=true
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const modalParam = params.get('modal');

    // Path structure: /jobs/some-slug-or-id
    const pathParts = location.pathname.split('/').filter(p => p);

    // Check for '?modal=true', a path that starts with 'jobs', and has a job identifier (length 2)
    if (modalParam === 'true' && pathParts[0] === 'jobs' && pathParts.length === 2) {
      const identifier = pathParts[1]; // The slug or ID

      // Only attempt to load if the modal is not already showing a job
      if (identifier && !isDetailsModalVisible && !selectedJob) {
        loadJobAndShowModal(identifier);
      }
    }
  }, [location.pathname, location.search, loadJobAndShowModal, isDetailsModalVisible, selectedJob]);


  const handleSearch = debounce((value) => {
    setSearchTerm(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  }, 500);

  const handlePageChange = (page, pageSize) => {
    setPagination((prev) => ({ ...prev, current: page, pageSize }));
    window.scrollTo(0, 0);
  };

  // **FIX: showDetailsModal is now passive, relying on JobCard to call the increment function before calling this.**
  const showDetailsModal = async (job) => {
    setSelectedJob(job);
    setIsCheckingApplication(true);
    setIsDetailsModalVisible(true);
    try {
      // **REMOVED: The optimistic API call and state updates are now handled by handleIncrementViews
      // in JobCard.jsx before this function is called, or by loadJobAndShowModal/loadSingleJob**

      if (user && user.role?.name === 'aezop-freelance') {
        const applied = await checkHasApplied(job.id);
        setHasApplied(applied);
      } else {
        setHasApplied(false);
      }
    } catch (error) {
      console.error(`Error checking application status for job ID ${job.id}:`, error);
      messageApi.error('Failed to load job details or check application status.');
      setHasApplied(false);
    } finally {
      setIsCheckingApplication(false);
    }
  };

  const handleDetailsCancel = () => {
    setIsDetailsModalVisible(false);
    setSelectedJob(null);
    setHasApplied(false);
    setIsCheckingApplication(false);
    
    // Clean up the URL by removing the ?modal=true query parameter
    const params = new URLSearchParams(location.search);
    if (params.has('modal')) {
      params.delete('modal');
      // Replace the current history entry without reloading the page
      navigate(`${location.pathname}${params.toString() ? `?${params.toString()}` : ''}`, { replace: true });
    }
  };

  const showLoginModal = (jobId) => {
    if (userLoading) {
      messageApi.info('Checking authentication status... Please wait.');
      return;
    }
    if (user) {
      navigate(`/proposals/new?jobId=${jobId}`);
    } else {
      setIsDetailsModalVisible(false);
      setIsLoginModalVisible(true);
    }
  };

  const handleLoginOk = () => {
    setIsLoginModalVisible(false);
    message.loading('Redirecting...', 1.5).then(() => window.location.href = '/login');
  };

  const handleLoginCancel = () => {
    setIsLoginModalVisible(false);
    if (selectedJob) {
      setIsDetailsModalVisible(true);
    }
  };

  const showFundingInfoModal = () => {
    setIsFundingInfoModalVisible(true);
  };

  const handleFundingInfoModalCancel = () => {
    setIsFundingInfoModalVisible(false);
  };

  const handleOpenJobClick = (jobId) => {
    loadSingleJob(jobId);
  };

  const toggleFilter = ({ key }) => {
    setShowFilter(key === 'filter');
    setDrawerVisible(false);
  };

  const handleFilterChange = (newFilters) => {
    setFilters({ ...filters, ...newFilters, });
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleCategorySelect = (category) => {
    setFilters({ ...filters, category: category.name, subcategories: [] });
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleSubCategorySelect = (subcategory) => {
    const parentCategory = categories.find(cat => cat.id === subcategory.parent_id);
    setFilters({ ...filters, category: parentCategory?.name || null, subcategories: [subcategory.id] });
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const toggleDrawer = () => {
    setDrawerVisible(!drawerVisible);
  };

  return (
    <div style={{ background: '#fafafaff', minHeight: '100vh' }}>
      {contextHolder}
      <AezopNavbar />
      <CategoryGigNavbar
        onCategorySelect={handleCategorySelect}
        onSubCategorySelect={handleSubCategorySelect}
      />
      <HeroSection onSearch={handleSearch} />
      <CategoryGigCard 
                      categories={categories} 
                      onCategorySelect={handleCategorySelect} 
                    />
      <div className="p-4 md:p-8">
        <Row gutter={[24, 24]}>
          <Col xs={24} md={16} lg={16}>
            <JobList
              jobs={jobs}
              clients={clients}
              loading={loading}
              pagination={pagination}
              onPageChange={handlePageChange}
              onShowDetails={showDetailsModal}
              // NEW: Pass the authoritative view increment function to JobCard via JobList
              onIncrementViews={handleIncrementViews} 
            />
          </Col>
          <Col xs={0} md={8} lg={8}>
            <Button
              type={showFilter ? 'default' : 'primary'}
              onClick={() => setShowFilter(!showFilter)}
              style={{ marginBottom: '16px', width: '100%' }}
            >
              {showFilter ? 'Show Promotions' : 'Filter Jobs'}
            </Button>
            <Sidebar showFilter={showFilter} onFilterChange={handleFilterChange} />
          </Col>
        </Row>
      </div>

      <Button
        icon={<RightOutlined />}
        size="large"
        style={{
          position: 'fixed',
          top: '50%',
          right: '10px',
          transform: 'translateY(-50%)',
          zIndex: 1000,
          display: { xs: 'block', md: 'none' },
          borderRadius: '50%',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          background: '#4682b4',
          borderColor: '#4682b4',
          color: '#fff',
        }}
        onClick={toggleDrawer}
      />

      <Drawer
        title={
          <Menu
            mode="horizontal"
            selectedKeys={[showFilter ? 'filter' : 'promo']}
            onClick={toggleFilter}
            style={{ borderBottom: 'none' }}
          >
            <Menu.Item key="promo" icon={<GiftOutlined />}>
              Promotions
            </Menu.Item>
            <Menu.Item key="filter" icon={<FilterOutlined />}>
              Filters
            </Menu.Item>
          </Menu>
        }
        placement="right"
        onClose={toggleDrawer}
        open={drawerVisible}
        width="min(90vw, 400px)"
        styles={{
          body: { padding: '16px' },
          header: { background: '#f7f9fc', borderRadius: '0 0 16px 16px' },
        }}
      >
        <Sidebar showFilter={showFilter} onFilterChange={handleFilterChange} />
      </Drawer>

      <JobDetailModal
        visible={isDetailsModalVisible}
        onCancel={handleDetailsCancel}
        job={selectedJob}
        client={clients[selectedJob?.client?.user_id || selectedJob?.client_id]}
        onApplyNow={showLoginModal}
        onShowFundingInfo={showFundingInfoModal}
        onOpenJobClick={handleOpenJobClick}
        user={user}
        coins={coins}
        hasApplied={hasApplied}
        messageApi={messageApi}
        userLoading={userLoading}
        identityVerified={identityVerified}
        isCheckingApplication={isCheckingApplication}
      />
      <LoginModal
        visible={isLoginModalVisible}
        onOk={handleLoginOk}
        onCancel={handleLoginCancel}
      />
      <FundingInfoModal
        visible={isFundingInfoModalVisible}
        onCancel={handleFundingInfoModalCancel}
        budget={selectedJob?.budget}
      />

      <style>
        {`
          @media (min-width: 768px) {
            .ant-btn[style*="position: fixed"] {
              display: none !important;
            }
          }
          .ant-btn[style*="position: fixed"]:hover {
            background: #5a9bd4 !important;
            border-color: #5a9bd4 !important;
          }
        `}
      </style>
    </div>
  );
};

export default AllJobs;