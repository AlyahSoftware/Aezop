import React, { useState, useEffect } from "react";
import {
  Form,
  Input,
  Select,
  Upload,
  Button,
  Checkbox,
  message,
  Typography,
  Row,
  Col,
  Modal,
  Card,
  Tag,
  Divider,
  Space,
  Result,
  Alert,
} from 'antd';
import {
  UploadOutlined,
  ReadOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  DollarOutlined,
  BookOutlined,
  CheckCircleOutlined,
  SmileOutlined,
  WomanOutlined,
  InfoCircleOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { submitJobApplication } from '../../services/api';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

// Create a separate blinking button component to prevent re-renders
const BlinkingButton = ({ onClick, jobModalVisible }) => {
  const [buttonGlowing, setButtonGlowing] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setButtonGlowing(prev => !prev);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <Button
      type="primary"
      size="large"
      icon={<ReadOutlined />}
      onClick={onClick}
      style={{
        background: buttonGlowing
          ? 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)'
          : 'linear-gradient(135deg, #1d3557 0%, #457b9d 100%)',
        border: 'none',
        height: 52,
        fontSize: 17,
        borderRadius: 12,
        fontWeight: 'bold',
        boxShadow: buttonGlowing
          ? '0 0 20px rgba(255, 107, 107, 0.6)'
          : '0 10px 30px rgba(29,53,87,0.4)',
        transition: 'all 0.5s ease-in-out',
      }}
    >
      📢 View Open Positions Now!
    </Button>
  );
};

