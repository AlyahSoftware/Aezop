import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Row, Col, Card, Typography, Button, Tag, Input, List, Avatar, Space, Spin, Result, Pagination, Modal } from 'antd';
import { CalendarOutlined, UserOutlined, ArrowRightOutlined } from '@ant-design/icons';
import Lottie from 'lottie-react';
import blogBg from '../../assets/lotties/blog-bg.json';
import './AezopBlog.css';
import AezopNavbar from './AezopNavbar.jsx';
import Footer from './Footer.jsx';
import axios from "../../api/axiosConfig";
import moment from 'moment';

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;
const { Meta } = Card;
const { Search } = Input;

// --- ADD THIS SLUGIFY FUNCTION ---
const slugify = (text) => {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

const formatDate = (dateString) => {
  if (!dateString) return 'Date not available';
  return moment(dateString).format('MMMM D, YYYY');
};

const createExcerpt = (html, length = 120) => {
  if (!html) return '';
  const plainText = html.replace(/<[^>]*>?/gm, '');
  if (plainText.length <= length) {
    return plainText;
  }
  return `${plainText.substring(0, length)}...`;
};

const AezopBlog = () => {
  const navigate = useNavigate();
  const [featuredPost, setFeaturedPost] = useState(null);
  const [regularPosts, setRegularPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [popularPosts, setPopularPosts] = useState([]);
  const [tags, setTags] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 6, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', message: null });

  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 992);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const fetchBlogData = async (page = 1, query = '') => {
    try {
      setLoading(true);
      const params = { page, per_page: pagination.pageSize, query };
      const [featuredResponse, postsResponse, categoriesResponse, popularResponse, tagsResponse] =
        await Promise.all([
          axios.get(`/public/blog/featured?limit=1`),
          axios.get(`/public/blog/posts`, { params }),
          axios.get(`/public/blog/categories`),
          axios.get(`/public/blog/popular?limit=3`),
          axios.get(`/public/blog/tags`),
        ]);

      setFeaturedPost(featuredResponse.data.data[0]);
      const regular = postsResponse.data.data.filter((p) => p.id !== featuredResponse.data.data[0]?.id);
      setRegularPosts(regular);
      setCategories(categoriesResponse.data.data);
      setPopularPosts(popularResponse.data.data);
      setTags(tagsResponse.data.data);
      setPagination({
        current: postsResponse.data.pagination.current_page,
        pageSize: postsResponse.data.pagination.per_page,
        total: postsResponse.data.pagination.total,
      });
      setError(null);
    } catch (err) {
      console.error('Failed to fetch blog data:', err);
      setError('Could not load blog content. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogData(pagination.current, searchQuery);
  }, []);

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, current: page }));
    fetchBlogData(page, searchQuery);
  };

  const handleSearch = (value) => {
    setSearchQuery(value);
    setPagination(prev => ({ ...prev, current: 1 }));
    fetchBlogData(1, value);
  };

  const handleNewsletterSubmit = async (value) => {
    if (!value) return;
    try {
      await axios.post('/newsletter/subscribe', { email: value });
      setModalContent({
        title: 'Subscription Successful',
        message: <Paragraph><Text italic>Thank you for subscribing to our newsletter!</Text></Paragraph>,
      });
      setModalVisible(true);
    } catch (error) {
      let errorMessage = 'Failed to subscribe. Please try again.';
      if (error.response && error.response.data && error.response.data.errors) {
        const errorMessages = Object.values(error.response.data.errors).flat();
        errorMessage = errorMessages.join(', ');
      }
      setModalContent({
        title: 'Subscription Error',
        message: <Paragraph><Text italic>{errorMessage}</Text></Paragraph>,
      });
      setModalVisible(true);
    }
  };

  const handleModalClose = () => {
    setModalVisible(false);
  };

  // --- MODIFIED NAVIGATION LOGIC ---
  const handleSeeMoreClick = (post) => {
    const postTitleSlug = slugify(post.title);
    navigate(`/blog/posts/${postTitleSlug}`, { state: { postId: post.id } });
  };

  const SidebarContent = () => (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card className="sidebar-widget" title="Categories">
        <List
          dataSource={categories}
          renderItem={(item) => (
            <List.Item actions={[<span key="list-count">{item.posts_count}</span>]} className="category-list-item">
              <List.Item.Meta title={<a onClick={() => navigate(`/blog/category/${item.id}`)}>{item.name}</a>} />
            </List.Item>
          )}
        />
      </Card>
      <Card className="sidebar-widget" title="Popular Posts">
        <List
          dataSource={popularPosts}
          renderItem={(item) => (
            <List.Item className="popular-post-item">
              <List.Item.Meta
                avatar={<Avatar src={item.featured_image || 'https://via.placeholder.com/200'} shape="square" size={64} />}
                title={<a onClick={() => handleSeeMoreClick(item)}>{item.title}</a>}
                description={formatDate(item.published_at)}
              />
            </List.Item>
          )}
        />
      </Card>
      <Card className="sidebar-widget" title="Tags">
        <div className="tags-cloud">
          {tags.map((tag) => (
            <Tag key={tag.id} className="blog-tag" onClick={() => navigate(`/blog/tag/${tag.id}`)}>
              {tag.name}
            </Tag>
          ))}
        </div>
      </Card>
      <Card id="newsletter-section" className="sidebar-widget" title="Newsletter">
        <Paragraph>Subscribe to our newsletter for weekly updates.</Paragraph>
        <Search
            placeholder="Your email address"
            enterButton="Subscribe"
            size="large"
            onSearch={handleNewsletterSubmit}
        />
    </Card>
      <Card className="sidebar-widget" title="About Aezop">
        <Paragraph>
          Aezop is a premier freelance marketplace connecting talented professionals with businesses seeking top-quality work.
        </Paragraph>
        <Button type="primary" onClick={() => navigate('/about')}>
          Learn More
        </Button>
      </Card>
    </Space>
  );

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Spin size="large" tip="Loading Aezop Blog..." />
      </Layout>
    );
  }

  if (error) {
    return <Result status="500" title="Something Went Wrong" subTitle={error} />;
  }

  return (
    <Layout className="aezop-blog-layout">
      <AezopNavbar />
      <section className="blog-hero">
        <div className="lottie-bg">
          <Lottie animationData={blogBg} loop autoplay className="lottie-animation" />
          <div className="hero-overlay"></div>
        </div>
        <div className="hero-content">
          <Title level={1} className="hero-title">Welcome to Aezop Blog</Title>
          <Paragraph className="hero-description">
            Discover expert insights, actionable tips, and proven strategies to thrive in the freelance and gig economy.
          </Paragraph>
          <Space size="middle" className="hero-buttons" wrap>
            <Button type="primary" size="large" className="hero-btn" onClick={() => featuredPost && handleSeeMoreClick(featuredPost)}>
              Explore Featured Articles
            </Button>
            <Button
              size="large"
              className="hero-btn-outline"
              onClick={() => {
                  const section = document.getElementById('newsletter-section');
                  if (section) {
                      section.scrollIntoView({ behavior: 'smooth' });
                  }
              }}
            >
              Subscribe for Updates
            </Button>
          </Space>
        </div>
      </section>
      <Content className="blog-content">
        <div className="container">
          <Row gutter={[40, 40]}>
            <Col xs={24} lg={16}>
              <Search
                placeholder="Search articles..."
                onSearch={handleSearch}
                size="large"
                style={{ marginBottom: 24 }}
              />
              {featuredPost && (
                <Card
                  className="featured-post-card"
                  cover={
                    <div className="featured-post-image">
                      <img alt={featuredPost.title} src={featuredPost.featured_image || 'https://via.placeholder.com/900'} />
                    </div>
                  }
                >
                  <Meta
                    title={<a onClick={() => handleSeeMoreClick(featuredPost)}>{featuredPost.title}</a>}
                  />
                  <Space className="post-meta-info" size="middle" wrap>
                    <span><UserOutlined /> {featuredPost.author?.name || 'Aezop Team'}</span>
                    <span><CalendarOutlined /> {formatDate(featuredPost.published_at)}</span>
                  </Space>
                  <Paragraph className="post-excerpt">
                    {createExcerpt(featuredPost.excerpt, 150)}
                  </Paragraph>
                  <Button type="primary" onClick={() => handleSeeMoreClick(featuredPost)}>
                    See More <ArrowRightOutlined />
                  </Button>
                </Card>
              )}
              <Title level={2} className="section-title">Latest Articles</Title>
              <Row gutter={[24, 24]}>
                {regularPosts.map((post) => (
                  <Col xs={24} sm={12} key={post.id}>
                    <Card
                      className="post-card"
                      cover={
                        <div className="post-card-image">
                          <img alt={post.title} src={post.featured_image || 'https://via.placeholder.com/900'} />
                        </div>
                      }
                    >
                      <Meta
                        title={<a onClick={() => handleSeeMoreClick(post)}>{post.title}</a>}
                      />
                      <Space className="post-meta-info" size="middle" wrap>
                         <span><CalendarOutlined /> {formatDate(post.published_at)}</span>
                      </Space>
                      <Paragraph className="post-excerpt">
                        {createExcerpt(post.excerpt, 100)}
                      </Paragraph>
                      <a onClick={() => handleSeeMoreClick(post)} className="read-more-link">
                        See More <ArrowRightOutlined />
                      </a>
                    </Card>
                  </Col>
                ))}
              </Row>
              <Pagination
                current={pagination.current}
                pageSize={pagination.pageSize}
                total={pagination.total}
                onChange={handlePageChange}
                style={{ marginTop: 24, textAlign: 'center' }}
              />

              {isMobile && (
                <div style={{ marginTop: '40px' }}>
                  <SidebarContent />
                </div>
              )}
            </Col>

            {!isMobile && (
              <Col xs={24} lg={8}>
                <SidebarContent />
              </Col>
            )}
          </Row>
        </div>
      </Content>
      <Modal
        title={modalContent.title}
        open={modalVisible}
        onOk={handleModalClose}
        onCancel={handleModalClose}
        okText="Close"
        cancelButtonProps={{ style: { display: 'none' } }}
      >
        {modalContent.message}
      </Modal>
      <Footer />
    </Layout>
  );
};

export default AezopBlog;