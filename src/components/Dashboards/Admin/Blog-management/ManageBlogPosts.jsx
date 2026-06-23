import React, { useState, useEffect } from 'react';
import {
    Table, Button, Modal, Form, Input, Select, Switch, Tag, Space, DatePicker, Row, Col, Upload, Dropdown, Menu, Popconfirm, Alert, Card, Typography, Layout, Grid
} from 'antd';
import {
    PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, MoreOutlined, UploadOutlined, StarOutlined
} from '@ant-design/icons';
import axios from '../../../../api/axiosConfig';
import moment from 'moment';
import TiptapEditor from './MyEditor'; // Correctly imported
import 'antd/dist/reset.css';

const { Option } = Select;
const { Dragger } = Upload;
const { Title } = Typography;
const { Content } = Layout;
const { useBreakpoint } = Grid;

const ManageBlogPosts = () => {
    const [posts, setPosts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingPost, setEditingPost] = useState(null);
    const [isViewModalVisible, setIsViewModalVisible] = useState(false);
    const [viewingPost, setViewingPost] = useState(null);
    const [form] = Form.useForm();
    const [fileList, setFileList] = useState([]);
    // State for the new Alert-based notification system
    const [notification, setNotification] = useState(null);
    const screens = useBreakpoint();

    // useEffect to auto-dismiss the notification alert after 3 seconds
    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => setNotification(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    const fetchPosts = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/admin/blog/posts');
            setPosts(response.data.data);
        // eslint-disable-next-line no-unused-vars
        } catch (error) {
            setNotification({ type: 'error', message: 'Failed to load posts. Your session may have expired.' });
        } finally {
            setLoading(false);
        }
    };

    const fetchCategoriesAndTags = async () => {
        try {
            const [catResponse, tagResponse] = await Promise.all([
                axios.get('/admin/blog/categories'),
                axios.get('/admin/blog/tags')
            ]);
            setCategories(catResponse.data.data);
            setTags(tagResponse.data.data);
        // eslint-disable-next-line no-unused-vars
        } catch (error) {
            setNotification({ type: 'error', message: 'Failed to load categories or tags.' });
        }
    };

    useEffect(() => {
        fetchPosts();
        fetchCategoriesAndTags();
    }, []);

    const showModal = (post = null) => {
        setNotification(null); // Clear notifications when modal opens
        setEditingPost(post);
        if (post?.featured_image) {
            setFileList([{ uid: '-1', name: 'current_image.png', status: 'done', url: post.featured_image }]);
        } else {
            setFileList([]);
        }

        form.setFieldsValue({
            title: post?.title || '',
            excerpt: post?.excerpt || '',
           
            featured_image_url: post?.featured_image || '',
            category_id: post?.category_id || undefined,
            tags: post?.tags?.map(t => t.id) || [],
            status: post?.status || 'draft',
            is_featured: post?.is_featured || false,
            published_at: post?.published_at ? moment(post.published_at) : null,
        });
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        setEditingPost(null);
        form.resetFields();
        setFileList([]);
    };
    
    // ... (showViewModal and handleViewModalCancel remain the same)
    const showViewModal = (post) => {
        setViewingPost(post);
        setIsViewModalVisible(true);
    };

    const handleViewModalCancel = () => {
        setIsViewModalVisible(false);
        setViewingPost(null);
    };


    const onFinish = async (values) => {
        // ... (formData logic remains the same)
        const formData = new FormData();
        const isEditing = !!editingPost;

        const newImageFile = fileList.length > 0 && fileList[0].originFileObj;
        if (newImageFile) {
            formData.append('featured_image', newImageFile);
        } else if (values.featured_image_url) {
            formData.append('featured_image', values.featured_image_url);
        } else {
            formData.append('featured_image', '');
        }

        Object.entries(values).forEach(([key, value]) => {
            if (key === 'featured_image' || key === 'featured_image_url') return;
            if (key === 'is_featured') {
                formData.append(key, value ? 1 : 0);
            } else if (key === 'published_at' && value) {
                formData.append(key, value.format('YYYY-MM-DD HH:mm:ss'));
            } else if (key === 'tags' && Array.isArray(value)) {
                value.forEach(tagId => formData.append('tags[]', tagId));
            } else if (value !== undefined && value !== null) {
                formData.append(key, value);
            }
        });


        const url = isEditing
            ? `/admin/blog/posts/update/${editingPost.id}`
            : '/admin/blog/posts';

        try {
            await axios.post(url, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setNotification({ type: 'success', message: isEditing ? 'Post updated successfully!' : 'Post created successfully!' });
            fetchPosts();
            handleCancel();
        } catch (error) {
            if (error.response) {
                if (error.response.status === 422) {
                    const errors = error.response.data.errors;
                    const errorMessages = Object.values(errors).flat().join(' ');
                    setNotification({ type: 'error', message: `Validation Failed: ${errorMessages}` });
                } else {
                    setNotification({ type: 'error', message: error.response.data.message || 'An unexpected error occurred.' });
                }
            } else {
                setNotification({ type: 'error', message: 'An unexpected network error occurred.' });
            }
        }
    };

    // ... (handleStatusChange and handleFeaturedChange updated to use new notification)
    const handleStatusChange = async (post, newStatus) => {
        try {
            await axios.patch(`/admin/blog/posts/${post.id}/status`, { status: newStatus });
            setNotification({ type: 'success', message: `Post status changed to "${newStatus}"!` });
            fetchPosts();
        // eslint-disable-next-line no-unused-vars
        } catch (error) {
            setNotification({ type: 'error', message: 'Failed to update status.' });
        }
    };

    const handleFeaturedChange = async (post, newFeaturedState) => {
        try {
            const response = await axios.patch(`/admin/blog/posts/${post.id}/featured`, { is_featured: newFeaturedState });
            setNotification({ type: 'success', message: response.data.message || 'Featured status updated!' });
            fetchPosts();
        // eslint-disable-next-line no-unused-vars
        } catch (error) {
            setNotification({ type: 'error', message: 'Failed to update featured status.' });
        }
    };


    // handleDelete updated to use new notification and no longer needs window.confirm
    const handleDelete = async (id) => {
        try {
            await axios.delete(`/admin/blog/posts/${id}`);
            setNotification({ type: 'success', message: 'Post deleted successfully!' });
            setPosts(posts.filter(p => p.id !== id));
        // eslint-disable-next-line no-unused-vars
        } catch (error) {
            setNotification({ type: 'error', message: 'Failed to delete post.' });
        }
    };

    const columns = [
        // ... (other columns are fine)
        { title: 'Title', dataIndex: 'title', key: 'title', width: '25%' },
        { title: 'Author', dataIndex: ['author', 'name'], key: 'author', responsive: ['md'] },
        { title: 'Category', dataIndex: ['category', 'name'], key: 'category', responsive: ['lg'] },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: status => (
                <Tag color={status === 'published' ? 'green' : 'orange'}>
                    {status.toUpperCase()}
                </Tag>
            )
        },
        {
            title: 'Featured',
            dataIndex: 'is_featured',
            key: 'is_featured',
            render: isFeatured => isFeatured ? (
                <Tag icon={<StarOutlined />} color="gold">
                    Yes
                </Tag>
            ) : 'No'
        },
        {
            title: 'Published',
            dataIndex: 'published_at',
            key: 'published_at',
            render: date => date ? moment(date).format('YYYY-MM-DD') : 'N/A',
            responsive: ['md']
        },

        {
            title: 'Action',
            key: 'action',
            width: 160,
            render: (_, record) => {
                // ... (menu logic is fine)
                const menu = (
                    <Menu>
                        <Menu.Item key="1" onClick={() => handleStatusChange(record, 'published')} disabled={record.status === 'published'}>
                            Set as Published
                        </Menu.Item>
                        <Menu.Item key="2" onClick={() => handleStatusChange(record, 'draft')} disabled={record.status === 'draft'}>
                            Set as Draft
                        </Menu.Item>
                        <Menu.Divider />
                        <Menu.Item key="3" icon={<StarOutlined />} onClick={() => handleFeaturedChange(record, !record.is_featured)}>
                            {record.is_featured ? 'Remove from Featured' : 'Set as Featured'}
                        </Menu.Item>
                    </Menu>
                );
                return (
                    <Space size="small">
                        <Button type="text" icon={<EyeOutlined />} onClick={() => showViewModal(record)} style={{ color: '#1890ff' }} />
                        <Button type="text" icon={<EditOutlined />} onClick={() => showModal(record)} style={{ color: '#52c41a' }} />
                        
                        {/* FIX: Replaced Button with Popconfirm */}
                        <Popconfirm
                            title="Are you sure you want to delete this post permanently?"
                            onConfirm={() => handleDelete(record.id)}
                            okText="Yes, Delete"
                            cancelText="Cancel"
                            okButtonProps={{ danger: true }}
                        >
                            <Button type="text" icon={<DeleteOutlined />} style={{ color: '#ff4d4f' }} />
                        </Popconfirm>
                        
                        <Dropdown overlay={menu} trigger={['click']}>
                            <Button type="text" icon={<MoreOutlined />} />
                        </Dropdown>
                    </Space>
                );
            },
        },
    ];

    // ... (validator and uploadProps are fine)
    // const validateTiptap = (_, value) => {
    //     if (!value || value.replace(/<(.|\n)*?>/g, '').trim().length === 0) {
    //         return Promise.reject(new Error('Content cannot be empty!'));
    //     }
    //     return Promise.resolve();
    // };

    const uploadProps = {
        onRemove: () => {
            setFileList([]);
            form.setFieldsValue({ featured_image_url: '' });
        },
        beforeUpload: (file) => {
            setFileList([file]);
            return false;
        },
        fileList,
        listType: "picture-card",
        maxCount: 1,
    };

    return (
        <Layout style={{ background: '#fff', minHeight: '100vh', padding: 0 }}>
            <Content style={screens.md ? { margin: '16px', overflow: 'initial' } : { overflow: 'initial' }}>
                {/* FIX: Render the Alert component for notifications */}
                {notification && (
                    <Alert
                        message={notification.message}
                        type={notification.type}
                        showIcon
                        closable
                        onClose={() => setNotification(null)}
                        style={screens.md ? { margin: '16px 24px 0 24px' } : { margin: '0 0 16px 0' }}
                    />
                )}
                <Card
                    title={<Title level={3}>Manage Blog Posts</Title>}
                    extra={
                        <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()} size="large" shape={screens.md ? 'default' : 'circle'}>
                            {screens.md && 'Add New Post'}
                        </Button>
                    }
                    bodyStyle={screens.md ? { padding: '24px' } : { padding: '10px' }}
                    style={screens.md ? { margin: '16px 24px' } : { border: 'none', boxShadow: 'none' }}
                >
                    <Table columns={columns} dataSource={posts} rowKey="id" loading={loading} scroll={{ x: 'max-content' }} pagination={{ pageSize: 10, showSizeChanger: true }} />
                </Card>

                {/* --- Modals are unchanged, but will now function correctly --- */}
                <Modal
                    title={editingPost ? 'Edit Post' : 'Add New Post'}
                    open={isModalVisible}
                    onCancel={handleCancel}
                    footer={null}
                    width="90%"
                    style={{ maxWidth: '900px' }}
                    destroyOnClose
                >
                    <Form form={form} layout="vertical" onFinish={onFinish} style={{ marginTop: 16 }}>
                        {/* ... other form items */}
                        <Form.Item name="title" label="Title" rules={[{ required: true }]}>
                            <Input size="large" />
                        </Form.Item>
                        <Form.Item name="excerpt" label="Excerpt (Short Summary)">
                           <TiptapEditor />
                        </Form.Item>
                        
                        <Form.Item label="Featured Image">
                            <Dragger {...uploadProps}>
                                <p className="ant-upload-drag-icon">
                                    <UploadOutlined style={{ color: '#1890ff' }} />
                                </p>
                                <p className="ant-upload-text">Click or drag file to upload</p>
                                <p className="ant-upload-hint">Support for a single image upload.</p>
                            </Dragger>
                            <Form.Item name="featured_image_url" noStyle>
                                <Input
                                    placeholder="Or paste an image URL here"
                                    style={{ marginTop: 8 }}
                                    disabled={fileList.length > 0}
                                />
                            </Form.Item>
                        </Form.Item>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} md={12}>
                                <Form.Item
                                    name="category_id"
                                    label="Category"
                                    rules={[{ required: true }]}
                                >
                                    <Select
                                        placeholder="Select a category"
                                        allowClear
                                        size="large"
                                    >
                                        {categories.map(cat => (
                                            <Option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xs={24} md={12}>
                                <Form.Item name="tags" label="Tags">
                                    <Select
                                        mode="multiple"
                                        allowClear
                                        placeholder="Select tags"
                                        size="large"
                                    >
                                        {tags.map(tag => (
                                            <Option key={tag.id} value={tag.id}>
                                                {tag.name}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={8}>
                                <Form.Item
                                    name="status"
                                    label="Status"
                                    rules={[{ required: true }]}
                                >
                                    <Select size="large">
                                        <Option value="draft">Draft</Option>
                                        <Option value="published">Published</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={8}>
                                <Form.Item name="published_at" label="Publish Date">
                                    <DatePicker
                                        showTime
                                        format="YYYY-MM-DD HH:mm:ss"
                                        style={{ width: '100%' }}
                                        size="large"
                                    />
                                </Form.Item>
                            </Col>
                            <Col xs={24} sm={8}>
                                <Form.Item
                                    name="is_featured"
                                    label="Featured Post"
                                    valuePropName="checked"
                                >
                                    <Switch />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Form.Item style={{ textAlign: 'right', marginTop: '16px' }}>
                            <Button onClick={handleCancel} style={{ marginRight: 8 }} size="large">Cancel</Button>
                            <Button type="primary" htmlType="submit" size="large">{editingPost ? 'Update Post' : 'Submit Post'}</Button>
                        </Form.Item>
                    </Form>
                </Modal>
                <Modal
                    title={viewingPost?.title}
                    open={isViewModalVisible}
                    onCancel={handleViewModalCancel}
                    footer={[
                        <Button
                            key="back"
                            onClick={handleViewModalCancel}
                            size="large"
                        >
                            Close
                        </Button>
                    ]}
                    width="90%"
                    style={{ maxWidth: '800px' }}
                >
                    {viewingPost && (
                        <Card bodyStyle={{ padding: screens.md ? '24px' : '10px' }}>
                            {viewingPost.featured_image && (
                                <img
                                    src={viewingPost.featured_image}
                                    alt={viewingPost.title}
                                    style={{
                                        width: '100%',
                                        maxHeight: '300px',
                                        objectFit: 'cover',
                                        marginBottom: '16px'
                                    }}
                                />
                            )}
                            <p><strong>Author:</strong> {viewingPost.author?.name}</p>
                            <p><strong>Category:</strong> {viewingPost.category?.name}</p>
                            <p>
                                <strong>Status:</strong>
                                <Tag
                                    color={viewingPost.status === 'published' ? 'green' : 'orange'}
                                    style={{ marginLeft: '8px' }}
                                >
                                    {viewingPost.status.toUpperCase()}
                                </Tag>
                            </p>
                            <p>
                                <strong>Featured:</strong>
                                {viewingPost.is_featured ? (
                                    <Tag
                                        icon={<StarOutlined />}
                                        color="gold"
                                        style={{ marginLeft: '8px' }}
                                    >
                                        Yes
                                    </Tag>
                                ) : 'No'}
                            </p>
                            <p>
                                <strong>Published Date:</strong> {viewingPost.published_at
                                    ? moment(viewingPost.published_at).format('MMMM Do YYYY, h:mm a')
                                    : 'Not Published'}
                            </p>
                            <p>
                                <strong>Tags:</strong>
                                {viewingPost.tags.length > 0
                                    ? viewingPost.tags.map(tag => (
                                        <Tag
                                            key={tag.id}
                                            style={{ marginLeft: '8px' }}
                                        >
                                            {tag.name}
                                        </Tag>
                                    ))
                                    : 'None'}
                            </p>
                            <hr style={{ margin: '16px 0' }} />
                            <h4>Excerpt(Short Summary):</h4>
                            <div
                                dangerouslySetInnerHTML={{ __html: viewingPost.excerpt || 'No excerpt provided.' }}
                                style={{ lineHeight: '1.6' }}
                            />
                            <hr style={{ margin: '16px 0' }} />
                            
                        </Card>
                    )}
                </Modal>
            </Content>
        </Layout>
    );
};

export default ManageBlogPosts;