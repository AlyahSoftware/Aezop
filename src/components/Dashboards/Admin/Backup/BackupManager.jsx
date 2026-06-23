import React, { useState, useEffect } from 'react';
import { 
    Table, Button, message, Space, Tag, Grid, Tooltip, 
    Typography, Modal, Dropdown, Menu 
} from 'antd';
import { 
    ReloadOutlined, CloudUploadOutlined, DeleteOutlined, 
    // CloudServerOutlined, HddOutlined, // Unused imports commented out
    GlobalOutlined, SyncOutlined, HddOutlined,
    DownloadOutlined, ExclamationCircleOutlined
} from '@ant-design/icons';
import { fetchBackups, createBackup, deleteBackup, uploadToCloud, getBackupDownloadUrl } from '../../../../services/api'; 

const { useBreakpoint } = Grid;
const { Text, Title } = Typography;

const BackupManager = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(null); 
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [backupType, setBackupType] = useState('local'); 
    
    // Modal Hook for correct Yes/No popup behavior
    const [modal, contextHolder] = Modal.useModal();
    const screens = useBreakpoint();

    const loadBackups = async () => {
        setLoading(true);
        try {
            const result = await fetchBackups();
            setData(Array.isArray(result) ? result : []);
        } catch (error) {
            message.error("Could not load backup history.");
        }
        setLoading(false);
    };

    useEffect(() => {
        loadBackups();
    }, []);

    // --- Actions ---

    const handleCreateSubmit = async () => {
        setIsModalOpen(false);
        setLoading(true);
        try {
            await createBackup(backupType);
            message.success('Backup created successfully!');
            await loadBackups();
        } catch (error) {
            message.error('Backup creation failed.');
        }
        setLoading(false);
    };

    const handleCloudUpload = async (filename) => {
        setActionLoading(filename);
        try {
            await uploadToCloud(filename);
            message.success('Uploaded to cloud successfully!');
            await loadBackups();
        } catch (error) {
            message.error('Upload failed.');
        }
        setActionLoading(null);
    };

    const performDelete = async (filename, disk) => {
        setActionLoading(filename);
        try {
            await deleteBackup(filename, disk);
            message.success('Deleted successfully.');
            await loadBackups();
        } catch (error) {
            message.error('Delete failed.');
        }
        setActionLoading(null);
    };

    // Trigger Delete Confirmation
    const handleDeleteClick = (record) => {
        // Auto-detect target (Local, Cloud, or Both)
        let diskTarget = 'both'; 
        if (record.is_local && !record.is_cloud) diskTarget = 'local';
        if (!record.is_local && record.is_cloud) diskTarget = 'cloud';

        modal.confirm({
            title: 'Delete Backup?',
            icon: <ExclamationCircleOutlined style={{ color: 'red' }} />,
            content: `Are you sure you want to delete "${record.name}"? This cannot be undone.`,
            okText: 'Yes',
            okType: 'danger',
            cancelText: 'No',
            centered: true,
            onOk: () => performDelete(record.name, diskTarget),
        });
    };

    const handleDownload = (filename, disk) => {
        window.open(getBackupDownloadUrl(filename, disk), '_blank');
    };

    // Download Menu (if file exists on both)
    const getDownloadMenu = (record) => (
        <Menu>
            <Menu.Item key="d_loc" onClick={() => handleDownload(record.name, 'local')}>
                <HddOutlined /> From Local
            </Menu.Item>
            <Menu.Item key="d_cld" onClick={() => handleDownload(record.name, 'cloud')}>
                <GlobalOutlined /> From Cloud
            </Menu.Item>
        </Menu>
    );

    // --- Table Columns ---
    const columns = [
        {
            title: 'File Name',
            dataIndex: 'name',
            key: 'name',
            width: 200,
            fixed: 'left',
            render: (text) => <Text strong style={{ wordBreak: 'break-all', fontSize: '13px' }}>{text}</Text>
        },
        {
            title: 'Date',
            dataIndex: 'created_at',
            key: 'created_at',
            width: 150,
            render: (text) => <span style={{ fontSize: '12px', color: '#666' }}>{text}</span>
        },
        {
            title: 'Size',
            dataIndex: 'size',
            key: 'size',
            width: 90,
            render: (text) => <span style={{ fontSize: '12px' }}>{text}</span>
        },
        {
            title: 'Availability',
            key: 'status',
            width: 160,
            render: (_, record) => (
                <Space direction={screens.xs ? "vertical" : "horizontal"} size="small" style={{ fontSize: '12px' }}>
                    {record.is_local && <Tag style={{ margin: 0 }} color="success">Local</Tag>}
                    {record.is_cloud && <Tag style={{ margin: 0 }} color="processing">Cloud</Tag>}
                </Space>
            )
        },
        {
            title: 'Actions',
            key: 'action',
            fixed: 'right',
            width: 130, 
            align: 'center',
            render: (_, record) => {
                if (actionLoading === record.name) return <SyncOutlined spin style={{ color: '#1890ff' }} />;
                
                return (
                    <Space size="small">
                        {/* 1. Download Icon */}
                        {record.is_local && record.is_cloud ? (
                            <Dropdown overlay={getDownloadMenu(record)} trigger={['click']}>
                                <Button type="text" icon={<DownloadOutlined />} size="small" style={{ color: '#1890ff' }} />
                            </Dropdown>
                        ) : (
                            <Button 
                                type="text" 
                                icon={<DownloadOutlined />} 
                                size="small"
                                onClick={() => handleDownload(record.name, record.is_local ? 'local' : 'cloud')}
                            />
                        )}

                        {/* 2. Upload Icon (Only if Local) */}
                        {record.is_local && !record.is_cloud && (
                            <Button 
                                type="text" 
                                icon={<CloudUploadOutlined />} 
                                size="small"
                                style={{ color: '#52c41a' }}
                                onClick={() => handleCloudUpload(record.name)}
                            />
                        )}

                        {/* 3. Delete Icon */}
                        <Button 
                            type="text" 
                            danger 
                            icon={<DeleteOutlined />} 
                            size="small"
                            onClick={() => handleDeleteClick(record)}
                        />
                    </Space>
                );
            },
        },
    ];

    return (
        <>
            {contextHolder}

            <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                marginBottom: '16px'
            }}>
                <Title level={4} style={{ margin: 0 }}>
                    {screens.xs ? 'Backups' : 'System Backups'}
                </Title>

                <Space>
                     <Button icon={<ReloadOutlined />} onClick={loadBackups}>
                        {!screens.xs && 'Refresh'}
                     </Button>
                     <Button type="primary" icon={<CloudUploadOutlined />} onClick={() => setIsModalOpen(true)}>
                        {!screens.xs && 'Create Backup'}
                    </Button>
                </Space>
            </div>

            <Table 
                columns={columns} 
                dataSource={data} 
                loading={loading} 
                rowKey="name"
                // --- PAGINATION CHANGED HERE ---
                pagination={{ 
                    defaultPageSize: 10, 
                    showSizeChanger: true, 
                    pageSizeOptions: ['10', '20', '50', '100'],
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
                }}
                // -------------------------------
                scroll={{ x: 1000 }} 
                size={screens.xs ? "small" : "middle"}
                style={{ background: 'transparent' }} 
            />

            <Modal
                title="Create New Backup"
                open={isModalOpen}
                onOk={handleCreateSubmit}
                onCancel={() => setIsModalOpen(false)}
                okText="Start"
                confirmLoading={loading}
                centered
            >
                <div style={{ marginBottom: 10 }}>Select Destination:</div>
                <Space>
                    <Button onClick={() => setBackupType('local')} type={backupType === 'local' ? 'primary' : 'default'}>Local</Button>
                    <Button onClick={() => setBackupType('cloud')} type={backupType === 'cloud' ? 'primary' : 'default'}>Cloud</Button>
                    <Button onClick={() => setBackupType('both')} type={backupType === 'both' ? 'primary' : 'default'}>Both</Button>
                </Space>
            </Modal>
        </>
    );
};

export default BackupManager;