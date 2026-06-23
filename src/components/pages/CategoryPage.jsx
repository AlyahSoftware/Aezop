import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Spin, Card, Typography, message, Row, Col, Layout, Empty, Alert,
  Avatar, Rate, Tag, Divider, Space, Tooltip, Button, Skeleton, Select, Dropdown, Menu, Pagination,
  Tabs, List, Input
} from 'antd';
import { UserOutlined, HeartFilled, HeartOutlined, DownOutlined, PlayCircleOutlined } from '@ant-design/icons';
import axios from '../../api/axiosConfig';
import GigCard from './gigs/GigCard';
import AezopNavbar from './AezopNavbar';
import CategoryGigNavbar from './Category-GigNavbar';
import HowItWorksModal from './HowItWorksModal'; 

const { Title, Paragraph, Text } = Typography;
const { Content } = Layout;
const { Option } = Select;
const { TabPane } = Tabs;

// Helper functions for managing likes
const checkUserIsLoggedIn = () => !!localStorage.getItem('authToken');

const getAnonymousLikes = () => {
  try {
    const likes = localStorage.getItem('anonymousLikes');
    return likes ? new Set(JSON.parse(likes)) : new Set();
  } catch {
    return new Set();
  }
};

const saveAnonymousLikes = (likesSet) => {
  try {
    localStorage.setItem('anonymousLikes', JSON.stringify(Array.from(likesSet)));
  } catch (e) {
    console.error('Could not save anonymous likes:', e);
  }
};

const CategoryPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false); // Added state for modal
  const isLoggedIn = checkUserIsLoggedIn();
  const [viewMode, setViewMode] = useState('gigs');
  const [gigs, setGigs] = useState([]);
  const [gigsLoading, setGigsLoading] = useState(false);
  const [freelancersData, setFreelancersData] = useState({});
  const [freelancersLoading, setFreelancersLoading] = useState({});
  const [likedGigs, setLikedGigs] = useState(new Set());
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [clientsData, setClientsData] = useState({});

  const [pagination, setPagination] = useState({
    gigs: { current: 1, pageSize: 24, total: 0 },
    jobs: { current: 1, pageSize: 10, total: 0 },
  });

  const [filters, setFilters] = useState({
    sortBy: 'best_selling',
    deliveryTime: null,
    jobSortBy: 'newest',
    experienceLevel: null,
    showFavorites: false,
  });

  const [searchQueries, setSearchQueries] = useState({
    gigs: '',
    jobs: '',
  });

  const fetchFreelancerData = useCallback(async (freelancerId) => {
    if (!freelancerId || freelancersData[freelancerId]) return;
    setFreelancersLoading(prev => ({ ...prev, [freelancerId]: true }));
    try {
      const { data } = await axios.get('/public-freelancer-information', { params: { ids: freelancerId } });
      const freelancerData = data?.data?.[0] || {};
      setFreelancersData(prev => ({
        ...prev,
        [freelancerId]: {
          id: freelancerId,
          name: freelancerData.name || 'Freelancer',
          title: freelancerData.title || freelancerData.profession || 'No title specified',
          avatarUrl: freelancerData.avatar_url || freelancerData.avatarUrl || null,
          is_founder: freelancerData.is_founder || false,
          verifications: freelancerData.verifications || {},
          is_pro: freelancerData.is_pro || false,
          skills: freelancerData.skills || [],
        }
      }));
    } catch (err) {
      console.error(`Error fetching freelancer ${freelancerId}:`, err);
    } finally {
      setFreelancersLoading(prev => ({ ...prev, [freelancerId]: false }));
    }
  }, [freelancersData]);

  const fetchClientsData = useCallback(async (clientIds) => {
    const idsToFetch = clientIds.filter(id => id && !clientsData[id]);
    if (idsToFetch.length === 0) return;
    try {
      const { data } = await axios.get('/public-client-information', { params: { ids: idsToFetch.join(',') } });
      const clientMap = (data?.data || []).reduce((map, client) => {
        map[client.user_id] = client;
        return map;
      }, {});
      setClientsData(prev => ({ ...prev, ...clientMap }));
    } catch (err) {
      console.error('Error fetching client data for jobs:', err);
    }
  }, [clientsData]);

  useEffect(() => {
    const fetchCategoryDetails = async () => {
      if (!slug) return;
      setLoading(true);
      setError('');
      try {
        const categoriesResponse = await axios.get('/categories/root');
        const targetCategory = (categoriesResponse.data || []).find(cat => cat.slug === slug);
        if (!targetCategory) throw new Error(`The category "${slug}" could not be found.`);
        setCategory(targetCategory);
      } catch (err) {
        setError(err.message || 'An unexpected error occurred.');
        message.error(err.message, 4);
      } finally {
        setLoading(false);
      }
    };
    fetchCategoryDetails();
  }, [slug]);

  useEffect(() => {
    if (!category) return;

    const fetchGigs = async () => {
      setGigsLoading(true);
      try {
        const params = {
          category_id: category.id,
          page: pagination.gigs.current,
          per_page: pagination.gigs.pageSize,
          sort_by: filters.sortBy,
          ...(filters.deliveryTime && { delivery_time: filters.deliveryTime }),
          ...(searchQueries.gigs && { search: searchQueries.gigs }),
        };
        const { data } = await axios.get('/public/gigs', { params });
        let fetchedGigs = data.data || [];

        if (filters.showFavorites) {
          fetchedGigs = fetchedGigs.filter(gig => likedGigs.has(gig.id));
        }

        setGigs(fetchedGigs);
        setPagination(p => ({ ...p, gigs: { ...p.gigs, total: data.total || 0 } }));
        const uniqueFreelancerIds = [...new Set(fetchedGigs.map(g => g.user_id).filter(Boolean))];
        if (uniqueFreelancerIds.length > 0) {
          await Promise.all(uniqueFreelancerIds.map(id => fetchFreelancerData(id)));
        }
      } catch (error) {
        message.error("Could not load services for this category.", 4);
      } finally {
        setGigsLoading(false);
      }
    };

    const fetchJobs = async () => {
      setJobsLoading(true);
      try {
        const params = {
          category_id: category.id,
          page: pagination.jobs.current,
          per_page: pagination.jobs.pageSize,
          sort_by: filters.jobSortBy,
          ...(filters.experienceLevel && { experience_level: filters.experienceLevel }),
          ...(searchQueries.jobs && { search: searchQueries.jobs }),
        };
        const { data } = await axios.get('/alljobs', { params });
        const fetchedJobs = data.data || [];
        setJobs(fetchedJobs);
        setPagination(p => ({ ...p, jobs: { ...p.jobs, total: data.total || 0 } }));
        const clientIds = [...new Set(fetchedJobs.map(j => j.client?.user_id || j.client_id))];
        if (clientIds.length > 0) {
          await fetchClientsData(clientIds);
        }
      } catch (error) {
        message.error("Could not load jobs for this category.", 4);
      } finally {
        setJobsLoading(false);
      }
    };

    if (viewMode === 'gigs') {
      fetchGigs();
    } else {
      fetchJobs();
    }
  }, [category, viewMode, pagination.gigs.current, pagination.gigs.pageSize, pagination.jobs.current, pagination.jobs.pageSize, filters, searchQueries, fetchFreelancerData, fetchClientsData, likedGigs]);

  useEffect(() => {
    if (isLoggedIn) {
      axios.get('/user/profile/liked-gigs')
        .then(response => setLikedGigs(new Set(response.data?.liked_ids || [])))
        .catch(err => console.error("Could not fetch user's liked services.", err));
    } else {
      setLikedGigs(getAnonymousLikes());
    }
  }, [isLoggedIn]);

  const handleLikeToggle = async (e, gigId) => {
    e.stopPropagation();
    const newLikedGigs = new Set(likedGigs);
    const isCurrentlyLiked = likedGigs.has(gigId);
    isCurrentlyLiked ? newLikedGigs.delete(gigId) : newLikedGigs.add(gigId);
    setLikedGigs(newLikedGigs);

    if (isLoggedIn) {
      try {
        const { data } = await axios.post(`/gigs/${gigId}/toggle-like`);
        message.success(data.message, 2);
      } catch (error) {
        message.error('Failed to update favorites.', 2);
        setLikedGigs(likedGigs);
      }
    } else {
      saveAnonymousLikes(newLikedGigs);
      message.success(isCurrentlyLiked ? 'Removed from favorites' : 'Saved to favorites!', 2);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    if (viewMode === 'gigs') {
      setPagination(p => ({ ...p, gigs: { ...p.gigs, current: 1 } }));
    } else {
      setPagination(p => ({ ...p, jobs: { ...p.jobs, current: 1 } }));
    }
  };

  const handleSearch = (value) => {
    setSearchQueries(prev => ({
      ...prev,
      [viewMode]: value,
    }));

    if (viewMode === 'gigs') {
      setPagination(p => ({ ...p, gigs: { ...p.gigs, current: 1 } }));
    } else {
      setPagination(p => ({ ...p, jobs: { ...p.jobs, current: 1 } }));
    }
  };

  const handlePageChange = (page, size) => {
    if (viewMode === 'gigs') {
      setPagination(p => ({ ...p, gigs: { ...p.gigs, current: page, pageSize: size } }));
    } else {
      setPagination(p => ({ ...p, jobs: { ...p.jobs, current: page, pageSize: size } }));
    }
  };

  const toSlugUtil = (text) => text?.toString().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '') || '';

  const handleGigClick = (gig) => {
    const categorySlug = gig.category?.slug || toSlugUtil(gig.category?.name) || 'general';
    const subcategorySlug = gig.subcategory?.slug || toSlugUtil(gig.subcategory?.name) || 'service';
    navigate(`/gigs/${categorySlug}/${subcategorySlug}/${toSlugUtil(gig.title)}-${gig.id}`);
  };

  const handleJobClick = (job) => {
    console.log("Viewing job:", job);
    message.info("Job details functionality can be implemented here.");
  };

  const deliveryMenu = (
    <Menu onClick={({ key }) => handleFilterChange('deliveryTime', key === 'any' ? null : key)}>
      <Menu.Item key="any">Any Time</Menu.Item>
      <Menu.Item key="1">Express (24h)</Menu.Item>
      <Menu.Item key="3">Up to 3 days</Menu.Item>
      <Menu.Item key="7">Up to 7 days</Menu.Item>
    </Menu>
  );

  const experienceMenu = (
    <Menu onClick={({ key }) => handleFilterChange('experienceLevel', key === 'any' ? null : key)}>
      <Menu.Item key="any">Any Level</Menu.Item>
      <Menu.Item key="Entry">Entry</Menu.Item>
      <Menu.Item key="Intermediate">Intermediate</Menu.Item>
      <Menu.Item key="Expert">Expert</Menu.Item>
    </Menu>
  );

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f8f9fa' }}>
        <AezopNavbar />
        <Content style={{ padding: '24px', maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
          <Skeleton.Node active style={{ width: '100%', height: '150px', marginBottom: '24px' }}><div></div></Skeleton.Node>
          <Row gutter={[24, 24]}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Col xs={24} sm={12} md={8} lg={6} key={i}>
                <Card bordered={false}>
                  <Skeleton active avatar paragraph={{ rows: 3 }} />
                </Card>
              </Col>
            ))}
          </Row>
        </Content>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f8f9fa' }}>
        <AezopNavbar />
        <Content style={{ padding: '48px', maxWidth: '1200px', margin: '0 auto' }}>
          <Alert message="Error Loading Page" description={error} type="error" showIcon />
        </Content>
      </Layout>
    );
  }

  const currentPagination = viewMode === 'gigs' ? pagination.gigs : pagination.jobs;
  const isLoadingContent = viewMode === 'gigs' ? gigsLoading : jobsLoading;

  const gigEmptyDescription = (
    <Text>
      {searchQueries.gigs
        ? <>No services found for "<strong>{searchQueries.gigs}</strong>".</>
        : <>No services match your criteria in the <strong>{category?.name}</strong> category.</>
      }
    </Text>
  );

  const jobEmptyDescription = (
    <Text>
      {searchQueries.jobs
        ? <>No jobs found for "<strong>{searchQueries.jobs}</strong>".</>
        : <>No jobs currently posted in the <strong>{category?.name}</strong> category.</>
      }
    </Text>
  );

  return (
    <Layout style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      <AezopNavbar />
      <CategoryGigNavbar />
      <Content style={{ padding: '24px', maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
        <div style={{
          background: 'linear-gradient(135deg, #3e6191ff 0%, #d2be63ff 100%)',
          textAlign: 'center',
          padding: '32px 24px',
          borderRadius: '12px',
          marginBottom: '24px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          color: 'white'
        }}>
          <Title level={2} style={{ color: 'inherit', margin: 0 }}>{category?.name}</Title>
          <Paragraph style={{ color: 'inherit', opacity: 0.9, maxWidth: '600px', margin: '8px auto 16px auto' }}>
            {category?.description || 'Bring your story to life with creative services.'}
          </Paragraph>
          <Button
            type="default"
            ghost
            icon={<PlayCircleOutlined />}
            style={{ color: 'inherit', borderColor: 'rgba(255, 255, 255, 0.7)', background: 'rgba(255, 255, 255, 0.1)' }}
            onClick={() => setIsModalVisible(true)}
          >
            How It Works
          </Button>
        </div>

        <Tabs activeKey={viewMode} onChange={setViewMode} centered size="large" style={{ marginBottom: 24 }}>
          <TabPane tab={`Services (${gigsLoading ? '...' : pagination.gigs.total})`} key="gigs" />
          <TabPane tab={`Jobs (${jobsLoading ? '...' : pagination.jobs.total})`} key="jobs" />
        </Tabs>

        <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <Input.Search
            key={viewMode}
            placeholder={viewMode === 'gigs' ? "Search services..." : "Search jobs..."}
            defaultValue={searchQueries[viewMode]}
            onSearch={handleSearch}
            onChange={(e) => !e.target.value && handleSearch('')}
            style={{ flex: '1 1 300px', maxWidth: '400px' }}
            allowClear
          />
          {viewMode === 'gigs' && (
            <Space wrap>
              <Button
                icon={<DownOutlined />}
                type={filters.showFavorites ? 'primary' : 'default'}
                onClick={() => handleFilterChange('showFavorites', !filters.showFavorites)}
              >
                Favorites
              </Button>
              <Dropdown overlay={deliveryMenu} trigger={['click']}>
                <Button>
                  {filters.deliveryTime ? `Up to ${filters.deliveryTime} day(s)` : 'Delivery time'} <DownOutlined />
                </Button>
              </Dropdown>
              <Select value={filters.sortBy} style={{ width: 140 }} onChange={(value) => handleFilterChange('sortBy', value)}>
                <Option value="best_selling">Best Selling</Option>
                <Option value="newest">Newest</Option>
                <Option value="rating">Top Rated</Option>
              </Select>
            </Space>
          )}
          {viewMode === 'jobs' && (
            <Space wrap>
              <Dropdown overlay={experienceMenu} trigger={['click']}>
                <Button>
                  {filters.experienceLevel ? filters.experienceLevel : 'Experience Level'} <DownOutlined />
                </Button>
              </Dropdown>
              <Select value={filters.jobSortBy} style={{ width: 180 }} onChange={(value) => handleFilterChange('jobSortBy', value)}>
                <Option value="newest">Newest</Option>
                <Option value="budget_high_to_low">Budget: High to Low</Option>
              </Select>
            </Space>
          )}
        </div>

        <div style={{ textAlign: 'right', marginBottom: '20px' }}>
          <Text type="secondary">{isLoadingContent ? <Spin size="small" /> : `${(viewMode === 'gigs' ? pagination.gigs.total : pagination.jobs.total).toLocaleString()} results found`}</Text>
        </div>

        {viewMode === 'gigs' && (
          <Row gutter={[24, 24]}>
            {gigsLoading ? (
              Array.from({ length: pagination.gigs.pageSize }).map((_, i) => (
                <Col xs={24} sm={12} md={8} lg={6} key={i}>
                  <GigCard isLoading={true} />
                </Col>
              ))
            ) : gigs.length > 0 ? (
              gigs.map((gig) => (
                <Col xs={24} sm={12} md={8} lg={6} key={gig.id}>
                  <GigCard
                    gig={gig}
                    freelancer={freelancersData[gig.user_id]}
                    isLoading={freelancersLoading[gig.user_id]}
                    isLiked={likedGigs.has(gig.id)}
                    onLikeToggle={handleLikeToggle}
                    onGigClick={handleGigClick}
                  />
                </Col>
              ))
            ) : (
              <Col span={24} style={{ marginTop: '40px' }}>
                <Empty description={gigEmptyDescription} />
              </Col>
            )}
          </Row>
        )}

        {viewMode === 'jobs' && (
          <Row>
            <Col span={24}>
              {jobsLoading ? (
                <Card><Skeleton active paragraph={{ rows: 10 }} /></Card>
              ) : jobs.length > 0 ? (
                <List
                  itemLayout="vertical"
                  dataSource={jobs}
                  renderItem={(job) => (
                    <div>Job card implementation would go here</div> // Placeholder for JobCard
                  )}
                />
              ) : (
                <Card><Empty description={jobEmptyDescription} /></Card>
              )}
            </Col>
          </Row>
        )}

        {currentPagination.total > 0 && !isLoadingContent && (
          <div style={{ marginTop: '32px', textAlign: 'center' }}>
            <Pagination
              current={currentPagination.current}
              pageSize={currentPagination.pageSize}
              total={currentPagination.total}
              onChange={handlePageChange}
              showSizeChanger
              pageSizeOptions={viewMode === 'gigs' ? ['24', '48', '96'] : ['10', '20', '50']}
            />
          </div>
        )}

        <HowItWorksModal
          visible={isModalVisible}
          onClose={() => setIsModalVisible(false)}
          initialView={viewMode}
        />
      </Content>
    </Layout>
  );
};

export default CategoryPage;
