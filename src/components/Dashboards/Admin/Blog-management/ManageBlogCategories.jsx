import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Space, Popconfirm, Alert } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
// Import the configured axios instance
import axios from '../../../../api/axiosConfig'; // Adjust the import path if necessary

const ManageBlogCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [notification, setNotification] = useState(null);
    const [form] = Form.useForm();

    // MODIFICATION: Add a useEffect to automatically clear the notification after a few seconds
    useEffect(() => {
        if (notification) {
            // Set a timer to hide the notification after 3 seconds
            const timer = setTimeout(() => {
                setNotification(null);
            }, 3000); // 3000 milliseconds = 3 seconds

            // Cleanup function: If the component unmounts or the notification changes,
            // clear the previously set timer to avoid memory leaks.
            return () => clearTimeout(timer);
        }
    }, [notification]); // This effect will re-run whenever the notification state changes.

    // [READ] Fetch all categories from the API
    const fetchCategories = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/admin/blog/categories');
            setCategories(response.data.data);
        } catch (error) {
            console.error('Failed to load categories:', error);
            setNotification({ type: 'error', message: 'Failed to load categories.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const showModal = (category = null) => {
        setNotification(null);
        setEditingCategory(category);
        if (category) {
            form.setFieldsValue({
                name: category.name,
                description: category.description,
            });
        } else {
            form.resetFields();
        }
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        setEditingCategory(null);
        form.resetFields();
    };

    // [CREATE / UPDATE] Handle form submission
    const onFinish = async (values) => {
        const isEditing = !!editingCategory;
        const successAction = isEditing ? 'updated' : 'created';
        const url = isEditing ? `/admin/blog/categories/${editingCategory.id}` : '/admin/blog/categories';
        const method = isEditing ? 'put' : 'post';

        try {
            await axios[method](url, values);
            setNotification({ type: 'success', message: `Category ${successAction} successfully.` });
            fetchCategories();
            handleCancel();
        } catch (error) {
            const errorMsg = error.response?.data?.message || `Failed to ${successAction} category.`;
            console.error(`Operation failed for ${successAction}:`, error.response || error);
            setNotification({ type: 'error', message: errorMsg });
        }
    };

    // [DELETE] Handle the deletion of a category
    const handleDelete = async (id) => {
        try {
            await axios.delete(`/admin/blog/categories/${id}`);
            setNotification({ type: 'success', message: 'Category deleted successfully.' });
            fetchCategories();
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Failed to delete category.';
            console.error('Delete operation failed:', error.response || error);
            setNotification({ type: 'error', message: errorMsg });
        }
    };

    const columns = [
        { 
            title: 'Name', 
            dataIndex: 'name', 
            key: 'name',
            responsive: ['xs', 'sm', 'md', 'lg', 'xl'] // Show on all breakpoints
        },
        { 
            title: 'Description', 
            dataIndex: 'description', 
            key: 'description',
            responsive: ['sm', 'md', 'lg', 'xl'] // Hide on xs (mobile)
        },
        { 
            title: 'Post Count', 
            dataIndex: 'posts_count', 
            key: 'posts_count', 
            align: 'center',
            responsive: ['xs', 'sm', 'md', 'lg', 'xl'] // Show on all breakpoints
        },
        {
            title: 'Action',
            key: 'action',
            responsive: ['xs', 'sm', 'md', 'lg', 'xl'], // Show on all breakpoints
            render: (_, record) => (
                <Space>
                    <Button icon={<EditOutlined />} onClick={() => showModal(record)} size="small">Edit</Button>
                    <Popconfirm
                        title="Delete this category permanently?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="OK"
                        cancelText="Cancel"
                        okButtonProps={{ danger: true }}
                        icon={<ExclamationCircleOutlined style={{ color: '#ffc069' }} />}
                    >
                        <Button icon={<DeleteOutlined />} danger size="small">Delete</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div>
            {notification && (
                <Alert
                    message={notification.message}
                    type={notification.type}
                    showIcon
                    closable
                    onClose={() => setNotification(null)}
                    style={{ marginBottom: 16 }}
                />
            )}
            <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()} style={{ marginBottom: 16 }}>
                Add New Category
            </Button>
            <Table 
                columns={columns} 
                dataSource={categories} 
                rowKey="id" 
                loading={loading}
                scroll={{ x: true }} // Enable horizontal scroll on small screens
                size="middle" // Slightly smaller row height for better mobile fit
            />
            <Modal
                title={editingCategory ? 'Edit Category' : 'Add New Category'}
                open={isModalVisible}
                onCancel={handleCancel}
                onOk={() => form.submit()}
                destroyOnClose
            >
                <Form form={form} layout="vertical" onFinish={onFinish}>
                    <Form.Item name="name" label="Category Name" rules={[{ required: true, message: 'Please input the category name!' }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="description" label="Description">
                        <Input.TextArea rows={4} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default ManageBlogCategories;