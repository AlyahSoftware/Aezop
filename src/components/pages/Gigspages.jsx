import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layout, Card, Button, Space, Typography, Rate, Radio, Checkbox,
  Pagination, Tag, Drawer, Grid, Avatar, Row, Col,
  Input, Slider, Select, Divider, Badge, message, Empty, Skeleton, Tooltip, ConfigProvider
} from 'antd';
import {
  FilterOutlined, SearchOutlined, ThunderboltOutlined,
  StarFilled, ClockCircleOutlined, HeartOutlined, HeartFilled,
  ArrowRightOutlined, UserOutlined, CheckCircleOutlined
} from '@ant-design/icons';
import axios from '../../api/axiosConfig';
import debounce from 'lodash.debounce';

import CategoryGigNavbar from './Category-GigNavbar';
import AezopNavbar from './AezopNavbar';
import Footer from './Footer.jsx';
import GigCard from './gigs/GigCard';

const { Content } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;
const { Option } = Select;

const PRIMARY_COLOR = '#5A67D8';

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
    console.error('Could not save anonymous likes to localStorage:', e);
  }
};

const GigsPages = () => {
  const [gigs, setGigs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 12, total: 0 });
  const [freelancersData, setFreelancersData] = useState({});
  const [freelancersLoading, setFreelancersLoading] = useState({});
  const [likedGigs, setLikedGigs] = useState(new Set());
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);

  const [filters, setFilters] = useState({
    category_id: 'all',
    subcategory_id: 'all',
    budgetRange: [5, 5000],
    sellerLevel: [],
    deliveryTime: 'any',
    keywords: '',
    sortBy: 'created_at_desc'
  });

  const navigate = useNavigate();
  const screens = useBreakpoint();
  const isLoggedIn = checkUserIsLoggedIn();

  const sortOptions = [
    { label: 'Most Recent', value: 'created_at_desc', icon: <ThunderboltOutlined /> },
    { label: 'Top Rated', value: 'rating_desc', icon: <StarFilled /> },
    { label: 'Price: Low to High', value: 'price_asc', icon: <ArrowRightOutlined /> },
    { label: 'Price: High to Low', value: 'price_desc', icon: <ArrowRightOutlined rotate={180} /> },
    { label: 'Fast Delivery', value: 'delivery_time_asc', icon: <ClockCircleOutlined /> }
  ];

  const deliveryTimes = [
    { label: 'Any Delivery Time', value: 'any' },
    { label: 'Express (24h)', value: '1' },
    { label: 'Up to 3 Days', value: '3' },
    { label: 'Up to 7 Days', value: '7' },
  ];

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await axios.get('/categories/root');
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      message.error('Failed to load categories.');
    }
  }, []);

  const fetchSubcategories = useCallback(async (categoryId) => {
    if (!categoryId || categoryId === 'all') {
      setSubcategories([]);
      return;
    }
    try {
      const { data } = await axios.get(`/categories/${categoryId}/subcategories`);
      setSubcategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch subcategories:', error);
      message.error('Failed to load subcategories.');
      setSubcategories([]);
    }
  }, []);

  const fetchFreelancerData = useCallback(async (freelancerId) => {
    if (!freelancerId || freelancersData[freelancerId]) return;
    setFreelancersLoading((prev) => ({ ...prev, [freelancerId]: true }));
    try {
      const { data } = await axios.get('/public-freelancer-information', { params: { ids: freelancerId } });
      const freelancerData = data?.data?.[0] || {};
      setFreelancersData((prev) => ({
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
      setFreelancersLoading((prev) => ({ ...prev, [freelancerId]: false }));
    }
  }, [freelancersData]);

  const fetchGigs = useCallback(async (page, pageSize) => {
    setLoading(true);
    try {
      const params = {
        page,
        per_page: pageSize,
        ...(filters.keywords && { search: filters.keywords }),
        sort: filters.sortBy,
        ...(filters.deliveryTime !== 'any' && { delivery_time: filters.deliveryTime }),
        ...(filters.sellerLevel.length > 0 && { levels: filters.sellerLevel.join(',') }),
        ...(filters.category_id !== 'all' && { category_id: filters.category_id }),
        ...(filters.subcategory_id !== 'all' && { subcategory_id: filters.subcategory_id }),
        ...(filters.budgetRange[0] > 5 && { min_price: filters.budgetRange[0] }),
        ...(filters.budgetRange[1] < 5000 && { max_price: filters.budgetRange[1] }),
      };

      const { data } = await axios.get('/public/gigs', { params });
      const fetchedGigs = Array.isArray(data.data) ? data.data : [];
      setGigs(fetchedGigs);
      setPagination({
        current: data.current_page || page,
        pageSize: data.per_page || pageSize,
        total: data.total || 0
      });

      const uniqueFreelancerIds = [...new Set(fetchedGigs.map((gig) => gig.user_id).filter(Boolean))];
      uniqueFreelancerIds.forEach((id) => fetchFreelancerData(id));
    } catch (error) {
      console.error('Error fetching gigs:', error);
      message.error('Failed to load services. Please try again.');
      setGigs([]);
      setPagination((prev) => ({ ...prev, total: 0 }));
    } finally {
      setLoading(false);
    }
  }, [filters, fetchFreelancerData]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    if (filters.category_id !== 'all') {
      fetchSubcategories(filters.category_id);
    } else {
      setSubcategories([]);
      setFilters((prev) => ({ ...prev, subcategory_id: 'all' }));
    }
  }, [filters.category_id, fetchSubcategories]);

  useEffect(() => {
    if (!filterFavorites) {
      fetchGigs(pagination.current, pagination.pageSize);
    }
  }, [filters, fetchGigs, pagination.current, pagination.pageSize, filterFavorites]);

  useEffect(() => {
    if (isLoggedIn) {
      const fetchUserLikes = async () => {
        try {
          const { data } = await axios.get('/user/profile/liked-gigs');
          if (data && Array.isArray(data.liked_ids)) {
            setLikedGigs(new Set(data.liked_ids));
          }
        } catch (error) {
          console.error("Could not fetch user's liked services.", error);
        }
      };
      fetchUserLikes();
    } else {
      setLikedGigs(getAnonymousLikes());
    }
  }, [isLoggedIn]);

  const debouncedSearch = useCallback(debounce((value) => {
    setPagination((p) => ({ ...p, current: 1 }));
    setFilters((f) => ({ ...f, keywords: value }));
  }, 500), []);

  const handleFilterChange = (key, value) => {
    setPagination((p) => ({ ...p, current: 1 }));
    setFilters((prev) => ({ ...prev, [key]: value }));

    if (key === 'category_id') {
      setFilters((prev) => ({ ...prev, subcategory_id: 'all' }));
      if (value !== 'all') {
        fetchSubcategories(value);
      } else {
        setSubcategories([]);
      }
    }
  };

  const handleLikeToggle = async (e, gigId) => {
    e.stopPropagation();
    const isCurrentlyLiked = likedGigs.has(gigId);
    const newLikedGigs = new Set(likedGigs);
    isCurrentlyLiked ? newLikedGigs.delete(gigId) : newLikedGigs.add(gigId);
    setLikedGigs(newLikedGigs);

    if (isLoggedIn) {
      try {
        const { data } = await axios.post(`/gigs/${gigId}/toggle-like`);
        message.success(data.message, 2);
        // eslint-disable-next-line no-unused-vars
      } catch (error) {
        message.error('Failed to update favorites.', 2);
        setLikedGigs(likedGigs); // Revert on failure
      }
    } else {
      saveAnonymousLikes(newLikedGigs);
      message.success(isCurrentlyLiked ? 'Removed from your favorites' : 'Saved to your favorites!', 2);
    }
  };

  const toSlug = (text) => text?.toString().toLowerCase()
    .replace(/&/g, '-')
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '') || '';

  const handleGigClick = (gig) => {
    axios.post(`/gigs/${gig.id}/increment-view`).catch((err) => console.error('Failed to increment view:', err));
    const categoryName = toSlug(gig.category?.name) || 'general';
    const subcategoryName = toSlug(gig.subcategory?.name) || 'service';
    navigate(`/gigs/${categoryName}/${subcategoryName}/${toSlug(gig.title)}-${gig.id}`);
  };

  const handlePaginationChange = (page, pageSize) => {
    setPagination({ ...pagination, current: page, pageSize });
    window.scrollTo(0, 0);
  };

  const handleFilterFavoritesToggle = () => {
    setFilterFavorites((prev) => !prev);
    if (!filterFavorites) {
      const favoriteGigs = gigs.filter((gig) => likedGigs.has(gig.id));
      setGigs(favoriteGigs);
      setPagination((p) => ({ ...p, current: 1, total: favoriteGigs.length }));
    } else {
      fetchGigs(1, pagination.pageSize);
    }
  };

  const applyFilters = () => {
    setDrawerVisible(false);
    fetchGigs(1, pagination.pageSize);
  };

  const FiltersContent = () => (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <div>
        <Text strong style={{ fontSize: 16 }}>Category</Text>
        <Select value={filters.category_id} onChange={(value) => handleFilterChange('category_id', value)} style={{ width: '100%', marginTop: 8 }} placeholder="Select category" optionFilterProp="children" showSearch size="large">
          <Option value="all">All Categories</Option>
          {categories.map((cat) => (<Option key={cat.id} value={cat.id}>{cat.name}</Option>))}
        </Select>
      </div>
      <div>
        <Text strong style={{ fontSize: 16 }}>Subcategory</Text>
        <Select value={filters.subcategory_id} onChange={(value) => handleFilterChange('subcategory_id', value)} style={{ width: '100%', marginTop: 8 }} placeholder="Select subcategory" optionFilterProp="children" showSearch size="large" disabled={filters.category_id === 'all' || subcategories.length === 0}>
          <Option value="all">All Subcategories</Option>
          {subcategories.map((sub) => (<Option key={sub.id} value={sub.id}>{sub.name}</Option>))}
        </Select>
      </div>
      <Divider style={{ margin: '16px 0' }} />
      <div>
        <Text strong style={{ fontSize: 16 }}>Budget Range</Text>
        <Slider range min={5} max={5000} step={5} value={filters.budgetRange} onChange={(value) => handleFilterChange('budgetRange', value)} style={{ margin: '16px 0 8px' }} tooltip={{ formatter: (value) => `$${value}` }} />
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Text strong>
            $
            {filters.budgetRange[0]}
          </Text>
          <Text strong>
            $
            {filters.budgetRange[1]}
          </Text>
        </Space>
      </div>
      <Divider style={{ margin: '16px 0' }} />
      <div>
        <Text strong style={{ fontSize: 16 }}>Delivery Time</Text>
        <Radio.Group options={deliveryTimes} value={filters.deliveryTime} onChange={(e) => handleFilterChange('deliveryTime', e.target.value)} style={{ width: '100%', marginTop: 12 }} optionType="button" buttonStyle="solid" />
      </div>
      <Divider style={{ margin: '16px 0' }} />
      <div>
        <Text strong style={{ fontSize: 16 }}>Seller Level</Text>
        <Checkbox.Group options={['Beginner', 'Intermediate', 'Expert']} value={filters.sellerLevel} onChange={(value) => handleFilterChange('sellerLevel', value)} style={{ width: '100%', marginTop: 12 }} />
      </div>
    </Space>
  );

  const filteredGigs = filterFavorites ? gigs.filter((gig) => likedGigs.has(gig.id)) : gigs;

  return (
    <ConfigProvider theme={{ token: { colorPrimary: PRIMARY_COLOR, borderRadius: 8 } }}>
      <Layout style={{ minHeight: '100vh', background: '#f8f9fa' }}>
        <AezopNavbar />
        <CategoryGigNavbar onCategorySelect={(category) => handleFilterChange('category_id', category.id)} onSubCategorySelect={(subcategory) => handleFilterChange('subcategory_id', subcategory.id)} />
        <Content style={{
          padding: screens.xs ? '16px' : '24px 48px 48px', maxWidth: 1440, margin: '0 auto', width: '100%'
        }}
        >
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Card style={{ borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: 'none' }} bodyStyle={{ padding: '16px' }}>
              <Row gutter={[16, 16]} align="middle">
                <Col xs={24} md={4}>
                  <Space align="center">
                    <Badge count={loading ? '...' : (filterFavorites ? filteredGigs.length : pagination.total)} style={{ backgroundColor: 'gold' }} />
                    <Text style={{ fontSize: '1rem', fontWeight: 500 }}>Services</Text>
                  </Space>
                </Col>
                <Col xs={24} md={12} flex="auto">
                  <Input size="large" placeholder="Search for services..." prefix={<SearchOutlined style={{ color: 'rgba(0,0,0,0.45)' }} />} onChange={(e) => debouncedSearch(e.target.value)} allowClear />
                </Col>
                <Col xs={24} md={8}>
                  <Space size="middle" style={{ width: '100%', justifyContent: 'flex-end' }}>
                    <Button type={filterFavorites ? 'primary' : 'default'} onClick={handleFilterFavoritesToggle} icon={filterFavorites ? <HeartFilled /> : <HeartOutlined />} style={{ fontWeight: 500 }}>Favorites</Button>
                    <Select value={filters.sortBy} onChange={(value) => handleFilterChange('sortBy', value)} style={{ width: 160 }}>
                      {sortOptions.map((option) => (<Option key={option.value} value={option.value}><Space>{option.icon}{option.label}</Space></Option>))}
                    </Select>
                    <Button icon={<FilterOutlined />} onClick={() => setDrawerVisible(true)} style={{ fontWeight: 500, backgroundColor: 'gold', borderColor: 'gold', color: 'black' }}>Filters</Button>
                  </Space>
                </Col>
              </Row>
            </Card>

            {loading ? (
              <Row gutter={[24, 24]}>
                {Array.from({ length: pagination.pageSize }).map((_, i) => (
                  <Col xs={24} sm={12} md={8} lg={6} key={i}>
                    <div style={{
                      borderRadius: 12, overflow: 'hidden', width: '100%', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', padding: '12px', background: '#fff'
                    }}
                    >
                      <Skeleton active avatar paragraph={{ rows: 2 }} />
                    </div>
                  </Col>
                ))}
              </Row>
            ) : filteredGigs.length === 0 ? (
              <Card style={{ borderRadius: 12 }}>
                <Empty description={<Text strong>{filterFavorites ? "You haven't added any services to your favorites yet." : 'No services found. Try adjusting your search or filters.'}</Text>} style={{ padding: '40px 0' }} />
              </Card>
            ) : (
              <Row gutter={[24, 24]}>
                {filteredGigs.map((gig) => (
                  <Col xs={24} sm={12} md={8} lg={6} key={gig.id} style={{ display: 'flex' }}>
                    <GigCard gig={gig} freelancer={freelancersData[gig.user_id] || {}} isLoading={freelancersLoading[gig.user_id]} isLiked={likedGigs.has(gig.id)} onLikeToggle={handleLikeToggle} onGigClick={handleGigClick} screens={screens} />
                  </Col>
                ))}
              </Row>
            )}

            {/* MODIFIED AND SIMPLIFIED PAGINATION SECTION */}
            {!filterFavorites && pagination.total > 0 && (
              <Row justify="center" style={{ marginTop: 48 }}>
                <Pagination
                  current={pagination.current}
                  pageSize={pagination.pageSize}
                  total={pagination.total}
                  onChange={handlePaginationChange}
                  showSizeChanger
                  pageSizeOptions={['12', '24', '48', '96']}
                  showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} services`}
                />
              </Row>
            )}
          </Space>
        </Content>

        <Footer />

        <Drawer
          title={<Space><FilterOutlined /><Text strong style={{ fontSize: 18 }}>Filters</Text></Space>}
          placement="right"
          onClose={() => setDrawerVisible(false)}
          open={drawerVisible}
          width={screens.xs ? '90%' : 360}
          bodyStyle={{ padding: '24px' }}
          footer={<div style={{ textAlign: 'right' }}><Button type="primary" size="large" onClick={applyFilters}>Apply Filters</Button></div>}
        >
          <FiltersContent />
        </Drawer>
      </Layout>
    </ConfigProvider>
  );
};

export default GigsPages;