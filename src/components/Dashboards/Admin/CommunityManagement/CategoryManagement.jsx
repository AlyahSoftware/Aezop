import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, message, Space, Grid, Tooltip } from 'antd';
import { DeleteOutlined, SearchOutlined, PlusOutlined, EditOutlined } from '@ant-design/icons';
import axios from '../../../../api/axiosConfig';

const { TextArea } = Input;
const { useBreakpoint } = Grid;

const CategoryManagement = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [createModalVisible, setCreateModalVisible] = useState(false);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [form] = Form.useForm();
    const [editCategoryId, setEditCategoryId] = useState(null);
    const screens = useBreakpoint(); // detect mobile/desktop

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/community/catagorys');
            setCategories(response.data.map(c => ({ ...c, post_count: c.posts_count })));
        } catch (error) {
            message.error('Failed to load categories');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (values) => {
        try {
            await axios.post('/admin/community/catagorys', values, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            message.success('Category created successfully');
            setCreateModalVisible(false);
            form.resetFields();
            fetchCategories();
        } catch (error) {
            console.error('Create error:', error.response?.data);
            message.error(error.response?.data?.message || 'Failed to create category');
        }
    };

    const handleUpdate = async (values) => {
        try {
            await axios.put(`/admin/community/catagorys/${editCategoryId}`, values, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            message.success('Category updated successfully');
            setEditModalVisible(false);
            form.resetFields();
            fetchCategories();
        } catch (error) {
            console.error('Update error:', error.response?.data);
            message.error(error.response?.data?.message || 'Failed to update category');
        }
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/admin/community/catagorys/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            message.success('Category deleted successfully');
            fetchCategories();
        } catch (error) {
            console.error('Delete error:', error.response?.data);
            message.error(error.response?.data?.message || 'Failed to delete category');
        }
    };

    const handleEdit = (category) => {
        setEditCategoryId(category.id);
        form.setFieldsValue({
            name: category.name,
            description: category.description
        });
        setEditModalVisible(true);
    };

    const filteredCategories = categories.filter(cat => 
        cat.name?.toLowerCase().includes(searchText.toLowerCase())
    );

    const categoryColumns = [
        { title: 'Name', dataIndex: 'name', key: 'name', sorter: (a, b) => a.name.localeCompare(b.name) },
        { title: 'Description', dataIndex: 'description', key: 'description' },
        { title: 'Post Count', dataIndex: 'post_count', key: 'post_count', sorter: (a, b) => a.post_count - b.post_count },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    {screens.md ? (
                        <>
                            <Button icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
                            <Button icon={<DeleteOutlined />} danger onClick={() => handleDelete(record.id)}>Delete</Button>
                        </>
                    ) : (
                        <>
                            <Tooltip title="Edit">
                                <Button 
                                    icon={<EditOutlined />} 
                                    size="small" 
                                    onClick={() => handleEdit(record)} 
                                />
                            </Tooltip>
                            <Tooltip title="Delete">
                                <Button 
                                    icon={<DeleteOutlined />} 
                                    size="small" 
                                    danger 
                                    onClick={() => handleDelete(record.id)} 
                                />
                            </Tooltip>
                        </>
                    )}
                </Space>
            ),
        },
    ];

    return (
        <div>
            {/* Search + Create in one row */}
            <div 
              style={{ 
                marginBottom: 16, 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                flexWrap: 'wrap', 
                gap: '10px' 
              }}
            >
                {screens.md ? (
                    <Input 
                        prefix={<SearchOutlined />} 
                        placeholder="Search categories..." 
                        value={searchText}
                        allowClear
                        onChange={(e) => setSearchText(e.target.value)} 
                        style={{ width: 250 }} 
                    />
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Input
                            prefix={<SearchOutlined />}
                            placeholder="Search..."
                            value={searchText}
                            allowClear
                            onChange={(e) => setSearchText(e.target.value)}
                            style={{ width: 140 }}
                            size="small"
                        />
                    </div>
                )}

                <Button 
                    type="primary" 
                    icon={<PlusOutlined />} 
                    onClick={() => setCreateModalVisible(true)}
                >
                    {screens.md && "Create Category"}
                </Button>
            </div>
            
            {/* Table Wrapper for Mobile Scroll */}
            <div style={{ overflowX: 'auto' }}>
                <Table
                    columns={categoryColumns}
                    dataSource={filteredCategories}
                    loading={loading}
                    rowKey="id"
                    pagination={{ pageSize: 10, showSizeChanger: true, pageSizeOptions: ['5', '10', '20', '50'] }}
                    scroll={{ x: 600 }} 
                />
            </div>

            {/* Create Modal */}
            <Modal
                title="Create New Category"
                open={createModalVisible}
                onCancel={() => setCreateModalVisible(false)}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item 
                        name="name" 
                        label="Category Name" 
                        rules={[{ required: true, message: 'Please enter a category name' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item name="description" label="Description">
                        <TextArea rows={4} />
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" block>Create</Button>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Edit Modal */}
            <Modal
                title="Edit Category"
                open={editModalVisible}
                onCancel={() => setEditModalVisible(false)}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={handleUpdate}>
                    <Form.Item 
                        name="name" 
                        label="Category Name" 
                        rules={[{ required: true, message: 'Please enter a category name' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item name="description" label="Description">
                        <TextArea rows={4} />
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" block>Update</Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default CategoryManagement;
