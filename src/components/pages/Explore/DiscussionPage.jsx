import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Layout, Card, Row, Col, Typography, Button, List, Avatar, Form, Input,
  message, Modal, Space, Spin, Tag, Divider, Tooltip, Dropdown, Menu
} from 'antd';
import {
  UserOutlined, CalendarOutlined, EditOutlined, DeleteOutlined,
  EllipsisOutlined, LikeOutlined, MessageOutlined, ShareAltOutlined,
  LikeFilled, FacebookOutlined, LinkedinOutlined, LinkOutlined,
  WhatsAppOutlined, XOutlined
} from '@ant-design/icons';
import axios from "../../../api/axiosConfig";
import AezopNavbar from '../AezopNavbar';

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

// Custom Telegram Icon Component
const TelegramIcon = (props) => (
  <svg {...props} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '1em', height: '1em' }}>
    <path d="M41.412 7.512a2.228 2.228 0 0 0-1.92-1.044c-2.424-.1-29.076 11.028-29.076 11.028s-1.884.72-1.884 2.184c0 1.464 1.884 2.184 1.884 2.184l6.084 2.16 3.108 9.912s.492 1.632 1.5.636c1.008-1 6.84-6.42 6.84-6.42s.756-.636.156-1.236c-.6-.6-4.572-4.188-4.572-4.188l13.632-8.484c.6-.36.756-.84.228-1.224z" fill="currentColor"></path>
  </svg>
);

// Reusable Comment Form Component with improved styling
const CommentForm = ({ user, postId, parentId = null, onCommentPosted, onCancel, placeholder = "Write a comment..." }) => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        content: values.content,
        parent_id: parentId,
        guest_name: user ? user.name : values.guest_name,
      };
      await axios.post(`/community/posts/${postId}/comments`, payload);
      message.success(parentId ? 'Reply posted!' : 'Comment posted!');
      form.resetFields();
      if (onCommentPosted) {
        onCommentPosted();
      }
    } catch (error) {
      console.error('Error posting comment:', error);
      message.error(error.response?.data?.message || 'Failed to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      background: parentId ? '#f9f9f9' : 'transparent',
      padding: parentId ? '12px' : '0',
      borderRadius: '8px',
      marginTop: parentId ? '8px' : '0'
    }}>
      <Form form={form} onFinish={handleFinish} layout="vertical">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <Avatar
            size="default"
            src={user?.avatar}
            icon={!user?.avatar && <UserOutlined />}
          />
          <div style={{ flex: 1 }}>
            {!user && (
              <Form.Item
                name="guest_name"
                rules={[{ required: true, message: 'Please enter your name!' }]}
                style={{ marginBottom: '8px' }}
              >
                <Input
                  placeholder="Your Name"
                  size="small"
                  style={{ borderRadius: '18px' }}
                />
              </Form.Item>
            )}
            <Form.Item
              name="content"
              rules={[{ required: true, message: 'Comment cannot be empty!' }]}
              style={{ marginBottom: '8px' }}
            >
              <TextArea
                rows={parentId ? 1 : 2}
                placeholder={placeholder}
                style={{
                  borderRadius: '18px',
                  resize: 'none'
                }}
                autoSize={parentId ? { minRows: 1, maxRows: 4 } : undefined}
              />
            </Form.Item>
            <Space>
              <Button
                htmlType="submit"
                type="primary"
                size="small"
                loading={submitting}
                style={{ borderRadius: '18px' }}
              >
                {parentId ? 'Reply' : 'Comment'}
              </Button>
              {onCancel && (
                <Button
                  size="small"
                  onClick={onCancel}
                  style={{ borderRadius: '18px' }}
                >
                  Cancel
                </Button>
              )}
            </Space>
          </div>
        </div>
      </Form>
    </div>
  );
};

