import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Space, Popconfirm, Alert } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import axios from '../../../../api/axiosConfig'; // Adjust the import path if necessary

const ManageBlogTags = () => {
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingTag, setEditingTag] = useState(null);
    const [notification, setNotification] = useState(null);
    const [form] = Form.useForm();

    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => {
                setNotification(null);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    const fetchTags = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/admin/blog/tags');
            setTags(response.data.data);
        } catch (error) {
            console.error('Failed to load tags:', error);
            setNotification({ type: 'error', message: 'Failed to load tags.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTags();
    }, []);

    const showModal = (tag = null) => {
        setNotification(null);
        setEditingTag(tag);
        form.setFieldsValue({ name: tag?.name || '' });
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        setEditingTag(null);
        form.resetFields();
    };

    const onFinish = async (values) => {
        const isEditing = !!editingTag;
        const successAction = isEditing ? 'updated' : 'created';
        const url = isEditing ? `/admin/blog/tags/${editingTag.id}` : '/admin/blog/tags';
        const method = isEditing ? 'put' : 'post';

        try {
            await axios[method](url, values);
            setNotification({ type: 'success', message: `Tag ${successAction} successfully.` });
            fetchTags();
            handleCancel();
        } catch (error) {
            if (error.response && error.response.status === 422) {
                const validationErrors = error.response.data.errors;
                const errorFields = Object.keys(validationErrors).map(key => ({
                    name: key,
                    errors: validationErrors[key],
                }));
                form.setFields(errorFields);
                setNotification({ type: 'error', message: 'Please correct the form errors.' });
            } else {
                const errorMsg = error.response?.data?.message || 'Operation failed';
                console.error('Operation failed:', error.response?.data);
                setNotification({ type: 'error', message: errorMsg });
            }
        }
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/admin/blog/tags/${id}`);
            setNotification({ type: 'success', message: 'Tag deleted successfully.' });
            fetchTags();
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Failed to delete tag';
            setNotification({ type: 'error', message: errorMsg });
            console.error('Delete operation failed:', error.response || error);
        }
    };

    const columns = [
        { title: 'Name', dataIndex: 'name', key: 'name' },
        { title: 'Post Count', dataIndex: 'posts_count', key: 'posts_count', align: 'center' },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <Space size="small">
                    <Button
                        icon={<EditOutlined />}
                        onClick={() => showModal(record)}
                        className="w-8 h-8 flex items-center justify-center"
                        type="text"
                    />
                    <Popconfirm
                        title="Delete this tag permanently?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="OK"
                        cancelText="Cancel"
                        okButtonProps={{ danger: true }}
                        icon={<ExclamationCircleOutlined style={{ color: '#ffc069' }} />}
                    >
                        <Button
                            icon={<DeleteOutlined />}
                            className="w-8 h-8 flex items-center justify-center"
                            type="text"
                            danger
                        />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div className="p-4 sm:p-6 max-w-full mx-auto">
            {notification && (
                <Alert
                    message={notification.message}
                    type={notification.type}
                    showIcon
                    closable
                    onClose={() => setNotification(null)}
                    className="mb-4"
                />
            )}
            <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => showModal()}
                className="mb-4 w-full sm:w-auto"
            >
                Add New Tag
            </Button>
            <div className="overflow-x-auto">
                <Table
                    columns={columns}
                    dataSource={tags}
                    rowKey="id"
                    loading={loading}
                    className="min-w-full"
                    scroll={{ x: 'max-content' }}
                    pagination={{ responsive: true }}
                />
            </div>
            <Modal
                title={editingTag ? 'Edit Tag' : 'Add New Tag'}
                open={isModalVisible}
                onCancel={handleCancel}
                onOk={() => form.submit()}
                destroyOnClose
                className="w-full max-w-md mx-auto"
                footer={[
                    <Button key="cancel" onClick={handleCancel}>
                        Cancel
                    </Button>,
                    <Button key="submit" type="primary" onClick={() => form.submit()}>
                        {editingTag ? 'Update' : 'Create'}
                    </Button>,
                ]}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    autoComplete="off"
                    className="mt-4"
                >
                    <Form.Item
                        name="name"
                        label="Tag Name"
                        rules={[{ required: true, message: 'Please input the tag name!' }]}
                    >
                        <Input className="w-full" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default ManageBlogTags;