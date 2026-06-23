import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layout, Card, Row, Col, Typography, Button, List, Avatar, Tag,
  Form, Input, Tabs, Statistic, Space, Collapse, Modal, Select, message, Popover, Tooltip
} from 'antd';
import {
  MessageOutlined, UserOutlined, CalendarOutlined, TeamOutlined,
  RocketOutlined, EyeOutlined, LikeOutlined, SearchOutlined, FilterOutlined,
  ShareAltOutlined, TwitterOutlined, FacebookOutlined, LinkedinOutlined, LinkOutlined,
  WhatsAppOutlined, XOutlined, LikeFilled
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import AezopNavbar from '../AezopNavbar';
import axios from '../../../api/axiosConfig';

const { Title, Paragraph, Text } = Typography;
const { Content } = Layout;
const { TextArea } = Input;
const { Panel } = Collapse;

// Custom Telegram Icon Component
const TelegramIcon = (props) => (
  <svg {...props} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '1em', height: '1em' }}>
    <path d="M41.412 7.512a2.228 2.228 0 0 0-1.92-1.044c-2.424-.1-29.076 11.028-29.076 11.028s-1.884.72-1.884 2.184c0 1.464 1.884 2.184 1.884 2.184l6.084 2.16 3.108 9.912s.492 1.632 1.5.636c1.008-1 6.84-6.42 6.84-6.42s.756-.636.156-1.236c-.6-.6-4.572-4.188-4.572-4.188l13.632-8.484c.6-.36.756-.84.228-1.224z" fill="currentColor"></path>
  </svg>
);

