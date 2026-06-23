/* eslint-disable no-case-declarations */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Form, Input, Select, Upload, Button, message, Typography, Spin, Card, Col, Row, Modal } from 'antd';
import { UploadOutlined, InboxOutlined } from '@ant-design/icons';
import { submitProposal, fetchParameters } from '../../../../services/api';

const { Title, Text, Link } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { Dragger } = Upload;

const Proposal = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [creditModal, setCreditModal] = useState({ open: false, currentCoins: 0 });
  const [applicationCoinFee, setApplicationCoinFee] = useState(10); // Default to 10 until fetched
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();
  const location = useLocation();
  const jobId = new URLSearchParams(location.search).get('jobId');

  useEffect(() => {
    if (!jobId) {
      messageApi.error('No job ID provided. Please select a job to apply for.');
      navigate('/jobs');
    }

    // Fetch application_coin_fee from parameters
    const fetchCoinFee = async () => {
      try {
        const response = await fetchParameters();
        setApplicationCoinFee(response.data.application_coin_fee || 10); // Fallback to 10 if not found
      } catch (err) {
        console.error('Failed to fetch application coin fee:', err);
        messageApi.error('Failed to load system parameters. Using default coin fee.');
      }
    };
    fetchCoinFee();
  }, [jobId, messageApi, navigate]);

  const normFile = (e) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };

  const beforeUpload = (file, fileList) => {
    const isValidType = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'].includes(file.type);
    if (!isValidType) {
      messageApi.error(`The file "${file.name}" is not supported. Please upload a PDF, DOC, DOCX, JPG, or PNG file.`);
      return Upload.LIST_IGNORE;
    }
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      messageApi.error(`The file "${file.name}" exceeds the 5MB size limit. Please upload a smaller file.`);
      return Upload.LIST_IGNORE;
    }
    const totalSize = fileList.reduce((sum, f) => sum + (f.size || 0), file.size) / 1024 / 1024;
    if (totalSize > 25) {
      messageApi.error('The total size of uploaded files exceeds the 25MB limit. Please remove some files or upload smaller ones.');
      return Upload.LIST_IGNORE;
    }
    return false;
  };

  const handleCreditConfirm = async () => {
    setCreditModal({ open: false, currentCoins: 0 });
    const values = await form.validateFields();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('job_id', jobId);
      formData.append('duration', values.duration);
      formData.append('cover_letter', values.cover_letter);
      formData.append('portfolio', values.portfolio || '');
      formData.append('use_credit', '1'); // Send as "1" for Laravel boolean validation
      values.attachments.forEach((file) => {
        formData.append('attachments[]', file.originFileObj);
      });

      await submitProposal(formData);
      messageApi.success('Your proposal has been submitted successfully with credited coins!');
      navigate('/jobs');
    } catch (error) {
      handleSubmissionError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmissionError = (error) => {
    const status = error.response?.status;
    const backendMessage = error.response?.data?.message || error.message;
    let userMessage = 'An unexpected error occurred while submitting your proposal. Please try again later.';

    switch (status) {
      case 401:
        userMessage = 'Your session has expired. Please log in again to submit your proposal.';
        break;
      case 403:
        if (backendMessage.includes('Insufficient coins')) {
          setCreditModal({ open: true, currentCoins: error.response?.data?.current_coins || 0 });
          return;
        }
        userMessage = 'You are not authorized to submit a proposal for this job. Please contact support if you believe this is an error.';
        break;
      case 404:
        userMessage = 'The job you are trying to apply for no longer exists. Please choose another job.';
        navigate('/jobs');
        break;
      case 409:
        userMessage = 'You have already submitted a proposal for this job. You can view your submitted proposals in your dashboard.';
        break;
      case 422:
        const errors = error.response?.data?.errors || {};
        if (errors.job_id) {
          userMessage = 'Invalid job selection. Please select a valid job and try again.';
        } else if (errors.duration) {
          userMessage = 'Please select a valid project duration.';
        } else if (errors.cover_letter) {
          userMessage = 'Your cover letter must be between 10 and 5000 characters. Please revise and try again.';
        } else if (errors.attachments) {
          userMessage = 'Please upload at least one valid attachment (PDF, DOC, DOCX, JPG, or PNG, up to 5MB each, 25MB total).';
        } else if (errors.portfolio) {
          userMessage = 'The portfolio URL is invalid. Please provide a valid URL or leave it blank.';
        } else if (errors.use_credit) {
          userMessage = 'Invalid credit option. Please try again or contact support.';
        } else {
          userMessage = 'Please check your form inputs and try again.';
        }
        break;
      default:
        console.error('Submit proposal error:', {
          status,
          data: error.response?.data,
          message: backendMessage,
          stack: error.stack,
        });
    }

    messageApi.error(userMessage);
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('job_id', jobId);
      formData.append('duration', values.duration);
      formData.append('cover_letter', values.cover_letter);
      formData.append('portfolio', values.portfolio || '');
      values.attachments.forEach((file) => {
        formData.append('attachments[]', file.originFileObj);
      });

      await submitProposal(formData);
      messageApi.success('Your proposal has been submitted successfully!');
      navigate('/jobs');
    } catch (error) {
      handleSubmissionError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#f0f2f5', minHeight: '100vh', padding: '24px' }}>
      {contextHolder}
      <Row justify="center">
        <Col xs={24} sm={22} md={20} lg={16} xl={12}>
          <Card style={{ borderRadius: '8px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)', border: 'none' }}>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <Title level={2} style={{ marginBottom: '8px' }}>Submit Proposal</Title>
              <Text type="secondary">Apply for the job by providing your proposal details below.</Text>
            </div>
            <Spin spinning={loading} tip="Submitting...">
              <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                size="large"
              >
                <Form.Item
  name="duration"
  label={<Text strong>Estimated Project Duration</Text>}
  rules={[
    { required: true, message: 'Please enter the estimated project duration' },
    { min: 5, message: 'Duration must be at least 5 characters' },
    { max: 50, message: 'Duration cannot exceed 50 characters' },
  ]}
>
  <Input placeholder="e.g., 5 days, 2 weeks, or 3 months" />
</Form.Item>

                <Form.Item
                  name="cover_letter"
                  label={<Text strong>Cover Letter</Text>}
                  rules={[{ required: true, message: 'Please provide a cover letter' }, { min: 10, message: 'Cover letter must be at least 10 characters' }]}
                >
                  <TextArea rows={6} placeholder="Explain why you are the right fit for this job" style={{ resize: 'none' }} />
                </Form.Item>
                <Form.Item
                  label={<Text strong>Attachments</Text>}
                  rules={[{ required: true, message: 'Please upload at least one attachment' }]}
                >
                  <Form.Item
                    name="attachments"
                    valuePropName="fileList"
                    getValueFromEvent={normFile}
                    noStyle
                    rules={[{ required: true, message: 'Please upload at least one attachment' }]}
                  >
                    <Dragger
                      multiple
                      beforeUpload={beforeUpload}
                      maxCount={10}
                      style={{ backgroundColor: '#fafafa', border: '2px dashed #d9d9d9', borderRadius: '8px' }}
                    >
                      <p className="ant-upload-drag-icon">
                        <InboxOutlined style={{ color: '#1890ff' }} />
                      </p>
                      <p className="ant-upload-text">Click or drag files to this area to upload</p>
                      <p className="ant-upload-hint">
                        (Up to 10 files, 5MB each, 25MB total)
                      </p>
                    </Dragger>
                  </Form.Item>
                </Form.Item>
                <Form.Item
                  name="portfolio"
                  label={<Text strong>Portfolio URL <Text type="secondary">(Optional)</Text></Text>}
                  rules={[{ type: 'url', message: 'Please enter a valid URL' }]}
                >
                  <Input placeholder="https://your-portfolio.com" />
                </Form.Item>
                <Form.Item style={{ marginTop: '24px' }}>
                  <Button type="primary" htmlType="submit" loading={loading} size="large" block>
                    Submit Proposal
                  </Button>
                </Form.Item>
                <Text type="secondary" style={{ textAlign: 'center', display: 'block' }}>
                  By submitting, you agree to the <Link href="#">Terms</Link> and <Link href="#">Privacy Policy</Link>.
                </Text>
              </Form>
            </Spin>
          </Card>
        </Col>
      </Row>
      <Modal
        title="Insufficient Coins"
        open={creditModal.open}
        onOk={handleCreditConfirm}
        onCancel={() => setCreditModal({ open: false, currentCoins: 0 })}
        footer={[
          <Button key="cancel" onClick={() => setCreditModal({ open: false, currentCoins: 0 })}>
            Cancel
          </Button>,
          <Button key="buy" type="link" onClick={() => navigate(`/buy-coins?jobId=${jobId}`)}>
            Buy Coins
          </Button>,
          <Button key="credit" type="primary" onClick={handleCreditConfirm}>
            Yes, Credit {applicationCoinFee} Coins
          </Button>,
        ]}
      >
        <p>You currently have {creditModal.currentCoins} coins, but you need at least {applicationCoinFee} coins to submit a proposal.</p>
        <p>Would you like to credit {applicationCoinFee} coins from the system or purchase more coins to proceed?</p>
        <p><Text type="secondary">Note: Credited coins will be recorded and may need to be repaid later.</Text></p>
      </Modal>
    </div>
  );
};

export default Proposal;