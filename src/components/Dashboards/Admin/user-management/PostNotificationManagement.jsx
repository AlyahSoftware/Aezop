/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Spin, Card, Space, Popconfirm, Tag, Row, Col, Statistic, Tabs } from 'antd';
// ASSUMPTION: Added deleteSentAdminNotification to api.js
import { fetchAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement, fetchUsers, sendAdminNotification, fetchRoles, fetchSentAdminNotifications, deleteSentAdminNotification } from '../../../../services/api';
import { CheckCircleOutlined, CloseCircleOutlined, SendOutlined, SearchOutlined, DeleteOutlined, EditOutlined, MessageOutlined, UserOutlined } from '@ant-design/icons';

const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

// Define Ant Design color palette for consistency
const PRIMARY_COLOR = '#1890ff'; // Blue
const SUCCESS_COLOR = '#52c41a'; // Green
const WARNING_COLOR = '#faad14'; // Gold/Orange
const INFO_COLOR = '#0050b3'; // Dark Blue for Email
const ACCENT_COLOR = '#722ed1'; // Purple for Both
const ERROR_COLOR = '#f5222d'; // Red

// -----------------------------------------------------------------------------
// FIX: Define the SendNotificationModal as a separate, memoized component
//      This prevents unnecessary re-rendering/re-mounting when parent state changes.
// -----------------------------------------------------------------------------
const SendNotificationModalComponent = React.memo(({
    isSendNotificationModalVisible,
    setIsSendNotificationModalVisible,
    formAdminNotification,
    handleAdminNotificationSubmit,
    handleRoleChange,
    loading,
    users,
    roles,
    fetchUserData // Keep this for role change logic, but removed from open/cancel
}) => {
    // Helper to handle modal close and form reset without redundant fetchUserData()
    const onModalClose = () => {
        setIsSendNotificationModalVisible(false);
        formAdminNotification.resetFields();
        // Reset to initial values. The initial user list is already available from useEffect.
        formAdminNotification.setFieldsValue({ role_id: 'all', recipient_type: 'all', type: 'in-app' });
        // FIX: Removed the redundant fetchUserData() call here
    };

    return (
        <Modal
            title={<Space><SendOutlined /> Send New Admin Notification</Space>}
            open={isSendNotificationModalVisible}
            onCancel={onModalClose}
            footer={null}
            width={window.innerWidth < 768 ? '95%' : 650}
            maskClosable={!loading}
            destroyOnClose={true} // Important to reset form on close
        >
            <Spin spinning={loading}>
                <Form form={formAdminNotification} onFinish={handleAdminNotificationSubmit} layout="vertical" initialValues={{ role_id: 'all', recipient_type: 'all', type: 'in-app' }}>
                    <Row gutter={16}>
                        <Col span={24} md={12}>
                            <Form.Item
                                name="role_id"
                                label="Recipient Role"
                                rules={[{ required: true, message: 'Please select a role or all roles' }]}
                            >
                                <Select placeholder="Select a role" onChange={handleRoleChange}>
                                    <Option value="all">All Roles</Option>
                                    {roles.map((role) => (<Option key={role.id} value={role.name}>{role.name}</Option>))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={24} md={12}>
                            <Form.Item
                                name="recipient_type"
                                label="Recipient Selection"
                                rules={[{ required: true, message: 'Please select a recipient type' }]}
                            >
                                <Select placeholder="Select recipient type">
                                    <Option value="all">All Users (Based on Role)</Option>
                                    <Option value="specific">Specific Users</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item
                        noStyle
                        shouldUpdate={(prevValues, currentValues) => prevValues.recipient_type !== currentValues.recipient_type || prevValues.role_id !== currentValues.role_id}
                    >
                        {({ getFieldValue }) =>
                            getFieldValue('recipient_type') === 'specific' ? (
                                <Form.Item
                                    name="user_ids"
                                    label={`Recipients (${users.length} available)`}
                                    rules={[{ required: true, message: 'Please select at least one recipient' }]}
                                >
                                    <Select
                                        mode="multiple"
                                        placeholder="Select users"
                                        style={{ width: '100%' }}
                                        showSearch
                                        optionFilterProp="children"
                                        filterOption={(input, option) =>
                                            option.children.toLowerCase().includes(input.toLowerCase())
                                        }
                                        loading={!users.length && getFieldValue('role_id') && getFieldValue('role_id') !== 'all'}
                                    >
                                        {users.map((user) => (
                                            <Option key={user.id} value={user.id}>
                                                {user.name} ({user.email}) - Role: {user.role?.name || 'N/A'}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            ) : null
                        }
                    </Form.Item>
                    <Form.Item
                        name="title"
                        label="Notification Title"
                        rules={[{ required: true, message: 'Please enter the notification title' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="message"
                        label="Message Content"
                        rules={[{ required: true, message: 'Please enter the notification message' }]}
                    >
                        <TextArea rows={4} />
                    </Form.Item>
                    <Form.Item
                        name="type"
                        label="Delivery Type"
                        rules={[{ required: true, message: 'Please select a notification type' }]}
                    >
                        <Select placeholder="Select delivery type">
                            <Option value="in-app">In-App Notification</Option>
                            <Option value="email">Email</Option>
                            <Option value="both">Both (In-App & Email)</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item style={{ marginTop: '24px' }}>
                        <Button type="primary" htmlType="submit" loading={loading} icon={<SendOutlined />} block>
                            Send Admin Notification
                        </Button>
                    </Form.Item>
                </Form>
            </Spin>
        </Modal>
    );
});
// -----------------------------------------------------------------------------
// End of SendNotificationModalComponent
// -----------------------------------------------------------------------------


const AnnouncementAdminNotificationManagement = () => {
    // --- State Management ---
    const [announcements, setAnnouncements] = useState([]);
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [sentNotifications, setSentNotifications] = useState([]); // New state for sent notifications
    const [isAnnouncementModalVisible, setIsAnnouncementModalVisible] = useState(false);
    const [isSendNotificationModalVisible, setIsSendNotificationModalVisible] = useState(false); // NEW STATE
    const [isEditMode, setIsEditMode] = useState(false);
    const [currentAnnouncement, setCurrentAnnouncement] = useState(null);
    const [formAnnouncement] = Form.useForm();
    const [formAdminNotification] = Form.useForm();
    const [loading, setLoading] = useState(true);
    const [messageApi, contextHolder] = message.useMessage();
    const [searchText, setSearchText] = useState('');
    const [selectedRowKeys, setSelectedRowKeys] = useState([]); // For Announcement bulk actions
    const [selectedSentNotificationKeys, setSelectedSentNotificationKeys] = useState([]); // New: For Sent Notification bulk actions
    const [activeTab, setActiveTab] = useState('announcements'); // Initial tab
    // Announcement Stats
    const [announcementStats, setAnnouncementStats] = useState({
        totalAnnouncements: 0,
        publishedAnnouncements: 0,
    });
    // Sent Notification Stats
    const [notificationStats, setNotificationStats] = useState({
        totalBroadcasts: 0,
        inAppCount: 0,
        emailCount: 0,
        bothCount: 0,
    });
    // Announcement Pagination
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0,
        pageSizeOptions: ['10', '20', '50'],
        showSizeChanger: true,
        showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} announcements`,
    });
    // Sent Notification Pagination
    const [sentNotificationPagination, setSentNotificationPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0,
        pageSizeOptions: ['10', '20', '50'],
        showSizeChanger: true,
        showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} sent notifications`,
    });
    // --- Helper Functions ---
    const getRoleIdByName = useCallback((roleName) => {
        if (roleName === 'all' || !roleName) return null;
        const selectedRole = roles.find(role => role.name === roleName);
        return selectedRole ? selectedRole.id : null;
    }, [roles]);
    const calculateAnnouncementStats = useCallback((announcementsData) => {
        if (!announcementsData || !Array.isArray(announcementsData)) return;
        const stats = {
            totalAnnouncements: announcementsData.length,
            publishedAnnouncements: announcementsData.filter(announcement => announcement.status === 'published').length,
        };
        setAnnouncementStats(stats);
    }, []);
    const calculateNotificationStats = useCallback((notificationsData) => {
        if (!notificationsData || !Array.isArray(notificationsData)) return;
        const stats = notificationsData.reduce((acc, notif) => {
            if (notif.type === 'in-app') acc.inAppCount++;
            if (notif.type === 'email') acc.emailCount++;
            if (notif.type === 'both') acc.bothCount++;
            return acc;
        }, {
            totalBroadcasts: notificationsData.length,
            inAppCount: 0,
            emailCount: 0,
            bothCount: 0,
        });
        setNotificationStats(stats);
    }, []);
    // --- Data Fetching Logic (kept largely as is) ---
    const fetchAnnouncementData = useCallback(async (page = 1, pageSize = pagination.pageSize) => {
        setLoading(true);
        try {
            const response = await fetchAnnouncements({ page, per_page: pageSize });
            const { data, total, current_page, per_page } = response;
            const sortedData = (data || []).sort((a, b) => b.id - a.id);
            setAnnouncements(sortedData);
            calculateAnnouncementStats(sortedData || []);
            setPagination((prev) => ({
                ...prev,
                current: current_page || page,
                pageSize: per_page || pageSize,
                total: total || data.length,
            }));
            setSelectedRowKeys([]);
        } catch (error) {
            console.error('Error fetching announcements:', error);
            messageApi.error('Failed to fetch announcements');
            setAnnouncements([]);
            setAnnouncementStats({ totalAnnouncements: 0, publishedAnnouncements: 0 });
            setPagination((prev) => ({ ...prev, total: 0 }));
        } finally {
            setLoading(false);
        }
    }, [pagination.pageSize, calculateAnnouncementStats, messageApi]);

    const fetchUserData = useCallback(async (roleId = null) => {
        // Only set loading if roleId is specified to avoid flashing users state
        if (roleId !== null) setLoading(true);
        setUsers([]);
        try {
            const params = roleId ? { role_id: roleId, per_page: 1000 } : { per_page: 1000 };
            const response = await fetchUsers(params);
            let fetchedUsers = response.data || [];
            if (roleId) {
                // Ensure filtering is correct based on roleId if needed, though API should handle it
                fetchedUsers = fetchedUsers.filter(user => user.role_id === roleId || user.role?.id === roleId);
            }
            setUsers(fetchedUsers);
        } catch (error) {
            console.error('Error fetching users:', error);
            messageApi.error('Failed to fetch users. Admin notification sending is disabled.');
            setUsers([]);
        } finally {
             if (roleId !== null) setLoading(false);
        }
    }, [messageApi]);

    const fetchRoleData = useCallback(async () => {
        try {
            const response = await fetchRoles();
            setRoles(response || []);
            return response || [];
        } catch (error) {
            console.error('Error fetching roles:', error);
            messageApi.error('Failed to fetch roles. Role-based filtering is disabled.');
            setRoles([]);
            return [];
        }
    }, [messageApi]);
    const fetchSentAdminNotificationData = useCallback(async (page = 1, pageSize = sentNotificationPagination.pageSize) => {
        setLoading(true);
        try {
            const response = await fetchSentAdminNotifications({ page, per_page: pageSize });
            const { data, total, current_page, per_page } = response;
            setSentNotifications(data || []);
            calculateNotificationStats(data || []);
            setSentNotificationPagination((prev) => ({
                ...prev,
                current: current_page || page,
                pageSize: per_page || pageSize,
                total: total || data.length,
            }));
            setSelectedSentNotificationKeys([]);
        } catch (error) {
            console.error('Error fetching sent admin notifications:', error);
            messageApi.error('Failed to fetch sent admin notifications');
            setSentNotifications([]);
            setNotificationStats({ totalBroadcasts: 0, inAppCount: 0, emailCount: 0, bothCount: 0 });
            setSentNotificationPagination((prev) => ({ ...prev, total: 0 }));
        } finally {
            setLoading(false);
        }
    }, [sentNotificationPagination.pageSize, messageApi, calculateNotificationStats]);
    // --- Effect Hooks & Handlers ---
    // Initial data fetch & Tab change handler logic
    useEffect(() => {
        // Fetch roles and users only once on mount
        fetchRoleData().then(() => {
            fetchUserData(); // Initial fetch of ALL users
        });
        // Fetch data based on active tab
        if (activeTab === 'announcements') {
            fetchAnnouncementData(pagination.current, pagination.pageSize);
        } else if (activeTab === 'sentNotifications') {
            fetchSentAdminNotificationData(sentNotificationPagination.current, sentNotificationPagination.pageSize);
        }
    }, [activeTab, fetchAnnouncementData, fetchSentAdminNotificationData, pagination.pageSize, sentNotificationPagination.pageSize]);
    // Removed pagination.current/sentNotificationPagination.current from dep array to avoid double fetch on tab switch.
    // The explicit fetch in handleTabChange handles the refresh on switch.
    // Handle Tab Change
    const handleTabChange = (key) => {
        setActiveTab(key);
        // Reset pagination current page to 1 on tab switch, triggering useEffect
        if (key === 'sentNotifications') {
            // Only force fetch if already on page 1 (to trigger immediate refresh)
            if (sentNotificationPagination.current === 1) {
                fetchSentAdminNotificationData(1, sentNotificationPagination.pageSize);
            } else {
                setSentNotificationPagination(prev => ({ ...prev, current: 1 }));
            }
        }
        if (key === 'announcements') {
            // Only force fetch if already on page 1
            if (pagination.current === 1) {
                fetchAnnouncementData(1, pagination.pageSize);
            } else {
                setPagination(prev => ({ ...prev, current: 1 }));
            }
        }
    };
    // Handle role selection change - receives roleName (kept as is)
    const handleRoleChange = (roleName) => {
        formAdminNotification.setFieldsValue({ user_ids: [] });
        if (roleName === 'all' || !roleName) {
            fetchUserData();
        } else {
            const roleIdToFetch = getRoleIdByName(roleName);
            if (roleIdToFetch) {
                fetchUserData(roleIdToFetch);
            } else {
                console.warn(`Role name "${roleName}" not found. Cannot filter users.`);
            }
        }
    };
    // Compute filtered announcements (kept as is)
    const filteredAnnouncements = announcements.filter(announcement => {
        const matchesSearch = announcement.title.toLowerCase().includes(searchText.toLowerCase()) ||
            announcement.content.toLowerCase().includes(searchText.toLowerCase());
        return matchesSearch;
    });
    // Handle announcement table pagination change (kept as is)
    const handleAnnouncementTableChange = (newPagination) => {
        // This relies on useEffect(..., [pagination.current]) to trigger the fetch
        setPagination((prev) => ({
            ...prev,
            current: newPagination.current,
            pageSize: newPagination.pageSize,
        }));
    };
    // Handle sent notification table pagination change (New)
    const handleSentNotificationTableChange = (newPagination) => {
        // This relies on useEffect(..., [sentNotificationPagination.current]) to trigger the fetch
        setSentNotificationPagination((prev) => ({
            ...prev,
            current: newPagination.current,
            pageSize: newPagination.pageSize,
        }));
    };
    // Show modal for creating or editing announcement (kept as is)
    const showAnnouncementModal = (announcement = null) => {
        setIsAnnouncementModalVisible(true);
        setIsEditMode(!!announcement);
        setCurrentAnnouncement(announcement);
        if (announcement) {
            formAnnouncement.setFieldsValue({
                title: announcement.title,
                content: announcement.content,
                status: announcement.status,
            });
        } else {
            formAnnouncement.resetFields();
            formAnnouncement.setFieldsValue({ status: 'draft' });
        }
    };
    // Handle announcement form submission (kept as is)
    const handleAnnouncementSubmit = async (values) => {
        setLoading(true);
        try {
            if (isEditMode) {
                await updateAnnouncement(currentAnnouncement.id, values);
                messageApi.success('Announcement updated successfully');
            } else {
                await createAnnouncement(values);
                messageApi.success('Announcement created successfully');
            }
            fetchAnnouncementData(pagination.current, pagination.pageSize);
            setIsAnnouncementModalVisible(false);
            formAnnouncement.resetFields();
        } catch (error) {
            console.error('Error submitting announcement:', error);
            messageApi.error(`Failed to ${isEditMode ? 'update' : 'create'} announcement`);
        } finally {
            setLoading(false);
        }
    };
    // Handle admin notification form submission (Updated for Modal flow)
    const handleAdminNotificationSubmit = async (values) => {
        setLoading(true);
        try {
            const selectedRoleName = values.role_id;
            const payload = { ...values };
            if (selectedRoleName && selectedRoleName !== 'all') {
                const selectedRole = roles.find(role => role.name === selectedRoleName);
                if (selectedRole) {
                    payload.role_id = selectedRole.id;
                } else {
                    messageApi.error(`Invalid role selected: ${selectedRoleName}`);
                    setLoading(false);
                    return;
                }
            } else if (selectedRoleName === 'all' || !selectedRoleName) {
                delete payload.role_id;
            }
            if (payload.recipient_type === 'all') {
                payload.user_ids = null;
            }
            await sendAdminNotification(payload);
            messageApi.success('Admin notification sent successfully');
            // Reset and close modal
            formAdminNotification.resetFields();
            formAdminNotification.setFieldsValue({ role_id: 'all', recipient_type: 'all', type: 'in-app' });
            // fetchUserData(); // No need to refetch all users here, role filter will handle it on next open
            setIsSendNotificationModalVisible(false);
            // Refresh Sent Notifications list if the tab is active or we switch to it
            if (activeTab === 'sentNotifications') {
                fetchSentAdminNotificationData(1, sentNotificationPagination.pageSize);
            }
        } catch (error) {
            console.error('Error sending admin notification:', error);
            const errorMessage = error.response?.data?.message || 'Failed to send admin notification';
            console.log('Send admin notification failed:', errorMessage, error.response?.data?.errors);
            messageApi.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };
    // ... (rest of delete handlers kept as is) ...
    const handleDelete = async (id) => {
        setLoading(true);
        try {
            await deleteAnnouncement(id);
            fetchAnnouncementData(pagination.current, pagination.pageSize);
            messageApi.success('Announcement deleted successfully');
        } catch (error) {
            console.error('Error deleting announcement:', error);
            messageApi.error('Failed to delete announcement');
        } finally {
            setLoading(false);
        }
    };
    const handleBulkDelete = async () => {
        setLoading(true);
        try {
            await deleteAnnouncement({ ids: selectedRowKeys });
            fetchAnnouncementData(pagination.current, pagination.pageSize);
            messageApi.success('Selected announcements deleted successfully');
        } catch (error) {
            console.error('Error deleting announcements:', error);
            messageApi.error('Failed to delete selected announcements');
        } finally {
            setLoading(false);
        }
    };
    const handleBulkDeleteSentNotifications = async (records = null) => {
        setLoading(true);
        let successCount = 0;
        let failCount = 0;
        const recordsToDelete = records || sentNotifications.filter(n => selectedSentNotificationKeys.includes(n.id));
        if (recordsToDelete.length === 0) {
            setLoading(false);
            return;
        }
        const deletePayload = recordsToDelete.map(record => ({
            id: record.id,
            title: record.title,
            message: record.message,
            type: record.type,
        }));
        try {
            await deleteSentAdminNotification(deletePayload);
            successCount = recordsToDelete.length;
            messageApi.success(`${successCount} broadcast(s) deleted successfully.`);
            await fetchSentAdminNotificationData(
                sentNotificationPagination.current,
                sentNotificationPagination.pageSize
            );
        } catch (error) {
            console.error('Bulk delete failed:', error);
            const errorMessage = error.response?.data?.message || 'Unknown error';
            const failedItems = error.response?.data?.failed || [];
            failCount = failedItems.length;
            successCount = recordsToDelete.length - failCount;
            let resultMessage = '';
            if (successCount > 0) resultMessage += `${successCount} deleted. `;
            if (failCount > 0) resultMessage += `${failCount} failed.`;
            messageApi[successCount > 0 ? 'warning' : 'error'](resultMessage || 'Bulk delete failed.');
            await fetchSentAdminNotificationData(
                sentNotificationPagination.current,
                sentNotificationPagination.pageSize
            );
        } finally {
            setLoading(false);
            setSelectedSentNotificationKeys([]);
        }
    };
    // --- Table & Columns Definitions (kept as is) ---
    const rowSelection = {
        selectedRowKeys,
        onChange: (selectedKeys) => {
            setSelectedRowKeys(selectedKeys);
        },
    };
    const sentNotificationRowSelection = {
        selectedRowKeys: selectedSentNotificationKeys,
        onChange: (selectedKeys) => {
            setSelectedSentNotificationKeys(selectedKeys);
        },
        getCheckboxProps: (record) => ({}),
    };
    const announcementColumns = [
        { title: 'Title', dataIndex: 'title', key: 'title', width: 200 },
        {
            title: 'Content', dataIndex: 'content', key: 'content', width: 300,
            render: (content) => (
                <div style={{ whiteSpace: 'pre-wrap', maxHeight: '100px', overflowY: 'auto' }}>
                    {content.length > 100 ? `${content.substring(0, 100)}...` : content}
                </div>
            ),
        },
        {
            title: 'Status', dataIndex: 'status', key: 'status', width: 150,
            render: (status) => (
                <Tag color={status === 'published' ? 'green' : 'orange'}>
                    {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'N/A'}
                </Tag>
            ),
        },
        { title: 'Created By', dataIndex: ['user', 'name'], key: 'created_by', width: 150, render: (name) => name || 'N/A', },
        {
            title: 'Actions', key: 'actions', align: 'center', width: 200,
            render: (_, record) => (
                <Space>
                    <Button type="primary" size="small" icon={<EditOutlined />} onClick={() => showAnnouncementModal(record)}>
                        Edit
                    </Button>
                    <Popconfirm
                        title="Are you sure you want to delete this announcement?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button danger size="small" icon={<DeleteOutlined />}>
                            Delete
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];
    const sentNotificationColumns = [
        { title: 'Title', dataIndex: 'title', key: 'title', width: 200 },
        {
            title: 'Message', dataIndex: 'message', key: 'message', width: 300,
            render: (message) => (
                <div style={{ whiteSpace: 'pre-wrap', maxHeight: '100px', overflowY: 'auto' }}>
                    {message?.length > 100 ? `${message.substring(0, 100)}...` : message}
                </div>
            ),
        },
        {
            title: 'Type', dataIndex: 'type', key: 'type', width: 100,
            render: (type) => (
                <Tag color={type === 'email' ? 'blue' : type === 'both' ? 'purple' : 'geekblue'}>
                    {type ? type.charAt(0).toUpperCase() + type.slice(1) : 'N/A'}
                </Tag>
            ),
        },
        {
            title: 'Role Filter', dataIndex: 'inferred_role_name', key: 'inferred_role_name', width: 150,
            render: (name) => <Tag color="volcano">{name || 'N/A'}</Tag>
        },
        {
            title: 'Recipients Count', dataIndex: 'recipient_count', key: 'recipient_count', width: 150,
            render: (count) => count ? <Tag icon={<UserOutlined />}>{count}</Tag> : 'N/A',
        },
        {
            title: 'Sent At', dataIndex: 'created_at', key: 'created_at', width: 150,
            render: (date) => date ? new Date(date).toLocaleString() : 'N/A'
        },
        {
            title: 'Actions', key: 'actions', align: 'center', width: 100,
            render: (_, record) => (
                <Space>
                    <Popconfirm
                        title="Are you sure you want to delete this sent broadcast? This will remove the notification for all recipients."
                        onConfirm={() => handleBulkDeleteSentNotifications([record])}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button danger size="small" icon={<DeleteOutlined />}>
                            Delete
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];
    // Calculate publication rate color dynamically
    const publicationRate = announcementStats.totalAnnouncements > 0 ? ((announcementStats.publishedAnnouncements / announcementStats.totalAnnouncements) * 100) : 0;
    const rateColor = publicationRate > 50 ? SUCCESS_COLOR : WARNING_COLOR;

    // --- JSX Return ---
    return (
        <>
            {contextHolder}
            {/* FIX: Use the externalized and memoized component */}
            <SendNotificationModalComponent
                isSendNotificationModalVisible={isSendNotificationModalVisible}
                setIsSendNotificationModalVisible={setIsSendNotificationModalVisible}
                formAdminNotification={formAdminNotification}
                handleAdminNotificationSubmit={handleAdminNotificationSubmit}
                handleRoleChange={handleRoleChange}
                loading={loading}
                users={users}
                roles={roles}
                fetchUserData={fetchUserData}
            />

            <h1 style={{ marginBottom: '16px', fontSize: '24px', fontWeight: 'bold' }}>
                Admin Management Console
            </h1>
            <Spin spinning={loading && !announcements.length && activeTab === 'announcements'} size="large">
                <Tabs activeKey={activeTab} onChange={handleTabChange} type="line" size="large" style={{ marginTop: '16px' }}>
                    {/* -------------------- Tab 1: Announcement Management -------------------- */}
                    <TabPane tab="Announcement Management" key="announcements">
                        {/* Statistics Cards - Enhanced with Colored Borders */}
                        {/* ... (rest of Tab 1 content) ... */}
                        <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
                            <Col xs={24} sm={12} md={8}>
                                <Card hoverable style={{ borderLeft: `6px solid ${PRIMARY_COLOR}`, borderBottom: `2px solid ${PRIMARY_COLOR}` }}>
                                    <Statistic
                                        title="Total Announcements"
                                        value={announcementStats.totalAnnouncements}
                                        prefix={<EditOutlined style={{ color: PRIMARY_COLOR }} />}
                                        valueStyle={{ color: PRIMARY_COLOR }}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={8}>
                                <Card hoverable style={{ borderLeft: `6px solid ${SUCCESS_COLOR}`, borderBottom: `2px solid ${SUCCESS_COLOR}` }}>
                                    <Statistic
                                        title="Published Announcements"
                                        value={announcementStats.publishedAnnouncements}
                                        prefix={<CheckCircleOutlined style={{ color: SUCCESS_COLOR }} />}
                                        valueStyle={{ color: SUCCESS_COLOR }}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={8}>
                                <Card hoverable style={{ borderLeft: `6px solid ${rateColor}`, borderBottom: `2px solid ${rateColor}` }}>
                                    <Statistic
                                        title="Publication Rate"
                                        value={publicationRate.toFixed(1)}
                                        suffix="%"
                                        valueStyle={{ color: rateColor }}
                                    />
                                </Card>
                            </Col>
                        </Row>
                        {/* Filters and Action Buttons */}
                        <Row gutter={[16, 16]} style={{ marginBottom: '16px' }} align="middle">
                            <Col xs={24} sm={12} md={8}>
                                <Input
                                    placeholder="Search by title or content"
                                    prefix={<SearchOutlined />}
                                    onChange={(e) => setSearchText(e.target.value)}
                                    allowClear
                                />
                            </Col>
                            <Col xs={24} sm={12} md={16} style={{ textAlign: 'right' }}>
                                <Space>
                                    <Button type="primary" onClick={() => showAnnouncementModal()} icon={<EditOutlined />}>
                                        Add Announcement
                                    </Button>
                                    {selectedRowKeys.length > 0 && (
                                        <Popconfirm
                                            title={`Are you sure you want to delete ${selectedRowKeys.length} announcement(s)?`}
                                            onConfirm={handleBulkDelete}
                                            okText="Yes"
                                            cancelText="No"
                                        >
                                            <Button danger icon={<DeleteOutlined />}>
                                                Delete Selected ({selectedRowKeys.length})
                                            </Button>
                                        </Popconfirm>
                                    )}
                                </Space>
                            </Col>
                        </Row>
                        {/* Announcements Table */}
                        <Card title="Latest Announcements">
                            <Table
                                rowSelection={rowSelection}
                                columns={announcementColumns}
                                dataSource={filteredAnnouncements}
                                rowKey="id"
                                scroll={{ x: 'max-content' }}
                                pagination={pagination}
                                onChange={handleAnnouncementTableChange}
                                loading={loading && announcements.length === 0}
                            />
                        </Card>
                    </TabPane>
                    {/* -------------------- Tab 2: Sent Notifications Management -------------------- */}
                    <TabPane tab={<Space><MessageOutlined /> Sent Notifications</Space>} key="sentNotifications">
                        <Spin spinning={loading && !sentNotifications.length}>
                            {/* Statistics Cards for Sent Notifications - Enhanced with Colored Borders */}
                            <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
                                <Col xs={24} sm={12} md={6}>
                                    <Card hoverable style={{ borderLeft: `6px solid ${PRIMARY_COLOR}`, borderBottom: `2px solid ${PRIMARY_COLOR}` }}>
                                        <Statistic
                                            title="Total Broadcasts (Page)"
                                            value={notificationStats.totalBroadcasts}
                                            prefix={<SendOutlined style={{ color: PRIMARY_COLOR }} />}
                                            valueStyle={{ color: PRIMARY_COLOR }}
                                        />
                                    </Card>
                                </Col>
                                <Col xs={24} sm={8} md={6}>
                                    <Card hoverable style={{ borderLeft: `6px solid ${WARNING_COLOR}`, borderBottom: `2px solid ${WARNING_COLOR}` }}>
                                        <Statistic
                                            title="In-App Broadcasts"
                                            value={notificationStats.inAppCount}
                                            prefix={<MessageOutlined style={{ color: WARNING_COLOR }} />}
                                            valueStyle={{ color: WARNING_COLOR }}
                                        />
                                    </Card>
                                </Col>
                                <Col xs={24} sm={8} md={6}>
                                    <Card hoverable style={{ borderLeft: `6px solid ${INFO_COLOR}`, borderBottom: `2px solid ${INFO_COLOR}` }}>
                                        <Statistic
                                            title="Email Broadcasts"
                                            value={notificationStats.emailCount}
                                            prefix={<MessageOutlined style={{ color: INFO_COLOR }} />}
                                            valueStyle={{ color: INFO_COLOR }}
                                        />
                                    </Card>
                                </Col>
                                <Col xs={24} sm={8} md={6}>
                                    <Card hoverable style={{ borderLeft: `6px solid ${ACCENT_COLOR}`, borderBottom: `2px solid ${ACCENT_COLOR}` }}>
                                        <Statistic
                                            title="Both Broadcasts"
                                            value={notificationStats.bothCount}
                                            prefix={<MessageOutlined style={{ color: ACCENT_COLOR }} />}
                                            valueStyle={{ color: ACCENT_COLOR }}
                                        />
                                    </Card>
                                </Col>
                            </Row>
                            {/* Bulk Delete Actions */}
                            <Row gutter={[16, 16]} style={{ marginBottom: '16px' }} align="middle">
                                <Col span={24} style={{ textAlign: 'left' }}>
                                    {selectedSentNotificationKeys.length > 0 && (
                                        <Popconfirm
                                            title={`Are you sure you want to delete ${selectedSentNotificationKeys.length} sent notification broadcast(s)? This will remove the notifications for all recipients.`}
                                            onConfirm={() => handleBulkDeleteSentNotifications()}
                                            okText="Yes"
                                            cancelText="No"
                                        >
                                            <Button danger icon={<DeleteOutlined />}>
                                                Delete Selected ({selectedSentNotificationKeys.length})
                                            </Button>
                                        </Popconfirm>
                                    )}
                                </Col>
                            </Row>
                            <Card
                                title="Recently Sent Admin Notifications"
                                extra={
                                    <Button
                                        type="primary"
                                        icon={<SendOutlined />}
                                        onClick={() => {
                                            setIsSendNotificationModalVisible(true);
                                            // Ensure form is reset to defaults
                                            formAdminNotification.resetFields();
                                            formAdminNotification.setFieldsValue({ role_id: 'all', recipient_type: 'all', type: 'in-app' });
                                            // FIX: Removed fetchUserData() call here. Initial fetch is done in useEffect.
                                        }}
                                    >
                                        Send New Notification
                                    </Button>
                                }
                            >
                                <Table
                                    rowSelection={sentNotificationRowSelection}
                                    columns={sentNotificationColumns}
                                    dataSource={sentNotifications}
                                    rowKey="id"
                                    scroll={{ x: 'max-content' }}
                                    pagination={sentNotificationPagination}
                                    onChange={handleSentNotificationTableChange}
                                    loading={loading && sentNotifications.length === 0}
                                />
                            </Card>
                        </Spin>
                    </TabPane>
                </Tabs>
            </Spin>
            {/* Add/Edit Announcement Modal */}
            <Modal
                title={isEditMode ? 'Edit Announcement' : 'Add Announcement'}
                open={isAnnouncementModalVisible}
                onCancel={() => setIsAnnouncementModalVisible(false)}
                footer={null}
                width={window.innerWidth < 768 ? '90%' : 520}
                destroyOnClose={true} // Reset form on close
            >
                <Form form={formAnnouncement} onFinish={handleAnnouncementSubmit} layout="vertical" initialValues={{ status: 'draft' }}>
                    <Form.Item
                        name="title"
                        label="Title"
                        rules={[{ required: true, message: 'Please enter the announcement title' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="content"
                        label="Content"
                        rules={[{ required: true, message: 'Please enter the announcement content' }]}
                    >
                        <TextArea rows={4} />
                    </Form.Item>
                    <Form.Item
                        name="status"
                        label="Status"
                        rules={[{ required: true, message: 'Please select a status' }]}
                    >
                        <Select placeholder="Select a status">
                            <Option value="draft">Draft</Option>
                            <Option value="published">Published</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={loading} block>
                            {isEditMode ? 'Update Announcement' : 'Create Announcement'}
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </>
    );
};
export default AnnouncementAdminNotificationManagement;