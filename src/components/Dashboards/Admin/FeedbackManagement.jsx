import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Tag, 
  Button, 
  Modal, 
  Form, 
  Input, 
  notification, 
  Spin, 
  Tooltip, 
  Row, // ADDED for layout
  Col, // ADDED for layout
  Card, // ADDED for analytics cards
  Statistic // ADDED for data visualization
} from 'antd';
import { SendOutlined, MailOutlined, LoadingOutlined } from '@ant-design/icons';
import { fetchAllFeedback, replyToFeedback } from '../../../services/api'; 

const { TextArea } = Input;

const ManageFeedback = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [replyLoading, setReplyLoading] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState(null);
  // NEW: State for analytics data
  const [analyticsData, setAnalyticsData] = useState({ total: 0, replied: 0, pending: 0 });
  const [form] = Form.useForm();

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const data = await fetchAllFeedback(); 
      setFeedbackList(data); 

      // NEW: Calculate and set analytics data
      const total = data.length;
      const replied = data.filter(f => f.status === 'replied').length;
      const pending = total - replied;
      setAnalyticsData({ total, replied, pending });

    } catch (error) {
      notification.error({ message: 'Error', description: 'Failed to load feedback list.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const handleReplyClick = (record) => {
    setCurrentFeedback(record);
    form.setFieldsValue({
      to: record.email || '',
      subject: `Re: ${record.subject}`,
      reply: '',
    });
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setCurrentFeedback(null);
    form.resetFields();
  };

  const onFinishReply = async (values) => {
    if (!currentFeedback) return;
    setReplyLoading(true);

    try {
      await replyToFeedback(currentFeedback.id, {
        reply_message: values.reply, 
        recipient_email: values.to,   
      });

      // CONFIRMED SUCCESS MESSAGE for the popup/modal action
      notification.success({ 
        message: 'Success', 
        description: 'Reply sent successfully and feedback marked as replied.' // Confirmed successful message
      });
      handleCancel();
      fetchFeedback(); // Refresh the list
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to send reply.';
      console.error('Reply submission error:', error.response?.data?.errors);
      notification.error({ message: 'Error', description: errorMessage });
    } finally {
      setReplyLoading(false);
    }
  };

  const getStatusTag = (status) => {
    let color = status === 'replied' ? 'green' : 'blue';
    return <Tag color={color}>{status.toUpperCase()}</Tag>;
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60, responsive: ['lg'] },
    { title: 'Subject', dataIndex: 'subject', key: 'subject', ellipsis: true, width: 150 },
    { title: 'Message', dataIndex: 'message', key: 'message', ellipsis: true, responsive: ['md'] },
    { title: 'User/Email', 
      key: 'user_info', 
      render: (text, record) => (record.user ? record.user.name : record.email || 'Anonymous'),
      width: 150
    },
    { title: 'Status', dataIndex: 'status', key: 'status', render: getStatusTag, width: 100 },
    { title: 'Date', dataIndex: 'created_at', key: 'created_at', render: (date) => new Date(date).toLocaleDateString(), width: 120, responsive: ['md'] },
    {
      title: 'Action',
      key: 'action',
      width: 80, 
      render: (text, record) => (
        <Tooltip title={record.status === 'replied' ? "Already Replied" : "Reply via Email"}>
            <Button
              icon={<MailOutlined />}
              onClick={() => handleReplyClick(record)}
              disabled={record.status === 'replied'}
              type="primary"
            />
        </Tooltip>
      ),
    },
  ];

  return (
    <> 
      <h1>Feedback Management</h1>
      
      {/* NEW: Analytics Cards - on the same level as the H1 content flow */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        {/* Total Feedback Card */}
        <Col xs={24} sm={8} md={8} lg={8}>
          <Card bordered={false} hoverable>
            <Statistic title="Total Feedback" value={analyticsData.total} />
          </Card>
        </Col>
        
        {/* Pending Reply Card */}
        <Col xs={24} sm={8} md={8} lg={8}>
          <Card bordered={false} hoverable>
            <Statistic 
              title="Pending Reply" 
              value={analyticsData.pending} 
              valueStyle={{ color: analyticsData.pending > 0 ? '#cf1322' : '#595959' }} 
            />
          </Card>
        </Col>
        
        {/* Replied Card */}
        <Col xs={24} sm={8} md={8} lg={8}>
          <Card bordered={false} hoverable>
            <Statistic 
              title="Replied" 
              value={analyticsData.replied} 
              valueStyle={{ color: '#3f8600' }} 
            />
          </Card>
        </Col>
      </Row>

      <Spin spinning={loading} indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />}>
        <Table 
          columns={columns} 
          dataSource={feedbackList} 
          rowKey="id" 
          pagination={{ pageSize: 10 }}
          scroll={{ x: 800 }} 
        />
      </Spin>

      <Modal
        title={`Reply to: ${currentFeedback?.subject}`}
        open={isModalOpen}
        onCancel={handleCancel}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={onFinishReply}>
          <Form.Item label="Original Message">
            <TextArea value={currentFeedback?.message} rows={4} readOnly style={{ color: '#555', backgroundColor: '#f9f9f9' }} />
          </Form.Item>
          
          <Form.Item name="to" label="Recipient Email" rules={[{ required: true, type: 'email' }]}>
            <Input readOnly={!!currentFeedback?.email} placeholder="Enter recipient email (if anonymous)" />
          </Form.Item>

          <Form.Item name="reply" label="Your Reply" rules={[{ required: true, message: 'Please write your reply message' }]}>
            <TextArea rows={6} placeholder="Write your email reply here..." />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={replyLoading} icon={<SendOutlined />} block>
              Send & Mark as Replied
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default ManageFeedback;