const AezopCommunity = () => {
  const [activeTab, setActiveTab] = useState('discussions');
  const [joinModalVisible, setJoinModalVisible] = useState(false);
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [posts, setPosts] = useState([]);
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [joinLoading, setJoinLoading] = useState(false);
  const [sortOption, setSortOption] = useState('newest');
  const [memberCount, setMemberCount] = useState(0);
  const [eventDetailVisible, setEventDetailVisible] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [sessionLikedPosts, setSessionLikedPosts] = useState(new Set());
  const [form] = Form.useForm();
  const [joinForm] = Form.useForm();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCommunityData();
    checkUserAuth();
  }, []);

  const checkUserAuth = async () => {
    try {
      const response = await axios.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      console.log('User is not authenticated. Viewing as guest.');
    }
  };

  const fetchCommunityData = async () => {
    setLoading(true);
    try {
      const [postsRes, eventsRes, categoriesRes, memberCountRes] = await Promise.all([
        axios.get('/community/posts'),
        axios.get('/community/events'),
        axios.get('/community/catagorys'),
        axios.get('/community/member-count')
      ]);
      setPosts(postsRes.data.map(post => ({
        ...post,
        comments: post.comments || [],
        likes_count: post.likes_count || 0,
        liked_by_user: post.liked_by_user || false
      })));
      const likedPosts = new Set(
        postsRes.data.filter(p => p.liked_by_user).map(p => p.id)
      );
      setSessionLikedPosts(likedPosts);
      setEvents(eventsRes.data);
      setCategories(categoriesRes.data);
      setMemberCount(memberCountRes.data.count);
    } catch (error) {
      message.error('Failed to load community data');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSubmit = async (values) => {
    setJoinLoading(true);
    try {
      const response = await axios.post('/community/join', values);
      message.success(response.data.message || 'Successfully joined!');
      setJoinModalVisible(false);
      joinForm.resetFields();
      fetchCommunityData();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to submit request');
    } finally {
      setJoinLoading(false);
    }
  };

  const handlePostSubmit = async (values) => {
    try {
      await axios.post('/community/posts', values);
      message.success('Post created successfully, awaiting approval');
      form.resetFields();
      fetchCommunityData();
    } catch (error) {
      message.error('Failed to create post');
    }
  };

  const handleLike = async (postId) => {
    if (!user && !sessionLikedPosts.has(postId)) {
      message.info('Please login to like posts');
      return;
    }

    const originalPosts = [...posts];
    const isAlreadyLiked = sessionLikedPosts.has(postId);

    const updatedPosts = posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          likes_count: isAlreadyLiked ? post.likes_count - 1 : post.likes_count + 1,
          liked_by_user: !isAlreadyLiked
        };
      }
      return post;
    });
    setPosts(updatedPosts);

    const newLikedPosts = new Set(sessionLikedPosts);
    isAlreadyLiked ? newLikedPosts.delete(postId) : newLikedPosts.add(postId);
    setSessionLikedPosts(newLikedPosts);

    try {
      const response = await axios.post(`/community/posts/${postId}/like`, { guest: !user });
      setPosts(prevPosts => prevPosts.map(post => 
        post.id === postId ? { 
          ...post, 
          likes_count: response.data.likes_count,
          liked_by_user: !isAlreadyLiked
        } : post
      ));
    } catch (error) {
      message.error('Failed to update like status');
      setPosts(originalPosts);
      setSessionLikedPosts(new Set(originalPosts.filter(p => p.liked_by_user).map(p => p.id)));
    }
  };

  const handleAddToGoogleCalendar = (event) => {
    const startDate = new Date(event.date + 'T' + event.time);
    const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
    const formatDate = (date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };
    const googleCalendarUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${formatDate(startDate)}/${formatDate(endDate)}&details=${encodeURIComponent(event.description)}&location=${encodeURIComponent(event.location || 'Online')}`;
    window.open(googleCalendarUrl, '_blank');
    message.success('Opening Google Calendar');
  };

  const handleCopyLink = () => {
    const eventUrl = `${window.location.origin}/community/events/${selectedEvent?.id}`;
    navigator.clipboard.writeText(eventUrl)
      .then(() => message.success('Link copied to clipboard!'))
      .catch(() => message.error('Failed to copy link'));
  };

  const handleViewDetails = async (event) => {
    try {
      const response = await axios.get(`/community/events/${event.id}`);
      setSelectedEvent(response.data);
      setEventDetailVisible(true);
    } catch (error) {
      message.error('Failed to load event details');
    }
  };

  const handleShare = (event) => {
    setSelectedEvent(event);
    setShareModalVisible(true);
  };

  const communityStats = [
    { value: memberCount, label: 'Members' },
    { value: posts.length, label: 'Events Shared' },
    { value: events.length, label: 'Active Discussions' },
    { value: 97, label: 'Countries Reached' }
  ];

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    return `/storage/${imagePath}`;
  };

  const handleImageError = (e) => {
    e.target.src = 'https://via.placeholder.com/160?text=No+Image';
  };

  const eventUrl = selectedEvent ? `${window.location.origin}/community/events/${selectedEvent.id}` : '';
  const eventTitle = selectedEvent ? selectedEvent.title : '';

  // Fallback for Tooltip if not available
  const SafeTooltip = Tooltip || (({ children }) => <>{children}</>);

  return (
    <Layout style={{ background: '#f8f9fa', minHeight: '100vh', paddingTop: '80px' }}>
      <AezopNavbar />
      <div
        style={{
          background: "linear-gradient(135deg, #1e3c72 0%, #736830ff 100%)",
          color: "white",
          padding: "80px 0",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-100px",
            left: "-100px",
            width: "300px",
            height: "300px",
            background: "rgba(255, 255, 255, 0.15)",
            borderRadius: "50%",
            filter: "blur(80px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-150px",
            right: "-150px",
            width: "400px",
            height: "400px",
            background: "rgba(255, 255, 255, 0.15)",
            borderRadius: "50%",
            filter: "blur(120px)",
          }}
        />
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px" }}>
          <Row gutter={[48, 48]} align="middle" justify="space-between">
            <Col xs={24} md={12}>
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
              >
                <Title
                  level={1}
                  style={{
                    color: "white",
                    marginBottom: "16px",
                    fontSize: "clamp(2rem, 5vw, 3.5rem)",
                    fontWeight: 700,
                    lineHeight: 1.2,
                  }}
                >
                  Welcome to <span style={{ color: "#ffd666" }}>Aezop Community</span>
                </Title>
                <Paragraph
                  style={{
                    fontSize: "clamp(1rem, 2vw, 1.25rem)",
                    color: "rgba(255, 255, 255, 0.9)",
                    marginBottom: "32px",
                    maxWidth: "90%",
                  }}
                >
                  Connect with freelancers and clients worldwide. Share your
                  journey, discover opportunities, and grow together in our
                  vibrant community.
                </Paragraph>
                <Space wrap>
                  <Button
                    type="primary"
                    size="large"
                    icon={<TeamOutlined />}
                    style={{
                      padding: "0 28px",
                      height: "48px",
                      fontWeight: 600,
                      borderRadius: "8px",
                    }}
                    onClick={() => setJoinModalVisible(true)}
                  >
                    Join Community
                  </Button>
                  <Button
                    size="large"
                    style={{
                      background: "rgba(255, 255, 255, 0.2)",
                      color: "white",
                      border: "1px solid rgba(255,255,255,0.4)",
                      padding: "0 28px",
                      height: "48px",
                      fontWeight: 500,
                      borderRadius: "8px",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    Learn More
                  </Button>
                </Space>
              </motion.div>
            </Col>
            <Col xs={24} md={12}>
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
              >
                <div
                  style={{
                    background: "rgba(255, 255, 255, 0.15)",
                    borderRadius: "16px",
                    padding: "32px",
                    backdropFilter: "blur(12px)",
                    boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
                  }}
                >
                  <Row gutter={[24, 24]}>
                    {communityStats.map((stat, index) => (
                      <Col xs={12} key={index}>
                        <Statistic
                          value={stat.value}
                          valueStyle={{
                            color: "white",
                            fontSize: "clamp(1.5rem, 3vw, 2rem)",
                            fontWeight: 700,
                          }}
                          title={
                            <span style={{ color: "rgba(255, 255, 255, 0.85)" }}>
                              {stat.label}
                            </span>
                          }
                        />
                      </Col>
                    ))}
                  </Row>
                </div>
              </motion.div>
            </Col>
          </Row>
        </div>
      </div>

      <Content style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px 48px' }}>
        <Card
          title="Featured Categories"
          style={{ marginBottom: '24px' }}
          extra={<Button type="link">View All Categories</Button>}
        >
          <Row gutter={[16, 16]}>
            {categories.map((category, index) => (
              <Col xs={24} sm={12} md={8} lg={6} key={index}>
                <Card
                  size="small"
                  hoverable
                  style={{ textAlign: 'center', height: '120px' }}
                >
                  <div style={{ fontSize: '24px', color: '#1890ff', marginBottom: '8px' }}>
                    <RocketOutlined />
                  </div>
                  <Text strong>{category.name}</Text>
                  <div>
                    <Text type="secondary">{category.posts_count} discussions</Text>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </Card>

        <Row gutter={[24, 24]}>
          <Col xs={24} lg={16}>
            <Tabs activeKey={activeTab} onChange={setActiveTab}>
              <Tabs.TabPane tab="Latest Discussions" key="discussions">
                <Card>
                  <Space style={{ marginBottom: '16px' }}>
                    <Input prefix={<SearchOutlined />} placeholder="Search discussions..." style={{ width: 250 }} />
                    <Select value={sortOption} onChange={setSortOption} style={{ width: 120 }}>
                      <Option value="newest">Newest</Option>
                      <Option value="popular">Popular</Option>
                      <Option value="trending">Trending</Option>
                    </Select>
                    <Button icon={<FilterOutlined />}>Filters</Button>
                  </Space>
                  <List
                    loading={loading}
                    itemLayout="vertical"
                    dataSource={posts}
                    renderItem={post => (
                      <List.Item
                        key={post.id}
                        actions={[
                          <span key="comments"><MessageOutlined /> {post.comments?.length || 0}</span>,
                          // Using SafeTooltip to handle cases where Tooltip might not be available
                          <SafeTooltip title={sessionLikedPosts.has(post.id) ? 'Unlike' : 'Like'} key="likes">
                            <Button
                              type="text"
                              icon={sessionLikedPosts.has(post.id) ? <LikeFilled style={{ color: '#1877F2' }} /> : <LikeOutlined />}
                              onClick={() => handleLike(post.id)}
                            >
                              {post.likes_count || 0} Like{post.likes_count !== 1 ? 's' : ''}
                            </Button>
                          </SafeTooltip>,
                          <span key="date"><CalendarOutlined /> {new Date(post.created_at).toLocaleDateString()}</span>,
                          <Button key="view" type="link" icon={<EyeOutlined />} onClick={() => navigate(`/Aezop-community/discussion/${post.id}`)}>View</Button>
                        ]}
                        extra={
                          post.tags && post.tags.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                              {post.tags.map(tag => <Tag color="blue" key={tag}>{tag}</Tag>)}
                            </div>
                          )
                        }
                      >
                        <List.Item.Meta
                          avatar={<Avatar src={post.member?.avatar} icon={<UserOutlined />} />}
                          title={<a href="#">{post.title}</a>}
                          description={
                            <div>
                              <div>By {post.member?.name || 'Guest'} • {post.member?.info || 'Community Member'}</div>
                              <Paragraph ellipsis={{ rows: 2 }}>{post.excerpt || post.content}</Paragraph>
                            </div>
                          }
                        />
                      </List.Item>
                    )}
                  />
                </Card>
              </Tabs.TabPane>

              <Tabs.TabPane tab="Upcoming Events" key="events">
                <Card>
                  <List
                    loading={loading}
                    grid={{ gutter: 16, column: 1 }}
                    dataSource={events}
                    renderItem={event => (
                      <List.Item key={event.id}>
                        <Card
                          cover={
                            event.image ? (
                              <img
                                alt={event.title}
                                src={getImageUrl(event.image)}
                                style={{ objectFit: 'cover', height: 160, borderRadius: '8px 8px 0 0' }}
                                onError={handleImageError}
                              />
                            ) : (
                              <img
                                alt="No Image"
                                src="https://via.placeholder.com/160?text=No+Image"
                                style={{ objectFit: 'cover', height: 160, borderRadius: '8px 8px 0 0' }}
                              />
                            )
                          }
                          actions={[
                            <Button
                              type="primary"
                              onClick={() => handleAddToGoogleCalendar(event)}
                            >
                              <CalendarOutlined /> Add to Calendar
                            </Button>,
                            <Button
                              onClick={() => handleViewDetails(event)}
                            >
                              <EyeOutlined /> View Details
                            </Button>,
                            <Button onClick={() => handleShare(event)}>
                              <ShareAltOutlined /> Share
                            </Button>
                          ]}
                        >
                          <Card.Meta
                            avatar={<Avatar icon={<CalendarOutlined />} />}
                            title={event.title}
                            description={
                              <div>
                                <div><CalendarOutlined /> {new Date(event.date).toLocaleDateString()} at {event.time}</div>
                                <div><UserOutlined /> {event.participants || 'TBD'} attending</div>
                                <div>{event.description}</div>
                              </div>
                            }
                          />
                        </Card>
                      </List.Item>
                    )}
                  />
                </Card>
              </Tabs.TabPane>
            </Tabs>
          </Col>

          <Col xs={24} lg={8}>
            <Card title="Start a Discussion" style={{ marginBottom: '24px' }}>
              <Form form={form} layout="vertical" onFinish={handlePostSubmit}>
                <Form.Item label="Title" name="title" rules={[{ required: true }]}>
                  <Input placeholder="What would you like to discuss?" />
                </Form.Item>
                <Form.Item label="Category" name="category_id" rules={[{ required: true }]}>
                  <Select placeholder="Select a category">
                    {categories.map(cat => <Option key={cat.id} value={cat.id}>{cat.name}</Option>)}
                  </Select>
                </Form.Item>
                <Form.Item label="Details" name="content" rules={[{ required: true }]}>
                  <TextArea rows={4} placeholder="Share your thoughts, questions, or experiences..." />
                </Form.Item>
                <Form.Item>
                  <Button type="primary" block htmlType="submit">Post to Community</Button>
                </Form.Item>
              </Form>
            </Card>

            <Card title="Community Leaders" style={{ marginBottom: '24px' }}>
              <List
                dataSource={[
                  { name: 'Alex Morgan', role: 'Top Contributor', posts: 142, avatar: 'https://i.pravatar.cc/150?u=alex' },
                  { name: 'Jessica Williams', role: 'Community Moderator', posts: 98, avatar: 'https://i.pravatar.cc/150?u=jessica' },
                  { name: 'David Kim', role: 'Industry Expert', posts: 76, avatar: 'https://i.pravatar.cc/150?u=david' }
                ]}
                renderItem={item => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={<Avatar src={item.avatar} />}
                      title={item.name}
                      description={<div>{item.role} • {item.posts} posts</div>}
                    />
                  </List.Item>
                )}
              />
            </Card>

            <Card title="Community Guidelines">
              <Collapse ghost>
                <Panel header="Be Respectful" key="1">
                  <Paragraph>
                    Treat all community members with respect and professionalism.
                    Personal attacks, harassment, and hate speech will not be tolerated.
                  </Paragraph>
                </Panel>
                <Panel header="No Self-Promotion" key="2">
                  <Paragraph>
                    This community is for discussion, not advertising.
                    Please keep self-promotion to a minimum and only in appropriate sections.
                  </Paragraph>
                </Panel>
                <Panel header="Provide Value" key="3">
                  <Paragraph>
                    Contribute meaningful content that helps others.
                    Avoid low-effort posts and ensure your contributions are relevant to the community.
                  </Paragraph>
                </Panel>
              </Collapse>
            </Card>
          </Col>
        </Row>
      </Content>

      <Modal
        title="Join Aezop Community"
        open={joinModalVisible}
        onCancel={() => setJoinModalVisible(false)}
        confirmLoading={joinLoading}
        onOk={() => {
          joinForm.validateFields().then(values => handleJoinSubmit(values));
        }}
        width={600}
      >
        <Paragraph>
          Become part of our growing community. Get access to exclusive discussions, events, and networking opportunities.
        </Paragraph>
        <Form form={joinForm} layout="vertical">
          <Form.Item label="Email Address" name="email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="Your email address" />
          </Form.Item>
          <Form.Item label="I am a" name="role" rules={[{ required: true }]}>
            <Select placeholder="Select your role">
              <Option value="freelancer">Freelancer</Option>
              <Option value="client">Client</Option>
              <Option value="both">Both</Option>
            </Select>
          </Form.Item>
          <Form.Item label="Areas of Interest" name="interests">
            <Select mode="multiple" placeholder="Select interests">
              <Option value="design">Design</Option>
              <Option value="development">Development</Option>
              <Option value="marketing">Marketing</Option>
              <Option value="writing">Writing</Option>
              <Option value="business">Business</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={
          <div style={{ textAlign: 'center', fontSize: '22px', fontWeight: 'bold' }}>
            Share with Friends
          </div>
        }
        open={shareModalVisible}
        onCancel={() => setShareModalVisible(false)}
        footer={null}
        width={400}
        centered
      >
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <Paragraph style={{ marginBottom: '25px', fontSize: '16px' }}>
            Aezop Community is more effective when you connect with friends!
          </Paragraph>
          <Title level={5} style={{ textAlign: 'left', marginBottom: '10px' }}>Share your link</Title>
          <Input
            value={eventUrl}
            readOnly
            addonAfter={
              <Button
                icon={<LinkOutlined />}
                onClick={handleCopyLink}
                type="text"
              />
            }
            style={{ marginBottom: '25px' }}
          />
          <Title level={5} style={{ textAlign: 'left', marginBottom: '15px' }}>Share to</Title>
          <Space size="large">
            <Button
              shape="circle"
              size="large"
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}`}
              target="_blank"
              style={{ backgroundColor: '#1877F2', border: 'none' }}
              icon={<FacebookOutlined style={{ color: 'white' }} />}
            />
            <Button
              shape="circle"
              size="large"
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(eventUrl)}&text=${encodeURIComponent(eventTitle)}`}
              target="_blank"
              style={{ backgroundColor: '#000000', border: 'none' }}
              icon={<XOutlined style={{ color: 'white' }} />}
            />
            <Button
              shape="circle"
              size="large"
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(eventTitle + " " + eventUrl)}`}
              target="_blank"
              style={{ backgroundColor: '#25D366', border: 'none' }}
              icon={<WhatsAppOutlined style={{ color: 'white' }} />}
            />
            <Button
              shape="circle"
              size="large"
              href={`https://t.me/share/url?url=${encodeURIComponent(eventUrl)}&text=${encodeURIComponent(eventTitle)}`}
              target="_blank"
              style={{ backgroundColor: '#2AABEE', border: 'none' }}
              icon={<TelegramIcon style={{ color: 'white' }} />}
            />
            <Button
              shape="circle"
              size="large"
              href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(eventUrl)}&title=${encodeURIComponent(eventTitle)}`}
              target="_blank"
              style={{ backgroundColor: '#0A66C2', border: 'none' }}
              icon={<LinkedinOutlined style={{ color: 'white' }} />}
            />
          </Space>
        </div>
      </Modal>

      <Modal
        title={selectedEvent?.title}
        open={eventDetailVisible}
        onCancel={() => setEventDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setEventDetailVisible(false)}>
            Close
          </Button>,
          <Button
            key="calendar"
            type="primary"
            onClick={() => handleAddToGoogleCalendar(selectedEvent)}
          >
            <CalendarOutlined /> Add to Calendar
          </Button>
        ]}
        width={600}
      >
        {selectedEvent && (
          <>
            {selectedEvent.image && (
              <img
                src={getImageUrl(selectedEvent.image)}
                alt={selectedEvent.title}
                style={{ width: '100%', borderRadius: '8px', marginBottom: '16px' }}
                onError={handleImageError}
              />
            )}
            <Paragraph>
              <strong>Date:</strong> {new Date(selectedEvent.date).toLocaleDateString()} at {selectedEvent.time}
            </Paragraph>
            <Paragraph>
              <strong>Participants:</strong> {selectedEvent.participants || 'TBD'}
            </Paragraph>
            <Paragraph>
              <strong>Location:</strong> {selectedEvent.location || 'Online'}
            </Paragraph>
            <Paragraph>
              <strong>Description:</strong> {selectedEvent.description}
            </Paragraph>
            {selectedEvent.additional_info && (
              <Paragraph>
                <strong>Additional Info:</strong> {selectedEvent.additional_info}
              </Paragraph>
            )}
          </>
        )}
      </Modal>
    </Layout>
  );
};

export default AezopCommunity;