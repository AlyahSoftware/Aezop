import React, { useState } from 'react';
import { 
  Layout, Card, Row, Col, Typography, Button, List, Avatar, Tag, Divider, 
  Tabs, Progress, Statistic, Space, Badge, Modal, Rate, Input, Select
} from 'antd';
import { 
  BookOutlined, UserOutlined, CalendarOutlined, 
  StarOutlined, EyeOutlined, VideoCameraOutlined, CheckCircleOutlined,
  DownloadOutlined, FileTextOutlined, SearchOutlined, FilterOutlined,
  PlayCircleFilled, RocketFilled, GlobalOutlined, TrophyFilled,
  ArrowRightOutlined, CheckOutlined
} from '@ant-design/icons';

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;
const { Option } = Select;

const AezopAcademy = () => {
  const [activeTab, setActiveTab] = useState('courses');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseModalVisible, setCourseModalVisible] = useState(false);

  const courses = [
   
  ];

  const resources = [
    
  ];

  const learningPaths = [
    
  ];

  const instructors = [
    
  ];

  const showCourseDetails = (course) => {
    setSelectedCourse(course);
    setCourseModalVisible(true);
  };

  return (
    <Layout style={{ background: '#f8f9fa', minHeight: '100vh' }}>
      {/* Enhanced Hero Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #276391 0%, #1a365d 100%)', 
        color: 'white', 
        padding: '80px 0 60px',
        marginBottom: '48px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative elements */}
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
          <Row gutter={[48, 24]} align="middle">
            <Col xs={24} md={12}>
              <div style={{ marginBottom: '16px' }}>
                <Tag style={{ 
                  background: 'rgba(255, 255, 255, 0.2)', 
                  border: 'none', 
                  color: 'white', 
                  padding: '8px 16px',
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
                    background: 'linear-gradient(90deg, #4299e1, #3182ce)',
                    border: 'none',
                    boxShadow: '0 4px 14px rgba(66, 153, 225, 0.4)'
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
                padding: '32px',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
                position: 'relative',
                overflow: 'hidden'
              }}>
                {/* Icon-based illustration */}
                <div style={{ 
                  height: '180px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  marginBottom: '20px',
                  color: 'rgba(255, 255, 255, 0.8)'
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <BookOutlined style={{ fontSize: '64px', marginBottom: '16px' }} />
                    <Title level={4} style={{ color: 'white', margin: 0 }}>Interactive Learning Experience</Title>
                  </div>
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

      {/* Main Content */}
      <Content style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px 48px' }}>
        <div style={{ marginBottom: '32px' }}>
          <Title level={2}>Expand Your Skills</Title>
          <Paragraph style={{ fontSize: '16px', color: '#64748b', maxWidth: '600px' }}>
            Discover courses, learning paths, and resources designed to help you succeed in your freelance career.
          </Paragraph>
        </div>

        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          size="large"
          items={[
            {
              key: 'courses',
              label: (
                <span>
                  <BookOutlined style={{ marginRight: '8px' }} />
                  Courses
                </span>
              ),
              children: (
                <>
                  <div style={{ marginBottom: '24px' }}>
                    <Row gutter={[16, 16]} align="middle">
                      <Col xs={24} sm={12} md={8}>
                        <Input 
                          prefix={<SearchOutlined />} 
                          placeholder="Search courses..." 
                          style={{ width: '100%' }} 
                        />
                      </Col>
                      <Col xs={12} sm={6} md={4}>
                        <Select defaultValue="all" style={{ width: '100%' }}>
                          <Option value="all">All Levels</Option>
                          <Option value="beginner">Beginner</Option>
                          <Option value="intermediate">Intermediate</Option>
                          <Option value="advanced">Advanced</Option>
                        </Select>
                      </Col>
                      <Col xs={12} sm={6} md={4}>
                        <Select defaultValue="popular" style={{ width: '100%' }}>
                          <Option value="popular">Most Popular</Option>
                          <Option value="newest">Newest</Option>
                          <Option value="highest-rated">Highest Rated</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={24} md={8} style={{ textAlign: { xs: 'left', md: 'right' } }}>
                        <Button icon={<FilterOutlined />}>Filters</Button>
                      </Col>
                    </Row>
                  </div>

                  <Row gutter={[24, 24]}>
                    {courses.map((course) => (
                      <Col xs={24} sm={12} lg={8} key={course.id}>
                        <Card 
                          hoverable
                          style={{ height: '100%', borderRadius: '12px', overflow: 'hidden' }}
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
                                fontSize: '12px',
                                fontWeight: '500'
                              }}>
                                {course.level}
                              </div>
                            </div>
                          }
                          actions={[
                            <Button 
                              type="primary" 
                              onClick={() => showCourseDetails(course)}
                              style={{ borderRadius: '6px' }}
                            >
                              Enroll Now
                            </Button>,
                            <Button style={{ borderRadius: '6px' }}>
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
                                  <span style={{ marginLeft: '8px', color: '#64748b' }}>{course.rating} ({course.reviews} reviews)</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#64748b' }}>
                                  <span><VideoCameraOutlined /> {course.lessons} lessons</span>
                                  <span><CalendarOutlined /> {course.duration}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                                  <div>
                                    <Text delete type="secondary" style={{ fontSize: '14px' }}>${course.originalPrice}</Text>
                                    <Text strong style={{ fontSize: '18px', marginLeft: '8px', color: '#1e40af' }}>${course.price}</Text>
                                  </div>
                                  <Badge 
                                    count={`${course.students} students`} 
                                    style={{ 
                                      backgroundColor: 'rgba(34, 197, 94, 0.1)', 
                                      color: '#166534',
                                      padding: '4px 8px',
                                      fontWeight: '500'
                                    }} 
                                  />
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
              label: (
                <span>
                  <RocketFilled style={{ marginRight: '8px' }} />
                  Learning Paths
                </span>
              ),
              children: (
                <Row gutter={[24, 24]}>
                  {learningPaths.map((path, index) => (
                    <Col xs={24} md={12} key={index}>
                      <Card 
                        style={{ borderRadius: '12px', overflow: 'hidden' }}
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
                              <Paragraph style={{ color: '#64748b' }}>{path.description}</Paragraph>
                              <div style={{ marginBottom: '16px' }}>
                                <Text strong>{path.courses} courses</Text> • <Text>{path.duration}</Text>
                              </div>
                              {path.progress > 0 ? (
                                <>
                                  <Progress 
                                    percent={path.progress} 
                                    status={path.progress === 100 ? 'success' : 'active'} 
                                    style={{ marginBottom: '16px' }}
                                  />
                                  <div>
                                    <Button 
                                      type={path.progress === 100 ? 'default' : 'primary'}
                                      style={{ borderRadius: '6px' }}
                                    >
                                      {path.progress === 100 ? 'View Certificate' : 'Continue Learning'}
                                      <ArrowRightOutlined />
                                    </Button>
                                  </div>
                                </>
                              ) : (
                                <Button type="primary" style={{ borderRadius: '6px' }}>
                                  Start Learning Path
                                </Button>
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
              label: (
                <span>
                  <FileTextOutlined style={{ marginRight: '8px' }} />
                  Resources
                </span>
              ),
              children: (
                <Row gutter={[24, 24]}>
                  {resources.map((resource, index) => (
                    <Col xs={24} sm={12} key={index}>
                      <Card style={{ borderRadius: '12px' }}>
                        <List.Item
                          actions={[
                            <Button 
                              type="primary" 
                              icon={<DownloadOutlined />}
                              style={{ borderRadius: '6px' }}
                            >
                              Download
                            </Button>
                          ]}
                        >
                          <List.Item.Meta
                            avatar={
                              <Avatar 
                                src={resource.image} 
                                shape="square" 
                                size={64} 
                                icon={<FileTextOutlined />} 
                                style={{ borderRadius: '8px' }}
                              />
                            }
                            title={resource.title}
                            description={
                              <div>
                                <Tag style={{ borderRadius: '4px', marginBottom: '8px' }}>{resource.type}</Tag>
                                <div style={{ color: '#64748b' }}>{resource.description}</div>
                                <div style={{ marginTop: '8px' }}>
                                  <Text type="secondary">{resource.downloads.toLocaleString()} downloads</Text>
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
              label: (
                <span>
                  <UserOutlined style={{ marginRight: '8px' }} />
                  Instructors
                </span>
              ),
              children: (
                <Row gutter={[24, 24]}>
                  {instructors.map((instructor, index) => (
                    <Col xs={24} sm={12} md={8} key={index}>
                      <Card 
                        hoverable
                        style={{ borderRadius: '12px', textAlign: 'center' }}
                        cover={
                          <div style={{ padding: '24px 24px 0' }}>
                            <Avatar 
                              size={120} 
                              src={instructor.image} 
                              style={{ border: '4px solid #fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                            />
                          </div>
                        }
                        actions={[
                          <Button type="link" style={{ borderRadius: '6px' }}>View Profile</Button>,
                          <Button type="link" style={{ borderRadius: '6px' }}>Message</Button>
                        ]}
                      >
                        <Card.Meta
                          title={instructor.name}
                          description={
                            <div>
                              <div style={{ color: '#4299e1', fontWeight: '500', marginBottom: '8px' }}>{instructor.specialty}</div>
                              <div style={{ marginBottom: '8px' }}>
                                <Rate disabled defaultValue={instructor.rating} style={{ fontSize: '14px' }} />
                                <span style={{ marginLeft: '8px', color: '#64748b' }}>{instructor.rating}</span>
                              </div>
                              <div style={{ color: '#64748b' }}>
                                {instructor.courses} courses • {instructor.students.toLocaleString()} students
                              </div>
                              <div style={{ marginTop: '12px', color: '#94a3b8', fontSize: '14px' }}>
                                {instructor.bio}
                              </div>
                            </div>
                          }
                        />
                      </Card>
                    </Col>
                  ))}
                </Row>
              )
            }
          ]}
        />

        {/* Course Detail Modal */}
        <Modal
          title={selectedCourse?.title}
          open={courseModalVisible}
          onCancel={() => setCourseModalVisible(false)}
          footer={null}
          width={800}
          style={{ borderRadius: '12px' }}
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
                    <div style={{ color: '#64748b' }}>{selectedCourse.instructorInfo}</div>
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
                  <Card style={{ borderRadius: '8px' }}>
                    <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                      <Text delete type="secondary" style={{ fontSize: '16px' }}>${selectedCourse.originalPrice}</Text>
                      <Title level={3} style={{ margin: '8px 0', color: '#1e40af' }}>${selectedCourse.price}</Title>
                    </div>
                    
                    <Button 
                      type="primary" 
                      size="large" 
                      block 
                      style={{ marginBottom: '8px', borderRadius: '6px' }}
                    >
                      Enroll Now
                    </Button>
                    
                    <Button 
                      block 
                      style={{ marginBottom: '16px', borderRadius: '6px' }}
                    >
                      Add to Wishlist
                    </Button>
                    
                    <div style={{ fontSize: '12px', textAlign: 'center', color: '#64748b' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '4px' }}>
                        <CheckOutlined style={{ marginRight: '4px', color: '#22c55e' }} />
                        30-day money-back guarantee
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <CheckOutlined style={{ marginRight: '4px', color: '#22c55e' }} />
                        Full lifetime access
                      </div>
                    </div>
                  </Card>
                </Col>
              </Row>
              
              <Divider />
              
              <Title level={4}>What you'll learn</Title>
              <Row gutter={[16, 8]}>
                {selectedCourse.objectives.map((objective, index) => (
                  <Col xs={24} sm={12} key={index}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <CheckCircleOutlined style={{ color: '#22c55e', marginRight: '8px', marginTop: '4px' }} /> 
                      <span>{objective}</span>
                    </div>
                  </Col>
                ))}
              </Row>
            </div>
          )}
        </Modal>
      </Content>
    </Layout>
  );
};

export default AezopAcademy;