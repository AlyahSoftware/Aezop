import React, { useState, useEffect, useRef } from 'react';
import { 
  Layout, Card, Row, Col, Typography, Button, List, Avatar, Tag, Divider, 
  Tabs, Progress, Statistic, Space, Badge, Modal, Rate, Input, Select, message
} from 'antd';
import { 
  BookOutlined, UserOutlined, CalendarOutlined, 
  StarOutlined, EyeOutlined, VideoCameraOutlined, CheckCircleOutlined,
  DownloadOutlined, FileTextOutlined, SearchOutlined, FilterOutlined,
  PlayCircleFilled, RocketFilled, GlobalOutlined, TrophyFilled
} from '@ant-design/icons';
import Lottie from 'lottie-react';
import axios from "../../../api/axiosConfig";
import AezopNavbar from '../AezopNavbar'; 

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;
const { Option } = Select;

const AezopAcademy = () => {
  const [activeTab, setActiveTab] = useState('courses');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseModalVisible, setCourseModalVisible] = useState(false);
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventModalVisible, setEventModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const lottieRef = useRef();

  // Use environment variable for API base URL
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://aezope.com';

  const courses = [
    {
      id: 1,
      title: 'Freelancing Fundamentals',
      level: 'Beginner',
      duration: '4 weeks',
      lessons: 12,
      students: 1245,
      rating: 4.8,
      reviews: 243,
      instructor: 'Maria Rodriguez',
      instructorInfo: 'Business Coach • 15+ years experience',
      price: 79,
      originalPrice: 129,
      image: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      objectives: [
        'Set up your freelance business correctly',
        'Find and attract your first clients',
        'Price your services competitively',
        'Manage projects and deliver on time'
      ]
    },
    {
      id: 2,
      title: 'Advanced Client Negotiation',
      level: 'Advanced',
      duration: '6 weeks',
      lessons: 18,
      students: 876,
      rating: 4.9,
      reviews: 156,
      instructor: 'James Wilson',
      instructorInfo: 'Negotiation Expert • Former agency owner',
      price: 99,
      originalPrice: 149,
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      objectives: [
        'Master advanced negotiation techniques',
        'Handle difficult client situations',
        'Increase your rates confidently',
        'Create win-win agreements'
      ]
    },
    {
      id: 3,
      title: 'Building Your Personal Brand',
      level: 'Intermediate',
      duration: '5 weeks',
      lessons: 15,
      students: 1567,
      rating: 4.7,
      reviews: 287,
      instructor: 'Sophia Kim',
      instructorInfo: 'Brand Strategist • Personal branding expert',
      price: 89,
      originalPrice: 139,
      image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      objectives: [
        'Develop a compelling personal brand',
        'Create a professional portfolio',
        'Leverage social media effectively',
        'Establish yourself as an industry expert'
      ]
    }
  ];

  const resources = [
    {
      title: 'Freelancer Pricing Guide',
      type: 'Ebook',
      downloads: 2453,
      image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      description: 'Comprehensive guide to pricing your services competitively and profitably.'
    },
    {
      title: 'Contract Templates Bundle',
      type: 'Templates',
      downloads: 1876,
      image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      description: 'Professionally drafted contract templates for various freelance scenarios.'
    }
  ];

  const learningPaths = [
    {
      title: 'Beginner to Pro Freelancer',
      target: 'Freelancers',
      courses: 5,
      duration: '22 hours',
      progress: 0,
      image: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      description: 'Complete path to go from beginner to professional freelancer'
    },
    {
      title: 'Specialization Mastery',
      target: 'Freelancers',
      courses: 3,
      duration: '18 hours',
      progress: 35,
      image: 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      description: 'Deep dive into specialized skills and niche mastery'
    }
  ];

  const instructors = [
    {
      name: 'Maria Rodriguez',
      specialty: 'Business Strategy',
      courses: 8,
      students: 5243,
      rating: 4.9,
      image: 'https://i.pravatar.cc/150?u=maria',
      bio: '15+ years helping freelancers build sustainable businesses'
    },
    {
      name: 'James Wilson',
      specialty: 'Negotiation',
      courses: 5,
      students: 3127,
      rating: 4.8,
      image: 'https://i.pravatar.cc/150?u=james',
      bio: 'Negotiation expert and former agency owner'
    }
  ];

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/community/events');
      const eventData = response.data.data || response.data;
      console.log('Fetched events:', eventData); // Debug: Inspect event data
      setEvents(eventData);
    } catch (error) {
      console.error('Fetch events error:', error.response?.data);
      message.error(error.response?.data?.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const showCourseDetails = (course) => {
    setSelectedCourse(course);
    setCourseModalVisible(true);
  };

  const showEventDetails = (event) => {
    setSelectedEvent(event);
    setEventModalVisible(true);
  };

  const handleImageError = (e) => {
    e.target.src = 'https://via.placeholder.com/300x160'; // Fallback on image load failure
  };

  // Placeholder animation data (unchanged)
  const placeholderAnimation = {
    v: "5.9.1",
    fr: 60,
    ip: 0,
    op: 90,
    w: 600,
    h: 400,
    nm: "Education Animation",
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: "Shape Layer 1",
        td: 1,
        sr: 1,
        ks: {
          o: { a: 0, k: 100, ix: 11 },
          r: { a: 0, k: 0, ix: 10 },
          p: { a: 0, k: [300, 200, 0], ix: 2 },
          a: { a: 0, k: [0, 0, 0], ix: 1 },
          s: { a: 0, k: [100, 100, 100], ix: 6 }
        },
        ao: 0,
        shapes: [
          {
            ty: "gr",
            it: [
              {
                ty: "rc",
                d: 1,
                s: { a: 0, k: [180, 180], ix: 2 },
                p: { a: 0, k: [0, 0], ix: 3 },
                r: { a: 0, k: 0, ix: 4 }
              },
              {
                ty: "st",
                c: { a: 0, k: [0.07, 0.59, 0.95, 1], ix: 3 },
                o: { a: 0, k: 100, ix: 4 },
                w: { a: 0, k: 8, ix: 5 }
              },
              {
                ty: "tr",
                o: { a: 0, k: 100, ix: 6 },
                p: { a: 0, k: [0, 0], ix: 7 },
                a: { a: 0, k: [0, 0], ix: 8 },
                s: { a: 0, k: [100, 100], ix: 9 },
                r: { a: 0, k: 0, ix: 10 }
              }
            ],
            nm: "Rounded Rectangle 1"
          }
        ],
        ip: 0,
        op: 90,
        st: 0,
        bm: 0
      }
    ],
    markers: []
  };

  return (
    <Layout>
      <AezopNavbar />
      {/* Hero Section (unchanged) */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        color: 'white', 
        padding: '80px 0 60px',
        marginBottom: '48px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-100px',
          right: '-100px',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          zIndex: 0
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '-150px',
          left: '-150px',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.05)',
          zIndex: 0
        }}></div>
        
        <Content style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', position: 'relative', zIndex: 1 }}>
          <Row gutter={[24, 24]} align="middle">
            <Col xs={24} md={12}>
              <div style={{ marginBottom: '16px' }}>
                <Tag style={{ 
                  background: 'rgba(255, 255, 255, 0.2)', 
                  border: 'none', 
                  color: 'white', 
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  marginBottom: '16px'
                }}>
                  <RocketFilled /> Transform Your Career
                </Tag>
              </div>
              
              <Title level={1} style={{ 
                color: 'white', 
                marginBottom: '16px',
                fontSize: 'clamp(2rem, 5vw, 3.5rem)',
                fontWeight: 700,
                lineHeight: 1.2
              }}>
                Master the Skills That
                <span style={{ 
                  background: 'linear-gradient(120deg, #a8ff78, #78ffd6)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  display: 'block'
                }}>Define Your Success</span>
              </Title>
              
              <Paragraph style={{ 
                fontSize: '18px', 
                color: 'rgba(255, 255, 255, 0.9)', 
                marginBottom: '32px',
                maxWidth: '90%'
              }}>
                Join thousands of freelancers and clients mastering in-demand skills with our expert-led courses and hands-on learning approach.
              </Paragraph>
              
              <Space size="middle" style={{ marginBottom: '24px' }}>
                <Button 
                  type="primary" 
                  size="large" 
                  icon={<PlayCircleFilled />}
                  style={{
                    height: '50px',
                    padding: '0 24px',
                    fontSize: '16px',
                    borderRadius: '8px',
                    background: 'linear-gradient(90deg, #ff6b6b, #ff8e53)',
                    border: 'none',
                    boxShadow: '0 4px 14px rgba(255, 107, 107, 0.4)'
                  }}
                >
                  Explore Courses
                </Button>
                <Button 
                  size="large" 
                  style={{ 
                    background: 'rgba(255, 255, 255, 0.15)', 
                    color: 'white', 
                    border: 'none',
                    height: '50px',
                    padding: '0 24px',
                    fontSize: '16px',
                    borderRadius: '8px',
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <UserOutlined /> For Instructors
                </Button>
              </Space>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <TrophyFilled style={{ color: '#ffd93b', fontSize: '20px', marginRight: '8px' }} />
                  <Text style={{ color: 'white' }}>Industry Expert Instructors</Text>
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <GlobalOutlined style={{ color: '#6cdfef', fontSize: '20px', marginRight: '8px' }} />
                  <Text style={{ color: 'white' }}>Learn at Your Own Pace</Text>
                </div>
              </div>
            </Col>
            
            <Col xs={24} md={12}>
              <div style={{ 
                background: 'rgba(255, 255, 255, 0.1)', 
                borderRadius: '20px', 
                padding: '24px',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{ 
                  height: '280px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  marginBottom: '20px'
                }}>
                  <Lottie
                    lottieRef={lottieRef}
                    animationData={placeholderAnimation}
                    loop={true}
                    autoplay={true}
                    style={{ height: '100%' }}
                  />
                </div>
                
                <Row gutter={[16, 16]}>
                  <Col xs={12}>
                    <Statistic
                      value={12457}
                      valueStyle={{ color: 'white', fontSize: '24px', fontWeight: 'bold' }}
                      title={<span style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px' }}>Students Enrolled</span>}
                    />
                  </Col>
                  <Col xs={12}>
                    <Statistic
                      value={87}
                      valueStyle={{ color: 'white', fontSize: '24px', fontWeight: 'bold' }}
                      title={<span style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px' }}>Courses</span>}
                    />
                  </Col>
                  <Col xs={12}>
                    <Statistic
                      value={34}
                      valueStyle={{ color: 'white', fontSize: '24px', fontWeight: 'bold' }}
                      title={<span style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px' }}>Instructors</span>}
                    />
                  </Col>
                  <Col xs={12}>
                    <Statistic
                      value={4.8}
                      precision={1}
                      valueStyle={{ color: 'white', fontSize: '24px', fontWeight: 'bold' }}
                      prefix={<StarOutlined style={{ color: '#ffd93b' }} />}
                      title={<span style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px' }}>Average Rating</span>}
                    />
                  </Col>
                </Row>
              </div>
            </Col>
          </Row>
        </Content>
      </div>

      <Content style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px 48px' }}>
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          size="large"
          items={[
            {
              key: 'courses',
              label: 'Courses',
              children: (
                <>
                  <div style={{ marginBottom: '24px' }}>
                    <Space>
                      <Input prefix={<SearchOutlined />} placeholder="Search courses..." style={{ width: 300 }} />
                      <Select defaultValue="all" style={{ width: 150 }}>
                        <Option value="all">All Levels</Option>
                        <Option value="beginner">Beginner</Option>
                        <Option value="intermediate">Intermediate</Option>
                        <Option value="advanced">Advanced</Option>
                      </Select>
                      <Select defaultValue="popular" style={{ width: 150 }}>
                        <Option value="popular">Most Popular</Option>
                        <Option value="newest">Newest</Option>
                        <Option value="highest-rated">Highest Rated</Option>
                      </Select>
                      <Button icon={<FilterOutlined />}>Filters</Button>
                    </Space>
                  </div>

                  <Row gutter={[24, 24]}>
                    {courses.map((course) => (
                      <Col xs={24} sm={12} lg={8} key={course.id}>
                        <Card 
                          hoverable
                          cover={
                            <div style={{ position: 'relative' }}>
                              <img 
                                alt={course.title} 
                                src={course.image} 
                                height="160" 
                                style={{ objectFit: 'cover', width: '100%' }} 
                              />
                              <div style={{
                                position: 'absolute',
                                top: '12px',
                                right: '12px',
                                background: 'rgba(0, 0, 0, 0.7)', 
                                color: 'white',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '12px'
                              }}>
                                {course.level}
                              </div>
                            </div>
                          }
                          actions={[
                            <Button type="primary" onClick={() => showCourseDetails(course)}>
                              Enroll Now
                            </Button>,
                            <Button>
                              <EyeOutlined /> Preview
                            </Button>
                          ]}
                        >
                          <Card.Meta
                            title={course.title}
                            description={
                              <div>
                                <div style={{ marginBottom: '8px' }}>
                                  <Rate disabled defaultValue={course.rating} style={{ fontSize: '14px' }} />
                                  <span style={{ marginLeft: '8px' }}>{course.rating} ({course.reviews} reviews)</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                  <span><VideoCameraOutlined /> {course.lessons} lessons</span>
                                  <span><CalendarOutlined /> {course.duration}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <Text delete type="secondary">${course.originalPrice}</Text>
                                    <Text strong style={{ fontSize: '18px', marginLeft: '8px' }}>${course.price}</Text>
                                  </div>
                                  <Badge count={`${course.students} students`} style={{ backgroundColor: '#52c41a' }} />
                                </div>
                              </div>
                            }
                          />
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </>
              )
            },
            {
              key: 'paths',
              label: 'Learning Paths',
              children: (
                <Row gutter={[24, 24]}>
                  {learningPaths.map((path, index) => (
                    <Col xs={24} md={12} key={index}>
                      <Card 
                        cover={
                          <img 
                            alt={path.title} 
                            src={path.image} 
                            height="160" 
                            style={{ objectFit: 'cover' }} 
                          />
                        }
                      >
                        <Card.Meta
                          title={
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span>{path.title}</span>
                              <Tag color={path.target === 'Freelancers' ? 'blue' : 'green'}>{path.target}</Tag>
                            </div>
                          }
                          description={
                            <div>
                              <Paragraph>{path.description}</Paragraph>
                              <div style={{ marginBottom: '16px' }}>
                                <Text strong>{path.courses} courses</Text> • <Text>{path.duration}</Text>
                              </div>
                              {path.progress > 0 ? (
                                <>
                                  <Progress percent={path.progress} status={path.progress === 100 ? 'success' : 'active'} />
                                  <div style={{ marginTop: '16px' }}>
                                    <Button type={path.progress === 100 ? 'default' : 'primary'}>
                                      {path.progress === 100 ? 'View Certificate' : 'Continue Learning'}
                                    </Button>
                                  </div>
                                </>
                              ) : (
                                <Button type="primary">Start Learning Path</Button>
                              )}
                            </div>
                          }
                        />
                      </Card>
                    </Col>
                  ))}
                </Row>
              )
            },
            {
              key: 'resources',
              label: 'Resources',
              children: (
                <Row gutter={[24, 24]}>
                  {resources.map((resource, index) => (
                    <Col xs={24} sm={12} key={index}>
                      <Card>
                        <List.Item
                          actions={[<Button type="link" icon={<DownloadOutlined />}>Download</Button>]}
                        >
                          <List.Item.Meta
                            avatar={
                              <Avatar 
                                src={resource.image} 
                                shape="square" 
                                size={64} 
                                icon={<FileTextOutlined />} 
                              />
                            }
                            title={resource.title}
                            description={
                              <div>
                                <Tag>{resource.type}</Tag>
                                <div>{resource.description}</div>
                                <div style={{ marginTop: '8px' }}>
                                  <Text type="secondary">{resource.downloads} downloads</Text>
                                </div>
                              </div>
                            }
                          />
                        </List.Item>
                      </Card>
                    </Col>
                  ))}
                </Row>
              )
            },
            {
              key: 'instructors',
              label: 'Instructors',
              children: (
                <Row gutter={[24, 24]}>
                  {instructors.map((instructor, index) => (
                    <Col xs={24} sm={12} md={8} lg={6} key={index}>
                      <Card 
                        hoverable
                        cover={
                          <img 
                            alt={instructor.name} 
                            src={instructor.image} 
                            height="160" 
                            style={{ objectFit: 'cover' }} 
                          />
                        }
                        actions={[
                          <Button type="link">View Profile</Button>,
                          <Button type="link">Message</Button>
                        ]}
                      >
                        <Card.Meta
                          title={instructor.name}
                          description={
                            <div>
                              <div>{instructor.specialty}</div>
                              <div style={{ marginTop: '8px' }}>
                                <Rate disabled defaultValue={instructor.rating} style={{ fontSize: '14px' }} />
                                <span style={{ marginLeft: '8px' }}>{instructor.rating}</span>
                              </div>
                              <div>
                                <Text type="secondary">{instructor.courses} courses • {instructor.students} students</Text>
                              </div>
                            </div>
                          }
                        />
                      </Card>
                    </Col>
                  ))}
                </Row>
              )
            },
            {
              key: 'events',
              label: 'Events',
              children: (
                <>
                  <div style={{ marginBottom: '24px' }}>
                    <Space>
                      <Input prefix={<SearchOutlined />} placeholder="Search events..." style={{ width: 300 }} />
                      <Button icon={<FilterOutlined />}>Filters</Button>
                    </Space>
                  </div>
                  <Row gutter={[24, 24]}>
                    {events.map((event) => (
                      <Col xs={24} sm={12} lg={8} key={event.id}>
                        <Card 
                          hoverable
                          cover={
                            <div style={{ position: 'relative' }}>
                              <img 
                                alt={event.title} 
                                src={event.image ? `${API_BASE_URL}/storage/${event.image}` : 'https://via.placeholder.com/300x160'} 
                                height="160" 
                                style={{ objectFit: 'cover', width: '100%' }} 
                                onError={handleImageError}
                              />
                            </div>
                          }
                          actions={[
                            <Button type="primary" onClick={() => showEventDetails(event)}>
                              View Details
                            </Button>
                          ]}
                        >
                          <Card.Meta
                            title={event.title}
                            description={
                              <div>
                                <div style={{ marginBottom: '8px' }}>
                                  <span><CalendarOutlined /> {event.date} at {event.time}</span>
                                </div>
                                <div style={{ marginBottom: '8px' }}>
                                  <span><UserOutlined /> {event.participants_count} participants</span>
                                </div>
                                <Paragraph ellipsis={{ rows: 2 }}>{event.description}</Paragraph>
                              </div>
                            }
                          />
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </>
              )
            }
          ]}
        />

        {/* Course Detail Modal (unchanged) */}
        <Modal
          title={selectedCourse?.title}
          open={courseModalVisible}
          onCancel={() => setCourseModalVisible(false)}
          footer={null}
          width={800}
        >
          {selectedCourse && (
            <div>
              <img 
                src={selectedCourse.image} 
                alt={selectedCourse.title}
                style={{ width: '100%', borderRadius: '8px', marginBottom: '16px' }}
              />
              
              <Row gutter={[16, 16]}>
                <Col xs={24} md={12}>
                  <div style={{ marginBottom: '16px' }}>
                    <Text strong>Instructor: </Text>
                    <Text>{selectedCourse.instructor}</Text>
                    <div>{selectedCourse.instructorInfo}</div>
                  </div>
                  
                  <div style={{ marginBottom: '16px' }}>
                    <Rate disabled defaultValue={selectedCourse.rating} />
                    <span style={{ marginLeft: '8px' }}>{selectedCourse.rating} ({selectedCourse.reviews} reviews)</span>
                  </div>
                  
                  <div style={{ marginBottom: '16px' }}>
                    <Space>
                      <span><VideoCameraOutlined /> {selectedCourse.lessons} lessons</span>
                      <span><CalendarOutlined /> {selectedCourse.duration}</span>
                      <span><UserOutlined /> {selectedCourse.students} students</span>
                    </Space>
                  </div>
                  
                  <div style={{ marginBottom: '16px' }}>
                    <Text strong>Level: </Text>
                    <Tag color="blue">{selectedCourse.level}</Tag>
                  </div>
                </Col>
                
                <Col xs={24} md={12}>
                  <Card>
                    <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                      <Text delete type="secondary" style={{ fontSize: '16px' }}>${selectedCourse.originalPrice}</Text>
                      <Title level={3} style={{ margin: '8px 0' }}>${selectedCourse.price}</Title>
                    </div>
                    
                    <Button type="primary" size="large" block style={{ marginBottom: '8px' }}>
                      Enroll Now
                    </Button>
                    
                    <Button block style={{ marginBottom: '16px' }}>
                      Add to Wishlist
                    </Button>
                    
                    <div style={{ fontSize: '12px', textAlign: 'center' }}>
                      <div>30-day money-back guarantee</div>
                      <div>Full lifetime access</div>
                    </div>
                  </Card>
                </Col>
              </Row>
              
              <Divider />
              
              <Title level={4}>What you'll learn</Title>
              <Row gutter={[16, 8]}>
                {selectedCourse.objectives.map((objective, index) => (
                  <Col xs={24} sm={12} key={index}>
                    <div><CheckCircleOutlined style={{ color: '#52c41a', marginRight: '8px' }} /> {objective}</div>
                  </Col>
                ))}
              </Row>
            </div>
          )}
        </Modal>

        {/* Event Detail Modal */}
        <Modal
          title={selectedEvent?.title}
          open={eventModalVisible}
          onCancel={() => setEventModalVisible(false)}
          footer={[<Button key="back" onClick={() => setEventModalVisible(false)} className="rounded-md">Close</Button>]}
          width={600}
          centered
        >
          {selectedEvent && (
            <div>
              {selectedEvent.image ? (
                <img 
                  src={`${API_BASE_URL}/storage/${selectedEvent.image}`} 
                  alt={selectedEvent.title} 
                  style={{ width: '100%', borderRadius: '8px', marginBottom: '16px' }} 
                  onError={handleImageError}
                />
              ) : (
                <div style={{ textAlign: 'center', marginBottom: '16px', color: '#888' }}>
                  No Image Available
                </div>
              )}
              <h3 className="text-lg font-medium">{selectedEvent.title}</h3>
              <p><strong>Date:</strong> {selectedEvent.date} at {selectedEvent.time}</p>
              <p><strong>Participants:</strong> {selectedEvent.participants_count}</p>
              <p>{selectedEvent.description}</p>
            </div>
          )}
        </Modal>
      </Content>
    </Layout>
  );
};

export default AezopAcademy;