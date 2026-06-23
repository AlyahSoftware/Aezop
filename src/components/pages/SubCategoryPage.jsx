import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Spin, Card, Typography, message, Row, Col, Layout, Empty, Alert,
  Avatar, Rate, Tag, Divider, Space, Tooltip, Button, Skeleton, Select, Dropdown, Menu, Pagination,
  Tabs, List, Input,
} from 'antd';
import { UserOutlined, HeartFilled, HeartOutlined, HomeOutlined, DownOutlined } from '@ant-design/icons';
import axios from '../../api/axiosConfig';
import GigCard from './gigs/GigCard';
import JobCard from "../Dashboards/Client/jobs/allJobs/JobCard";
import AezopNavbar from './AezopNavbar';
import CategoryGigNavbar from './Category-GigNavbar';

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

const SubCategoryPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [subcategory, setSubCategory] = useState(null);
  const [parentCategory, setParentCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
  });

  const [searchQueries, setSearchQueries] = useState({
    gigs: '',
    jobs: '',
  });

  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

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
    } catch (error) {
      console.error(`Error fetching freelancer ${freelancerId}:`, error);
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
    const fetchCategoryInfo = async () => {
      if (!slug) return;
      setLoading(true);
      setError('');
      try {
        const [catRes, subRes] = await Promise.all([
          axios.get('/categories/root'),
          axios.get('/categories/sub')
        ]);
        const allRootCategories = catRes.data || [];
        const allSubcategories = subRes.data || [];
        const currentSubcategory = allSubcategories.find(sub => sub.slug === slug);
        if (!currentSubcategory) {
          throw new Error(`The subcategory "${slug}" could not be found.`);
        }
        const currentParentCategory = allRootCategories.find(
          cat => String(cat.id) === String(currentSubcategory.parent_id)
        );
        setSubCategory(currentSubcategory);
        setParentCategory(currentParentCategory);
      } catch (error) {
        setError(error.message || 'An unexpected error occurred while loading category data.');
        message.error(error.message, 4);
      } finally {
        setLoading(false);
      }
    };
    fetchCategoryInfo();
  }, [slug]);

  useEffect(() => {
    if (!subcategory) return;

    const fetchGigs = async () => {
      setGigsLoading(true);
      try {
        const params = {
          subcategory_id: subcategory.id,
          page: pagination.gigs.current,
          per_page: pagination.gigs.pageSize,
          sort_by: filters.sortBy,
          ...(filters.deliveryTime && { delivery_time: filters.deliveryTime }),
          ...(searchQueries.gigs && { search: searchQueries.gigs }),
        };
        const { data } = await axios.get('/public/gigs', { params });
        const fetchedGigs = data.data || [];
        setGigs(fetchedGigs);
        setPagination(p => ({ ...p, gigs: { ...p.gigs, total: data.total || 0 } }));

        if (fetchedGigs.length > 0) {
          const uniqueFreelancerIds = [...new Set(fetchedGigs.map(gig => gig.user_id).filter(Boolean))];
          await Promise.all(uniqueFreelancerIds.map(id => fetchFreelancerData(id)));
        }
      } catch (error) {
        message.error('Could not load services.', 4);
      } finally {
        setGigsLoading(false);
      }
    };

    const fetchJobs = async () => {
      setJobsLoading(true);
      try {
        const params = {
          subcategory_id: subcategory.id,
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
        message.error("Could not load jobs for this subcategory.", 4);
      } finally {
        setJobsLoading(false);
      }
    };

    if (viewMode === 'gigs') {
      fetchGigs();
    } else {
      fetchJobs();
    }
  }, [subcategory, viewMode, pagination.gigs.current, pagination.gigs.pageSize, pagination.jobs.current, pagination.jobs.pageSize, filters, searchQueries, fetchFreelancerData, fetchClientsData]);

  useEffect(() => {
    if (isLoggedIn) {
      axios.get('/user/profile/liked-gigs')
        .then(response => setLikedGigs(new Set(response.data?.liked_ids || [])))
        .catch(error => console.error("Could not fetch user's liked services.", error));
    } else {
      setLikedGigs(getAnonymousLikes());
    }
  }, [isLoggedIn]);

  const filteredGigs = useMemo(() => {
    if (!showFavoritesOnly) {
      return gigs;
    }
    return gigs.filter(gig => likedGigs.has(gig.id));
  }, [gigs, likedGigs, showFavoritesOnly]);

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
        console.error('Failed to update favorites:', error);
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
    const categorySlug = parentCategory?.slug || toSlugUtil(parentCategory?.name) || 'general';
    const subcategorySlug = subcategory?.slug || toSlugUtil(subcategory?.name) || 'service';
    navigate(`/gigs/${categorySlug}/${subcategorySlug}/${toSlugUtil(gig.title)}-${gig.id}`);
  };

  const handleJobClick = (job) => {
    console.log("Viewing job:", job);
    message.info("Job details functionality can be implemented here.");
  };

  const handleHomeClick = () => navigate('/');
  const handleParentCategoryClick = () => {
    if (parentCategory && parentCategory.slug) {
      navigate(`/categories/${parentCategory.slug}`);
    }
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
        <CategoryGigNavbar />
        <Content style={{ padding: '24px', maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
          <Skeleton.Node active style={{ width: '100%', height: '150px', marginBottom: '24px' }}><div></div></Skeleton.Node>
          <Row gutter={[24, 24]}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Col xs={24} sm={12} md={8} lg={6} key={i}><Card bordered={false}><Skeleton active avatar paragraph={{ rows: 3 }} /></Card></Col>
            ))}
          </Row>
        </Content>
      </Layout>
    );
  }

  if (error && !subcategory) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f8f9fa' }}>
        <AezopNavbar />
        <CategoryGigNavbar />
        <Content style={{ padding: '48px', maxWidth: '1200px', margin: '0 auto' }}>
          <Alert message="Error Loading Page" description={error} type="error" showIcon />
        </Content>
      </Layout>
    );
  }

  const dynamicDescription = subcategory ? `Find the best ${subcategory.name.toLowerCase()} services you need to help you successfully meet your project planning goals and deadline.` : '';

  const breadcrumbPath = (
    <Space split={<Text style={{ color: 'rgba(0, 0, 0, 0.45)' }}>/</Text>} style={{ fontSize: '14px' }}>
      <HomeOutlined onClick={handleHomeClick} style={{ cursor: 'pointer', color: 'rgba(0, 0, 0, 0.85)' }} />
      <Text onClick={handleParentCategoryClick} style={{ cursor: 'pointer', color: 'rgba(0, 0, 0, 0.85)' }}>
        {parentCategory?.name || 'Category'}
      </Text>
      <Text style={{ color: 'rgba(0, 0, 0, 0.45)' }}>{subcategory?.name || 'Subcategory'}</Text>
    </Space>
  );

  const currentPagination = viewMode === 'gigs' ? pagination.gigs : pagination.jobs;
  const isLoadingContent = viewMode === 'gigs' ? gigsLoading : jobsLoading;

  const gigEmptyDescription = (
    <Text>
      {searchQueries.gigs
        ? <>No services found for "<strong>{searchQueries.gigs}</strong>".</>
        : <>No services match your criteria in the <strong>{subcategory?.name}</strong> subcategory.</>
      }
    </Text>
  );

  const jobEmptyDescription = (
    <Text>
      {searchQueries.jobs
        ? <>No jobs found for "<strong>{searchQueries.jobs}</strong>".</>
        : <>No jobs currently posted in the <strong>{subcategory?.name}</strong> subcategory.</>
      }
    </Text>
  );

  return (
    <Layout style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      <AezopNavbar />
      <CategoryGigNavbar />
      <Content style={{ padding: '24px', maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px' }}>
          <div style={{ marginBottom: '16px' }}>{breadcrumbPath}</div>
          <Title level={1} style={{ margin: 0, fontWeight: '700', fontSize: '36px' }}>{subcategory?.name}</Title>
          {dynamicDescription && <Paragraph style={{ marginTop: '8px', fontSize: '16px', color: 'rgba(0, 0, 0, 0.65)', maxWidth: '800px' }}>{dynamicDescription}</Paragraph>}
        </div>

        <Tabs activeKey={viewMode} onChange={setViewMode} centered size="large" style={{ marginBottom: 24 }}>
          <TabPane tab={`Gigs (${gigsLoading ? '...' : pagination.gigs.total})`} key="gigs" />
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
              <Dropdown overlay={deliveryMenu} trigger={['click']}>
                <Button>{filters.deliveryTime ? `Up to ${filters.deliveryTime} day(s)` : 'Delivery time'} <DownOutlined /></Button>
              </Dropdown>
              <Select value={filters.sortBy} style={{ width: 140 }} onChange={(value) => handleFilterChange('sortBy', value)}>
                <Option value="best_selling">Best Selling</Option>
                <Option value="newest">Newest</Option>
                <Option value="rating">Top Rated</Option>
              </Select>
              <Button
                type={showFavoritesOnly ? 'primary' : 'default'}
                icon={<HeartOutlined />}
                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              >
                Favorites
              </Button>
            </Space>
          )}
          {viewMode === 'jobs' && (
            <Space wrap>
              <Dropdown overlay={experienceMenu} trigger={['click']}>
                <Button>{filters.experienceLevel ? filters.experienceLevel : 'Experience Level'} <DownOutlined /></Button>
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
            ) : filteredGigs.length > 0 ? (
              filteredGigs.map((gig) => (
                <Col xs={24} sm={12} md={8} lg={6} key={gig.id} style={{ display: 'flex' }}>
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
                    <JobCard
                      job={job}
                      client={clientsData[job.client?.user_id || job.client_id] || {}}
                      onShowDetails={handleJobClick}
                    />
                  )}
                />
              ) : (
                <Card><Empty description={jobEmptyDescription} /></Card>
              )}
            </Col>
          </Row>
        )}

        {(!showFavoritesOnly && currentPagination.total > 0 && !isLoadingContent) && (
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
      </Content>
    </Layout>
  );
};

export default SubCategoryPage;