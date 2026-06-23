import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, message, Space, Grid, Upload } from 'antd';
import { DeleteOutlined, EyeOutlined, SearchOutlined, PlusOutlined, EditOutlined, UploadOutlined } from '@ant-design/icons';
import axios from "../../../../api/axiosConfig";
import moment from 'moment';

const { TextArea } = Input;
const { useBreakpoint } = Grid;

// --- File Upload Utilities ---
/**
 * Normalizes the file list for Ant Design's Form.Item.
 * @param {object} e - The event object from the Upload component.
 * @returns {Array} The file list.
 */
const normFile = (e) => {
    if (Array.isArray(e)) {
        return e;
    }
    return e && e.fileList;
};

/**
 * Validates an image file before upload.
 * @param {File} file - The file to validate.
 * @returns {boolean} True if the file is valid, otherwise false.
 */
const beforeUpload = (file) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) {
        message.error('You can only upload JPG/PNG file!');
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
        message.error('Image must be smaller than 2MB!');
    }
    return isJpgOrPng && isLt2M;
};

const EventManagement = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [previewModalVisible, setPreviewModalVisible] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [editEventId, setEditEventId] = useState(null);
    const [searchText, setSearchText] = useState('');
    const [form] = Form.useForm();
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        pageSizeOptions: ['10', '20', '50'],
        showSizeChanger: true,
    });
    const screens = useBreakpoint();

    useEffect(() => {
        fetchEvents();
    }, [pagination.current, pagination.pageSize]);

    const fetchEvents = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/community/events', {
                params: { page: pagination.current, pageSize: pagination.pageSize }
            });
            setEvents(response.data.data || response.data);
        } catch (error) {
            console.error('Fetch events error:', error.response?.data);
            message.error(error.response?.data?.message || 'Failed to load events');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenCreateModal = () => {
        setIsEditMode(false);
        setEditEventId(null);
        form.resetFields();
        setIsModalVisible(true);
    };

    const handleOpenEditModal = (event) => {
        setIsEditMode(true);
        setEditEventId(event.id);

        // Format existing image for the Upload component
        const imageUrl = event.image ? `/storage/${event.image}` : null;
        const imageForForm = imageUrl ? [{ uid: '-1', name: event.image, status: 'done', url: imageUrl }] : [];

        form.setFieldsValue({
            title: event.title,
            description: event.description,
            date: moment(event.date, 'YYYY-MM-DD'),
            time: moment(event.time, 'HH:mm'),
            participants_count: event.participants_count,
            image: imageForForm
        });
        setIsModalVisible(true);
    };

    const handleModalCancel = () => {
        setIsModalVisible(false);
        form.resetFields();
    };

    const handleFormSubmit = async (values) => {
        setLoading(true);
        const formData = new FormData();

        // Append all form fields to FormData
        formData.append('title', values.title);
        formData.append('description', values.description);
        formData.append('date', values.date.format('YYYY-MM-DD'));
        formData.append('time', values.time.format('HH:mm'));
        formData.append('participants_count', values.participants_count || 0);

        // Append the new image file ONLY if it has been changed/added
        if (values.image && values.image.length > 0 && values.image[0].originFileObj) {
            formData.append('image', values.image[0].originFileObj);
        }

        try {
            if (isEditMode) {
                // For updates, use POST with method spoofing for file uploads
                formData.append('_method', 'PUT');
                await axios.post(`/admin/community/events/${editEventId}`, formData, {
                    headers: { 
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                message.success('Event updated successfully');
            } else {
                // For creation, use a standard POST
                await axios.post('/admin/community/events', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                message.success('Event created successfully');
            }
            setIsModalVisible(false);
            form.resetFields();
            fetchEvents();
        } catch (error) {
            console.error('Submit event error:', error.response?.data);
            message.error(error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} event`);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/admin/community/events/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            message.success('Event deleted successfully');
            fetchEvents();
        } catch (error) {
            console.error('Delete event error:', error.response?.data);
            message.error(error.response?.data?.message || 'Failed to delete event');
        }
    };

    const handleTableChange = (newPagination) => {
        setPagination({ ...pagination, ...newPagination });
    };

    const filteredEvents = events.filter(event =>
        event.title?.toLowerCase().includes(searchText.toLowerCase())
    );

    const eventColumns = [
        {
            title: 'Image',
            dataIndex: 'image',
            key: 'image',
            render: (image) => image ? <img src={`/storage/${image}`} alt="event" style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: '4px' }} /> : 'No Image',
            responsive: ['md', 'lg']
        },
        {
            title: 'Title',
            dataIndex: 'title',
            key: 'title',
            sorter: (a, b) => a.title.localeCompare(b.title),
            render: (text) => <span className="font-medium">{text}</span>,
            responsive: ['xs', 'sm', 'md', 'lg']
        },
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
            sorter: (a, b) => new Date(a.date) - new Date(b.date),
            responsive: ['xs', 'sm', 'md', 'lg']
        },
        {
            title: 'Time',
            dataIndex: 'time',
            key: 'time',
            responsive: ['sm', 'md', 'lg']
        },
        {
            title: 'Participants',
            dataIndex: 'participants_count',
            key: 'participants_count',
            sorter: (a, b) => a.participants_count - b.participants_count,
            responsive: ['sm', 'md', 'lg']
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space size={4}>
                    <Button icon={<EyeOutlined />} onClick={() => { setSelectedEvent(record); setPreviewModalVisible(true); }} className="text-blue-500 hover:text-blue-700" type="text" />
                    <Button icon={<EditOutlined />} onClick={() => handleOpenEditModal(record)} className="text-blue-500 hover:text-blue-700" type="text" />
                    <Button icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} className="text-red-500 hover:text-red-700" type="text" />
                </Space>
            ),
            responsive: ['xs', 'sm', 'md', 'lg']
        },
    ];

    return (
        <div className="p-4 md:p-6 max-w-7xl mx-auto">
            <div className="flex flex-row items-center mb-6 gap-2 w-full" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'nowrap' }}>
                <Input prefix={<SearchOutlined className="text-gray-400" />} placeholder="Search..." onChange={(e) => setSearchText(e.target.value)} className="flex-1 min-w-0 rounded-lg" allowClear style={{ maxWidth: '300px' }} />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenCreateModal} className="bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center justify-center whitespace-nowrap" style={{ minWidth: screens.xs ? 40 : 120, height: 40, padding: screens.xs ? 0 : '0 12px' }}>
                    {!screens.xs && "Create Event"}
                </Button>
            </div>

            <Table columns={eventColumns} dataSource={filteredEvents} loading={loading} rowKey="id" pagination={{ ...pagination, showTotal: (total) => `Total ${total} events`, responsive: true }} onChange={handleTableChange} className="shadow-sm rounded-lg overflow-hidden" scroll={{ x: 'max-content' }} />

            {/* --- Unified Create/Edit Modal --- */}
            <Modal
                title={isEditMode ? "Edit Event" : "Create New Event"}
                open={isModalVisible}
                onCancel={handleModalCancel}
                footer={null}
                className="max-w-md"
                centered
                destroyOnClose
            >
                <Form form={form} layout="vertical" onFinish={handleFormSubmit} className="p-2">
                    <Form.Item name="title" label="Event Title" rules={[{ required: true, message: 'Please enter the event title' }]}>
                        <Input className="rounded-md" placeholder="Enter event title" />
                    </Form.Item>
                    <Form.Item name="date" label="Date" rules={[{ required: true, message: 'Please select a date' }]}>
                        <DatePicker style={{ width: '100%' }} className="rounded-md" />
                    </Form.Item>
                    <Form.Item name="time" label="Time" rules={[{ required: true, message: 'Please select a time' }]}>
                        <DatePicker.TimePicker style={{ width: '100%' }} format="HH:mm" className="rounded-md" />
                    </Form.Item>
                    <Form.Item name="description" label="Description" rules={[{ required: true, message: 'Please enter a description' }]}>
                        <TextArea rows={4} className="rounded-md" placeholder="Enter description" />
                    </Form.Item>
                    <Form.Item name="participants_count" label="Participants Count" rules={[{ type: 'number', min: 0, message: 'Participants count must be 0 or greater' }]}>
                        <Input type="number" className="rounded-md" placeholder="Enter participants count" />
                    </Form.Item>
                    <Form.Item name="image" label="Event Image" valuePropName="fileList" getValueFromEvent={normFile}>
                        <Upload listType="picture-card" maxCount={1} beforeUpload={beforeUpload} customRequest={({ onSuccess }) => onSuccess("ok")}>
                            <div>
                                <PlusOutlined />
                                <div style={{ marginTop: 8 }}>Upload</div>
                            </div>
                        </Upload>
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" block loading={loading} className="bg-blue-600 hover:bg-blue-700 rounded-md">
                            {isEditMode ? "Update" : "Create"}
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>

            {/* --- Preview Modal --- */}
            <Modal 
                title="Event Details" 
                open={previewModalVisible} 
                onCancel={() => setPreviewModalVisible(false)} 
                footer={[<Button key="back" onClick={() => setPreviewModalVisible(false)} className="rounded-md">Close</Button>]} 
                className="max-w-md" 
                centered 
            >
                {selectedEvent && (
                    <div>
                        {selectedEvent.image && <img src={`/storage/${selectedEvent.image}`} alt={selectedEvent.title} style={{ width: '100%', marginBottom: 16, borderRadius: '4px' }} />}
                        <h3 className="text-lg font-medium">{selectedEvent.title}</h3>
                        <p><strong>Date:</strong> {selectedEvent.date} at {selectedEvent.time}</p>
                        <p><strong>Participants:</strong> {selectedEvent.participants_count}</p>
                        <p>{selectedEvent.description}</p>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default EventManagement;