const DiscussionPage = () => {
  const { postId } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [editForm] = Form.useForm();
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingComment, setEditingComment] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [showMainCommentForm, setShowMainCommentForm] = useState(false);
  const [likedComments, setLikedComments] = useState({});
  const [expandedReplies, setExpandedReplies] = useState({});
  const [shareModalVisible, setShareModalVisible] = useState(false);

  useEffect(() => {
    checkUserAuth();
    fetchPostData();
  }, [postId]);

  const checkUserAuth = async () => {
    try {
      const response = await axios.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      console.log('Viewing as guest.');
    }
  };

  const fetchPostData = async () => {
    if (!postId || isNaN(postId)) {
      message.error('Invalid post ID');
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await axios.get(`/community/posts/${postId}`);
      setPost(response.data.post);
      setComments(response.data.comments);
      setLikesCount(response.data.post.likes_count || 0);
      setIsLiked(response.data.post.liked_by_user || false);
      const initialLikes = {};
      response.data.comments.forEach(comment => {
        initialLikes[comment.id] = comment.liked_by_user || false;
      });
      setLikedComments(initialLikes);
    } catch (error) {
      message.error('Failed to load discussion data.');
    } finally {
      setLoading(false);
    }
  };

  const handleLikePost = async () => {
    if (!user && !isLiked) {
      message.info('Please login to like posts');
      return;
    }

    const originalLikesCount = likesCount;
    const originalIsLiked = isLiked;

    setLikesCount(prev => prev + (isLiked ? -1 : 1));
    setIsLiked(!isLiked);

    try {
      const response = await axios.post(`/community/posts/${postId}/like`, { guest: !user });
      setLikesCount(response.data.likes_count);
      setIsLiked(!originalIsLiked);
    } catch (error) {
      message.error('Failed to update like status');
      setLikesCount(originalLikesCount);
      setIsLiked(originalIsLiked);
    }
  };

  const handleCommentPosted = () => {
    fetchPostData();
    setReplyingTo(null);
    setShowMainCommentForm(false);
  };

  const handleDeleteComment = (commentId) => {
    if (!user) {
      message.error('Please login to delete comments');
      return;
    }
    Modal.confirm({
      title: 'Delete Comment',
      content: 'Are you sure you want to delete this comment?',
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await axios.delete(`/community/comments/${commentId}`);
          message.success('Comment deleted!');
          fetchPostData();
        } catch (error) {
          message.error('Failed to delete comment.');
        }
      },
    });
  };

  const showEditModal = (comment) => {
    if (!user) {
      message.error('Please login to edit comments');
      return;
    }
    setEditingComment(comment);
    editForm.setFieldsValue({ content: comment.content });
    setIsEditModalVisible(true);
  };

  const handleEditSubmit = async (values) => {
    try {
      await axios.put(`/community/comments/${editingComment.id}`, values);
      message.success('Comment updated!');
      setIsEditModalVisible(false);
      fetchPostData();
    } catch (error) {
      message.error('Failed to update comment.');
    }
  };

  const handleLikeComment = async (commentId) => {
    if (!user) {
      message.info('Please login to like comments');
      return;
    }

    const isAlreadyLiked = likedComments[commentId];
    
    setLikedComments(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));

    try {
      const response = await axios.post(`/community/comments/${commentId}/like`);
      setComments(prevComments => prevComments.map(comment => 
        comment.id === commentId ? { 
          ...comment, 
          likes_count: response.data.likes_count,
          liked_by_user: !isAlreadyLiked
        } : comment
      ));
    } catch (error) {
      message.error('Failed to update like status');
      setLikedComments(prev => ({
        ...prev,
        [commentId]: isAlreadyLiked
      }));
    }
  };

  const toggleReplies = (commentId) => {
    setExpandedReplies(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  const getReplyCount = (commentId) => {
    return comments.filter(comment => comment.parent_id === commentId).length;
  };

  const handleShare = () => {
    setShareModalVisible(true);
  };

  const handleCopyLink = () => {
    const postUrl = `${window.location.origin}/Aezop-community/discussion/${postId}`;
    navigator.clipboard.writeText(postUrl)
      .then(() => message.success('Link copied to clipboard!'))
      .catch(() => message.error('Failed to copy link'));
  };

  const renderCommentActions = (comment, isOwner) => {
    const replyCount = getReplyCount(comment.id);
    const isLiked = likedComments[comment.id];
    const isExpanded = expandedReplies[comment.id];

    return (
      <Space size="middle" style={{ fontSize: '13px', color: '#65676B' }}>
        <Tooltip title="Like">
          <Button 
            type="text" 
            size="small" 
            icon={isLiked ? <LikeFilled style={{ color: '#1877F2' }} /> : <LikeOutlined />}
            onClick={() => handleLikeComment(comment.id)}
          >
            {comment.likes_count || 0} Like{comment.likes_count !== 1 ? 's' : ''}
          </Button>
        </Tooltip>
        
        <Tooltip title="Reply">
          <Button 
            type="text" 
            size="small" 
            icon={<MessageOutlined />}
            onClick={() => setReplyingTo(comment.id)}
          >
            Reply
          </Button>
        </Tooltip>
        
        {replyCount > 0 && (
          <Button 
            type="text" 
            size="small"
            onClick={() => toggleReplies(comment.id)}
          >
            {isExpanded ? 'Hide' : 'View'} {replyCount} {replyCount === 1 ? 'reply' : 'replies'}
          </Button>
        )}
        
        {isOwner && (
          <Dropdown
            overlay={
              <Menu>
                <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => showEditModal(comment)}>
                  Edit
                </Menu.Item>
                <Menu.Item 
                  key="delete" 
                  icon={<DeleteOutlined />} 
                  danger
                  onClick={() => handleDeleteComment(comment.id)}
                >
                  Delete
                </Menu.Item>
              </Menu>
            }
            trigger={['click']}
            placement="bottomRight"
          >
            <Button type="text" icon={<EllipsisOutlined />} size="small" />
          </Dropdown>
        )}
      </Space>
    );
  };

  const renderComments = (commentList, parentId = null, depth = 0) => {
    const filteredComments = commentList
      .filter(comment => comment.parent_id === parentId)
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    if (filteredComments.length === 0 && parentId === null) {
      return (
        <div style={{ textAlign: 'center', padding: '20px', color: '#8a8d91' }}>
          <MessageOutlined style={{ fontSize: '24px', marginBottom: '8px' }} />
          <p>No comments yet. Be the first to comment!</p>
        </div>
      );
    }

    return filteredComments.map(comment => {
      const isOwner = user && user.id === comment.member_id;
      const authorName = comment.member?.name || comment.guest_name || 'Anonymous';
      const replyCount = getReplyCount(comment.id);
      const isExpanded = expandedReplies[comment.id];
      
      return (
        <div key={comment.id} style={{ 
          marginBottom: '16px',
          marginLeft: depth > 0 ? '44px' : '0',
          position: 'relative'
        }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Avatar 
              size="default" 
              src={comment.member?.avatar} 
              icon={!comment.member?.avatar && <UserOutlined />} 
            />
            
            <div style={{ flex: 1 }}>
              <div style={{ 
                background: '#f0f2f5', 
                padding: '8px 12px', 
                borderRadius: '18px',
                marginBottom: '4px'
              }}>
                <div>
                  <Text strong style={{ fontSize: '13px' }}>{authorName}</Text>
                  <Text type="secondary" style={{ fontSize: '11px', marginLeft: '8px' }}>
                    {new Date(comment.created_at).toLocaleString()}
                  </Text>
                </div>
                <Paragraph style={{ 
                  margin: 0, 
                  whiteSpace: 'pre-wrap', 
                  fontSize: '14px',
                  lineHeight: '1.4'
                }}>
                  {comment.content}
                </Paragraph>
              </div>
              
              {renderCommentActions(comment, isOwner)}
              
              {replyingTo === comment.id && (
                <CommentForm
                  user={user}
                  postId={postId}
                  parentId={comment.id}
                  onCommentPosted={handleCommentPosted}
                  onCancel={() => setReplyingTo(null)}
                  placeholder="Write a reply..."
                />
              )}
            </div>
          </div>
          
          {replyCount > 0 && isExpanded && (
            <div style={{ marginTop: '12px' }}>
              {renderComments(commentList, comment.id, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  if (loading) {
    return (
      <Layout style={{ background: '#f8f9fa', minHeight: '100vh', paddingTop: '80px' }}>
        <AezopNavbar />
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <Spin size="large" />
        </div>
      </Layout>
    );
  }

  if (!post) {
    return (
      <Layout style={{ background: '#f8f9fa', minHeight: '100vh', paddingTop: '80px' }}>
        <AezopNavbar />
        <Content style={{ padding: '50px', textAlign: 'center' }}>
          <Title level={3}>Post not found.</Title>
          <Button type="primary">
            <Link to="/Aezop-community">Back to Community</Link>
          </Button>
        </Content>
      </Layout>
    );
  }

  const postUrl = `${window.location.origin}/Aezop-community/discussion/${postId}`;
  const postTitle = post ? post.title : '';

  return (
    <Layout style={{ background: '#f8f9fa', minHeight: '100vh', paddingTop: '80px' }}>
      <AezopNavbar />
      <Content style={{ maxWidth: '800px', margin: '0 auto', padding: '24px' }}>
        <Card style={{ borderRadius: '8px', boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)' }}>
          <Title level={2} style={{ marginBottom: '16px' }}>{post.title}</Title>
          <Space size="small" style={{ marginBottom: '16px' }}>
            <Avatar src={post.member?.avatar} icon={<UserOutlined />} />
            <Text strong>{post.member?.name || 'Guest'}</Text>
            <Text type="secondary">•</Text>
            <Text type="secondary">
              <CalendarOutlined /> {new Date(post.created_at).toLocaleDateString()}
            </Text>
          </Space>
          
          <Paragraph style={{ 
            marginBottom: '16px', 
            fontSize: '16px', 
            whiteSpace: 'pre-wrap',
            lineHeight: '1.6'
          }}>
            {post.content}
          </Paragraph>
          
          {post.catagorys && post.catagorys.length > 0 && (
            <div style={{ marginTop: '16px' }}>
              {post.catagorys.map(category => (
                <Tag key={category.id} color="blue">{category.name}</Tag>
              ))}
            </div>
          )}
          
          <Divider style={{ margin: '16px 0' }} />
          
          <Space style={{ color: '#65676B', fontSize: '15px' }}>
            <Tooltip title={isLiked ? 'Unlike' : 'Like'}>
              <Button 
                type="text" 
                icon={isLiked ? <LikeFilled style={{ color: '#1877F2' }} /> : <LikeOutlined />}
                size="small" 
                onClick={handleLikePost}
              >
                {likesCount} Like{likesCount !== 1 ? 's' : ''}
              </Button>
            </Tooltip>
            <Button 
              type="text" 
              icon={<MessageOutlined />} 
              size="small" 
              onClick={() => setShowMainCommentForm(!showMainCommentForm)}
            >
              Comment
            </Button>
            <Button 
              type="text" 
              icon={<ShareAltOutlined />} 
              size="small"
              onClick={handleShare}
            >
              Share
            </Button>
          </Space>
        </Card>

        <Card 
          id="comment-form"
          style={{ marginTop: '24px', borderRadius: '8px', boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)' }}
          bodyStyle={{ padding: '16px' }}
        >
          <Title level={4} style={{ marginBottom: '16px' }}>
            {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
          </Title>
          
          {showMainCommentForm && (
            <>
              <CommentForm
                user={user}
                postId={postId}
                onCommentPosted={handleCommentPosted}
                onCancel={() => setShowMainCommentForm(false)}
                placeholder="What are your thoughts?"
              />
              <Divider style={{ margin: '16px 0' }} />
            </>
          )}
          
          <div style={{ marginTop: '16px' }}>
            {renderComments(comments)}
          </div>
        </Card>
      </Content>

      <Modal
        title="Edit Comment"
        visible={isEditModalVisible}
        onCancel={() => setIsEditModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsEditModalVisible(false)}>
            Cancel
          </Button>,
          <Button 
            key="submit" 
            type="primary" 
            onClick={() => editForm.submit()}
          >
            Update Comment
          </Button>,
        ]}
        destroyOnClose
      >
        <Form form={editForm} onFinish={handleEditSubmit}>
          <Form.Item name="content" rules={[{ required: true }]}>
            <TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={
          <div style={{ textAlign: 'center', fontSize: '22px', fontWeight: 'bold' }}>
            Share with Friends
          </div>
        }
        visible={shareModalVisible}
        onCancel={() => setShareModalVisible(false)}
        footer={null}
        width={400}
        centered
      >
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <Paragraph style={{ marginBottom: '25px', fontSize: '16px' }}>
            Share this post with your friends!
          </Paragraph>
          <Title level={5} style={{ textAlign: 'left', marginBottom: '10px' }}>Share your link</Title>
          <Input
            value={postUrl}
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
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`}
              target="_blank"
              style={{ backgroundColor: '#1877F2', border: 'none' }}
              icon={<FacebookOutlined style={{ color: 'white' }} />}
            />
            <Button
              shape="circle"
              size="large"
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(postUrl)}&text=${encodeURIComponent(postTitle)}`}
              target="_blank"
              style={{ backgroundColor: '#000000', border: 'none' }}
              icon={<XOutlined style={{ color: 'white' }} />}
            />
            <Button
              shape="circle"
              size="large"
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(postTitle + " " + postUrl)}`}
              target="_blank"
              style={{ backgroundColor: '#25D366', border: 'none' }}
              icon={<WhatsAppOutlined style={{ color: 'white' }} />}
            />
            <Button
              shape="circle"
              size="large"
              href={`https://t.me/share/url?url=${encodeURIComponent(postUrl)}&text=${encodeURIComponent(postTitle)}`}
              target="_blank"
              style={{ backgroundColor: '#2AABEE', border: 'none' }}
              icon={<TelegramIcon style={{ color: 'white' }} />}
            />
            <Button
              shape="circle"
              size="large"
              href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(postUrl)}&title=${encodeURIComponent(postTitle)}`}
              target="_blank"
              style={{ backgroundColor: '#0A66C2', border: 'none' }}
              icon={<LinkedinOutlined style={{ color: 'white' }} />}
            />
          </Space>
        </div>
      </Modal>
    </Layout>
  );
};

export default DiscussionPage;