const AlyahVacancies = () => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [jobModalVisible, setJobModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  // MODIFIED jobDescriptions array
  const jobDescriptions = [
    {
      title: 'Marketing & Promotion Officer',
      department: 'Marketing',
      location: 'Bahir Dar',
      type: 'Full-time',
      salary: 'Competitive Package',
      description: 'We are seeking a dynamic Marketing & Promotion Officer to drive our user acquisition and community engagement strategies. This is an excellent opportunity for recent graduates or career changers.',
      // MODIFIED recommendedDepartments
      recommendedDepartments: [
        '.Software or IT-related fields (with strong communication & promotional interest)',
        'Sales & Promotion',
        'Communications',
        'Digital Marketing',
        'Related Marketing and social science fields',
      ],
      responsibilities: [
        'Develop and execute comprehensive marketing strategies',
        'Manage social media channels and community platforms',
        'Analyze market trends and user feedback',
        'Coordinate with cross-functional teams on product launches',
        'Build and nurture our online community',
      ],
      requirements: [
        '0+ years experience in digital marketing or related fields',
        'Strong interest in community building and brand development',
        'Excellent communication and analytical skills',
        'Familiarity with social media platforms and digital trends',
        "Bachelor's degree or equivalent experience preferred",
      ],
    },
    {
      // MODIFIED title
      title: 'Office Administrator & Secretary',
      department: 'Operations',
      location: 'Bahir Dar',
      type: 'Full-time',
      salary: 'Market Competitive',
      description: 'Looking for an organized and proactive Office Administrator & Secretary to ensure smooth daily operations and support our growing team. Perfect entry-level position for detail-oriented professionals.',
      recommendedDepartments: ['Business Administration', 'Management', 'Office Administration', 'HR'],
      responsibilities: [
        'Manage office operations and supplies',
        'Coordinate team events and meetings',
        'Handle administrative tasks and vendor relationships',
        'Support HR and recruitment processes',
        'Maintain office facilities and equipment',
      ],
      requirements: [
        '0+ years office management experience',
        'Strong organizational and multitasking skills',
        'Excellent communication abilities',
        'Proficiency in office software and tools',
        'Diploma or degree in relevant field preferred',
      ],
    },
  ];

  const handleSubmit = async (values) => {
    setSubmitting(true);
    const formData = new FormData();

    // Required fields
    formData.append('fullName', values.fullName);
    formData.append('email', values.email);
    formData.append('phone', values.phone);
    formData.append('location', values.location);
    formData.append('role', values.role);
    formData.append('availability', values.availability);
    formData.append('coverLetter', values.coverLetter);
    formData.append('disability', values.disability || 'prefer_not');
    formData.append('consent', values.consent ? '1' : '0');

    // Optional social links
    ['linkedin', 'twitter', 'telegram', 'tiktok', 'portfolio'].forEach(field => {
      if (values[field]) formData.append(field, values[field]);
    });

    // Resume
    const resumeFile = values.resume?.fileList?.[0]?.originFileObj;
    if (!resumeFile) {
      message.error('Please upload your resume');
      setSubmitting(false);
      return;
    }
    formData.append('resume', resumeFile);

    try {
      await submitJobApplication(formData);
      setSuccessModalVisible(true);
      form.resetFields();
    } catch (error) {
      message.error(error.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const uploadProps = {
    beforeUpload: () => false,
    maxCount: 1,
    accept: '.pdf,.doc,.docx',
    onChange: (info) => {
      if (info.fileList.length > 0) {
        const file = info.fileList[0].originFileObj;
        if (file.size / 1024 / 1024 > 5) {
          message.warning('File size exceeds 5MB limit');
          info.fileList = [];
        }
      }
    },
  };

  // Success Modal
  const SuccessModal = () => (
    <Modal
      open={successModalVisible}
      footer={null}
      onCancel={() => setSuccessModalVisible(false)}
      width={540}
      centered
      closeIcon={null}
    >
      <Result
        status="success"
        icon={<SmileOutlined style={{ color: '#1d3557' }} />}
        title={<Title level={3} style={{ color: '#1d3557' }}>Application Submitted Successfully!</Title>}
        subTitle={
          <div style={{ textAlign: 'center', fontSize: 16, color: '#555' }}>
            <Text>
              Thank you for applying to Alyah!<br />
              We've received your application and will review it carefully.
            </Text>
            <br /><br />
            <Text strong style={{
              color: '#d4380d',
              background: '#fff2e8',
              padding: '10px 20px',
              borderRadius: 12,
              fontSize: 18,
              display: 'inline-block'
            }}>
              Only qualified candidates will be contacted.
            </Text>
          </div>
        }
        extra={
          <Space direction="vertical" style={{ width: '100%' }}>
            <Button
              type="primary"
              size="large"
              icon={<CheckCircleOutlined />}
              onClick={() => setSuccessModalVisible(false)}
              style={{
                background: 'linear-gradient(135deg, #1d3557 0%, #457b9d 100%)',
                border: 'none',
                borderRadius: 12,
                height: 52,
                fontSize: 17,
                fontWeight: 600,
              }}
            >
              Done
            </Button>
            <Button size="large" onClick={() => setSuccessModalVisible(false)}>
              Apply for Another Position
            </Button>
          </Space>
        }
      />
    </Modal>
  );

  const JobDescriptionModal = () => (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookOutlined />
          Available Positions - Entry Level Opportunities
        </div>
      }
      open={jobModalVisible}
      onCancel={() => setJobModalVisible(false)}
      footer={[<Button key="close" type="primary" size="large" onClick={() => setJobModalVisible(false)}>Close</Button>]}
      width={1000}
      style={{ top: 20 }}
      bodyStyle={{ maxHeight: '78vh', overflowY: 'auto' }}
    >
      <Alert
        type="warning"
        showIcon
        icon={<InfoCircleOutlined />}
        message={<Text strong style={{ fontSize: 17, color: '#d4380d' }}>Online Application Only – No Physical or Walk-in Applications Accepted</Text>}
        style={{ marginBottom: 24, borderRadius: 12 }}
      />
      {jobDescriptions.map((job, index) => (
        <Card key={index} style={{ marginBottom: 24, borderRadius: 16 }} bodyStyle={{ padding: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <Title level={4} style={{ margin: 0, color: '#1d3557' }}>{job.title}</Title>
            <Space wrap>
              <Tag color="blue">{job.department}</Tag>
              <Tag color="green">Entry Level</Tag>
              <Tag icon={<WomanOutlined />} color="magenta">Female Only</Tag>
            </Space>
          </div>
          <Space size={[0, 8]} wrap style={{ margin: '16px 0' }}>
            <Text type="secondary"><ClockCircleOutlined /> {job.type}</Text>
            <Text type="secondary"><TeamOutlined /> {job.location}</Text>
            <Text type="secondary"><DollarOutlined /> {job.salary}</Text>
            <Tag icon={<CalendarOutlined />} color="red" style={{ fontSize: '14px', fontWeight: 'bold' }}>
              Deadline: Dec 5, 2025
            </Tag>
          </Space>
          <Alert
            message="This position is open to female applicants only"
            type="info"
            showIcon
            style={{ margin: '16px 0', background: '#e6f7ff' }}
          />
          <Paragraph style={{ fontSize: 15, color: '#444' }}>{job.description}</Paragraph>
          <Text strong>Recommended Backgrounds:</Text>
          <Space wrap style={{ margin: '12px 0 20px' }}>
            {job.recommendedDepartments.map((dept, i) => (
              <Tag key={i} color="cyan">{dept}</Tag>
            ))}
          </Space>
          <Divider />
          <Row gutter={32}>
            <Col xs={24} lg={12}>
              <Title level={5} style={{ color: '#1d3557' }}>Key Responsibilities</Title>
              <ul style={{ color: '#555' }}>
                {job.responsibilities.map((r, i) => <li key={i} style={{ marginBottom: 8 }}>{r}</li>)}
              </ul>
            </Col>
            <Col xs={24} lg={12}>
              <Title level={5} style={{ color: '#1d3557' }}>Requirements</Title>
              <ul style={{ color: '#555' }}>
                {job.requirements.map((r, i) => <li key={i} style={{ marginBottom: 8 }}>{r}</li>)}
              </ul>
            </Col>
          </Row>
        </Card>
      ))}
    </Modal>
  );

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
      padding: '40px 16px',
    }}>
      <div style={{
        maxWidth: 900,
        margin: '0 auto',
        background: '#fff',
        borderRadius: 20,
        boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
        overflow: 'hidden',
        border: '1px solid #e2e8f0',
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #1d3557 0%, #457b9d 100%)',
          padding: '48px 32px',
          color: 'white',
          textAlign: 'center',
        }}>
          <Title level={1} style={{ color: 'white', margin: 0, fontSize: 32, fontWeight: 700 }}>
            Career Opportunities
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 18, marginTop: 8, display: 'block' }}>
            Join Alyah / Aezop - Entry Level Positions Available
          </Text>
          {/* About Alyah paragraphs */}
          <div style={{ maxWidth: 800, margin: '24px auto', textAlign: 'left', background: 'rgba(255,255,255,0.1)', padding: '24px', borderRadius: '12px', backdropFilter: 'blur(10px)' }}>
            <Paragraph style={{ color: 'rgba(255,255,255,0.95)', fontSize: '16px', lineHeight: '1.6', marginBottom: '16px' }}>
              Alyah is a dynamic and innovative organization dedicated to creating meaningful impact in our community. We believe in empowering talented individuals and providing them with opportunities to grow professionally while contributing to our mission of excellence and innovation.
            </Paragraph>
            <Paragraph style={{ color: 'rgba(255,255,255,0.95)', fontSize: '16px', lineHeight: '1.6' }}>
              Our culture is built on collaboration, creativity, and continuous learning. We value diversity and are committed to creating an inclusive environment where every team member can thrive and reach their full potential.
            </Paragraph>
          </div>
          {/* Deadline Notice */}
          <div style={{ margin: '20px 0' }}>
            <Tag icon={<CalendarOutlined />} color="red" style={{
              fontSize: '16px',
              fontWeight: 'bold',
              padding: '8px 16px',
              background: 'rgba(255,255,255,0.9)',
              color: '#d4380d',
              border: 'none'
            }}>
              Application Deadline: December 5, 2025
            </Tag>
          </div>
          {/* Use the separate BlinkingButton component */}
          <BlinkingButton
            onClick={() => setJobModalVisible(true)}
            jobModalVisible={jobModalVisible}
          />
        </div>
        <div style={{ padding: 40 }}>
          <Alert
            message="Important Notice"
            description={<Text strong style={{ color: '#d4380d' }}>This recruitment is exclusively for female candidates. Online applications only – no physical submissions accepted.</Text>}
            type="warning"
            showIcon
            style={{ marginBottom: 32, borderRadius: 'none', background: '#fff2e8' }}
          />
          <Text style={{ fontSize: 16, lineHeight: 1.6, color: '#64748b' }}>
            We welcome all qualified candidates to apply, including recent graduates and career changers.
            Our organization is committed to diversity, equity, and inclusion.
            Please inform us if you require any accommodations during the application process.
          </Text>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              role: 'Marketing & Promotion Officer',
              disability: 'prefer_not',
            }}
          >
            {/* Personal Information */}
            <Card title="Personal Information" style={{ marginBottom: 24, borderRadius: 16 }} bodyStyle={{ padding: 24 }}>
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item name="fullName" label="Full Name" rules={[{ required: true }]}>
                    <Input size="large" placeholder="Hana Tadesse" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
                    <Input size="large" placeholder="hana@example.com" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item name="phone" label="Phone" rules={[{ required: true }]}>
                    <Input size="large" placeholder="+251 9xx xxx xxx" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item name="location" label="Current Location" rules={[{ required: true }]}>
                    <Input size="large" placeholder="Bahir Dar, Ethiopia" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            {/* Position */}
            <Card title="Position" style={{ marginBottom: 24, borderRadius: 16 }} bodyStyle={{ padding: 24 }}>
              <Row gutter={16}>
                <Col xs={24} md={14}>
                  <Form.Item name="role" label="Applying For" rules={[{ required: true }]}>
                    <Select size="large">
                      <Option value="Marketing & Promotion Officer">Marketing & Promotion Officer</Option>
                      {/* MODIFIED Option value and text */}
                      <Option value="Office Administrator & Secretary">Office Administrator & Secretary</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} md={10}>
                  <Form.Item name="availability" label="Can Start" rules={[{ required: true }]}>
                    <Input size="large" placeholder="Immediately, 2 weeks..." />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            {/* Professional Profiles (Optional) */}
            <Card title="Professional Profiles (Optional)" style={{ marginBottom: 24, borderRadius: 16 }} bodyStyle={{ padding: 24 }}>
              <Row gutter={16}>
                {['linkedin', 'twitter', 'telegram', 'tiktok', 'portfolio'].map(field => (
                  <Col xs={24} md={12} key={field}>
                    <Form.Item name={field} label={field.charAt(0).toUpperCase() + field.slice(1)}>
                      <Input size="large" placeholder={field === 'telegram' ? '@username' : 'https://...'} />
                    </Form.Item>
                  </Col>
                ))}
              </Row>
            </Card>

            {/* Resume & Cover Letter */}
            <Card title="Resume & Cover Letter" style={{ marginBottom: 24, borderRadius: 16 }} bodyStyle={{ padding: 24 }}>
              <Form.Item
                name="resume"
                label="Resume / CV"
                rules={[{ required: true }]}
                help="PDF, DOC, DOCX • Max 5MB"
              >
                <Upload {...uploadProps}>
                  <Button icon={<UploadOutlined />} size="large" block>Click to Upload Resume</Button>
                </Upload>
              </Form.Item>
              <Form.Item name="coverLetter" label="Why Alyah? Tell us your story" rules={[{ required: true }]}>
                <Input.TextArea rows={8} placeholder="Share your motivation, passion, and what excites you..." showCount maxLength={3000} />
              </Form.Item>
            </Card>

            {/* Accessibility */}
            <Card title="Accessibility" style={{ marginBottom: 24, borderRadius: 16 }} bodyStyle={{ padding: 24 }}>
              <Form.Item name="disability" label="Do you have a disability?">
                <Select size="large">
                  <Option value="no">No</Option>
                  <Option value="yes">Yes</Option>
                  <Option value="prefer_not">Prefer not to say</Option>
                </Select>
              </Form.Item>
            </Card>

            {/* Consent & Submit */}
            <Card style={{ borderRadius: 16 }} bodyStyle={{ padding: 24 }}>
              <Form.Item
                name="consent"
                valuePropName="checked"
                rules={[{ required: true, message: 'You must consent to proceed' }]}
              >
                <Checkbox>
                  I consent to the processing of my personal data for recruitment purposes.
                </Checkbox>
              </Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={submitting}
                size="large"
                block
                style={{
                  height: 60,
                  fontSize: 18,
                  fontWeight: 600,
                  borderRadius: 16,
                  background: 'linear-gradient(135deg, #1d3557 0%, #457b9d 100%)',
                  border: 'none',
                  boxShadow: '0 10px 30px rgba(29,53,87,0.4)',
                }}
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </Button>
            </Card>
          </Form>
        </div>
      </div>
      <JobDescriptionModal />
      <SuccessModal />
    </div>
  );
};

export default AlyahVacancies;