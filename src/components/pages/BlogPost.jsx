import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Layout,
  Row,
  Col,
  Card,
  Typography,
  Spin,
  Result,
  Tag,
  Space,
  Button,
} from 'antd';
import {
  CalendarOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import AezopNavbar from './AezopNavbar.jsx';
import Footer from './Footer.jsx';
import axios from "../../api/axiosConfig";
import moment from 'moment';

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;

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

// --- ADD THIS FUNCTION TO STRIP HTML TAGS ---
const stripHtml = (html) => {
  if (!html) return '';
  const tmp = document.createElement('DIV');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
};

const formatDate = (dateString) => {
  if (!dateString) return 'Date not available';
  return moment(dateString).format('MMMM D, YYYY');
};

const BlogPost = () => {
  const { postTitle } = useParams(); // Changed from postId to postTitle
  const navigate = useNavigate();
  const location = useLocation(); // Get location object
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        let postId = location.state?.postId;

        // If postId is not in state (e.g., direct URL access), we must find it.
        if (!postId) {
          const response = await axios.get(`/public/blog/posts?per_page=1000`); // Fetch all posts
          const foundPost = response.data.data.find(p => slugify(p.title) === postTitle);
          if (foundPost) {
            postId = foundPost.id;
          } else {
            setError('Post not found.');
            setLoading(false);
            return;
          }
        }

        const response = await axios.get(`/public/blog/posts/${postId}`);
        setPost(response.data.data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch post:', err);
        setError('Could not load the blog post. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [postTitle, location.state]);

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Spin size="large" tip="Loading Post..." />
      </Layout>
    );
  }

  if (error || !post) {
    return (
      <Result
        status={post ? "500" : "404"}
        title={post ? "Something Went Wrong" : "404"}
        subTitle={error || "Sorry, the post you visited does not exist."}
        extra={
          <Button type="primary" onClick={() => navigate('/AezopBlog')}>
            Back to Blog
          </Button>
        }
      />
    );
  }

  return (
    <Layout style={{ backgroundColor: '#f0f2f5' }}>
      <AezopNavbar />
      <Content style={{ padding: '50px 0' }}>
        <Row justify="center">
          <Col xs={24} lg={18}>
            <Row justify="space-between" align="middle" style={{ marginBottom: 24, padding: '0 10px' }}>
              <Col>
                <Button
                  type="primary"
                  icon={<ArrowLeftOutlined />}
                  onClick={() => navigate('/AezopBlog')}
                >
                  Back to Blog
                </Button>
              </Col>
              <Col>
                <Space size="large" wrap>
                  <Text type="secondary">
                    <CalendarOutlined style={{ marginRight: 8 }} />
                    {formatDate(post.published_at)}
                  </Text>
                  {post.category && <Tag color="blue">{post.category.name}</Tag>}
                </Space>
              </Col>
            </Row>

            <Card
              cover={
                post.featured_image && (
                  <img
                    src={post.featured_image}
                    alt={post.title}
                    style={{
                      width: '100%',
                      height: 'auto',
                    }}
                  />
                )
              }
            >
              <Title level={1} style={{ marginBottom: 24 }}>{post.title}</Title>

              {post.excerpt && (
                <Paragraph
                  style={{
                    fontSize: '1.1em',
                    fontStyle: 'italic',
                    color: '#555',
                    marginBottom: 32,
                    padding: 20,
                    backgroundColor: '#fafafa',
                    borderLeft: '4px solid #1890ff',
                    borderRadius: 4,
                  }}
                >
                  {stripHtml(post.excerpt)}
                </Paragraph>
              )}

              <Typography>
                <div
                  style={{ lineHeight: 1.8, fontSize: 16 }}
                  dangerouslySetInnerHTML={{ __html: post.body }}
                />
              </Typography>
            </Card>
          </Col>
        </Row>
      </Content>
      <Footer />
    </Layout>
  );
};

export default BlogPost;