import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Input, Select, message, Tag, Space, Typography, Grid } from 'antd';
import { EyeOutlined, DeleteOutlined, CheckOutlined, CloseOutlined, SearchOutlined } from '@ant-design/icons';
import axios from "../../../../api/axiosConfig";

const { Title, Paragraph, Text } = Typography;
const { Option } = Select;
const { useBreakpoint } = Grid;

const PostManagement = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [pageSize, setPageSize] = useState(10);

  const screens = useBreakpoint();

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/admin/community/posts');
      setPosts(response.data);
    } catch (error) {
      message.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const handlePostApproval = async (postId, status) => {
    try {
      await axios.put(`/admin/community/posts/${postId}/approve`, { status });
      message.success(`Post ${status} successfully`);
      fetchPosts();
      if (previewModalVisible) setPreviewModalVisible(false);
    } catch (error) {
      message.error('Failed to update post status');
    }
  };

  const handleDelete = async (postId) => {
    try {
      await axios.delete(`/admin/community/posts/${postId}`);
      message.success('Post deleted successfully');
      fetchPosts();
      if (previewModalVisible) setPreviewModalVisible(false);
    } catch (error) {
      message.error('Failed to delete post');
    }
  };

  const handleBulkAction = async (action) => {
    try {
      await Promise.all(selectedRowKeys.map(id => {
        if (action === 'delete') {
          return axios.delete(`/admin/community/posts/${id}`);
        }
        const status = action === 'approve' ? 'approved' : 'rejected';
        return axios.put(`/admin/community/posts/${id}/approve`, { status });
      }));
      message.success(`Bulk ${action} completed successfully`);
      setSelectedRowKeys([]);
      fetchPosts();
    } catch (error) {
      message.error(`Failed to perform bulk ${action}`);
    }
  };

  const filteredPosts = posts
    .filter(post =>
      post.title?.toLowerCase().includes(searchText.toLowerCase()) ||
      post.content?.toLowerCase().includes(searchText.toLowerCase())
    )
    .filter(post => !filterStatus || post.status === filterStatus);

  const isMobile = !screens.md;

  const postColumns = [
    { title: 'Title', dataIndex: 'title', key: 'title', sorter: (a, b) => a.title.localeCompare(b.title) },
    {
      title: 'Member',
      dataIndex: ['member', 'name'],
      key: 'member',
      render: (name) => name || <Tag>Guest</Tag>
    },
    {
      title: 'Category',
      dataIndex: 'catagorys',
      key: 'category',
      render: (categories) => categories?.map(c => <Tag key={c.id} color="blue">{c.name}</Tag>)
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'approved' ? 'green' : (status === 'pending' ? 'gold' : 'red')}>
          {status?.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            size={isMobile ? "small" : "middle"}
            onClick={() => { setSelectedPost(record); setPreviewModalVisible(true); }}
          >
            {!isMobile && "Preview"}
          </Button>
          <Button
            icon={<CheckOutlined />}
            type="primary"
            size={isMobile ? "small" : "middle"}
            onClick={() => handlePostApproval(record.id, 'approved')}
            disabled={record.status === 'approved'}
          >
            {!isMobile && "Approve"}
          </Button>
          <Button
            icon={<CloseOutlined />}
            size={isMobile ? "small" : "middle"}
            onClick={() => handlePostApproval(record.id, 'rejected')}
            disabled={record.status === 'rejected'}
          >
            {!isMobile && "Reject"}
          </Button>
          <Button
            icon={<DeleteOutlined />}
            danger
            size={isMobile ? "small" : "middle"}
            onClick={() => handleDelete(record.id)}
          >
            {!isMobile && "Delete"}
          </Button>
        </Space>
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: setSelectedRowKeys,
  };

  return (
    <div>
      {/* 🔎 Search + Filter Row */}
      <div style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
        <Space style={{ flexWrap: 'wrap' }}>
          <Input
            prefix={<SearchOutlined />}
            placeholder="Search posts..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: isMobile ? 160 : 250 }}
          />
          <Select
            placeholder="Filter by status"
            onChange={setFilterStatus}
            allowClear
            style={{ width: isMobile ? 130 : 150 }}
          >
            <Option value="approved">Approved</Option>
            <Option value="rejected">Rejected</Option>
            <Option value="pending">Pending</Option>
          </Select>
        </Space>

        {selectedRowKeys.length > 0 && (
          <Space wrap>
            <Button type="primary" onClick={() => handleBulkAction('approve')}>Approve</Button>
            <Button onClick={() => handleBulkAction('reject')}>Reject</Button>
            <Button danger onClick={() => handleBulkAction('delete')}>Delete</Button>
          </Space>
        )}
      </div>

      {/* 📋 Table */}
      <Table
        rowSelection={rowSelection}
        columns={postColumns}
        dataSource={filteredPosts}
        loading={loading}
        rowKey="id"
        scroll={{ x: "max-content" }}
        pagination={{
          pageSize,
          showSizeChanger: true,
          pageSizeOptions: [5, 10, 20, 50],
          onShowSizeChange: (_, size) => setPageSize(size)
        }}
      />

      {/* 🔍 Preview Modal */}
      <Modal
        title="Post Preview"
        open={previewModalVisible}
        onCancel={() => setPreviewModalVisible(false)}
        footer={null}
        width={isMobile ? "95%" : 700}
      >
        {selectedPost && (
          <div>
            <Title level={4}>{selectedPost.title}</Title>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Author:</Text> {selectedPost.member?.name || "Guest"} <br />
              <Text strong>Status:</Text>{" "}
              <Tag color={selectedPost.status === 'approved' ? 'green' : (selectedPost.status === 'pending' ? 'gold' : 'red')}>
                {selectedPost.status?.toUpperCase()}
              </Tag>
            </div>
            <Paragraph>{selectedPost.content}</Paragraph>
            <Space>
              <Button icon={<CheckOutlined />} onClick={() => handlePostApproval(selectedPost.id, 'approved')} disabled={selectedPost.status === 'approved'} type="primary">Approve</Button>
              <Button icon={<CloseOutlined />} onClick={() => handlePostApproval(selectedPost.id, 'rejected')} disabled={selectedPost.status === 'rejected'}>Reject</Button>
              <Button icon={<DeleteOutlined />} danger onClick={() => handleDelete(selectedPost.id)}>Delete</Button>
            </Space>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PostManagement;
