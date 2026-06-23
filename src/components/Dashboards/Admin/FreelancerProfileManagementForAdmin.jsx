/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Card,
  Typography,
  Space,
  Row,
  Col,
  Table,
  message,
  Spin,
  Empty,
  Avatar,
  Tag,
  Descriptions,
  List,
  Divider,
  Image,
  Button,
  Modal,
  Statistic,
  Tabs,
  Switch,
  Tooltip,
  Badge,
  Alert,
} from 'antd';
import {
  LinkOutlined,
  UserOutlined,
  IdcardOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  TeamOutlined,
  UserSwitchOutlined,
  CheckOutlined,
  CloseOutlined,
  VerifiedOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  fetchAllFreelancerProfiles,
  deleteFreelancerProfile,
  deactivateFreelancerProfile,
  activateFreelancerProfile,
  verifyFreelancerSkill,
  verifyFreelancerIdentity,
  verifyFreelancerPaymentMethod,
  fetchSkillVerifications,
  deleteSkillVerification,
} from '../../../services/api';
import FreelancerVerificationFileManagement from './FreelancerVerificationFileManagement';
import SkillVerificationForm from './SkillVerificationForm';
import Toolbar from './Toolbar';
import { getColumns } from './TableColumns';
import Paragraph from 'antd/lib/typography/Paragraph';

const { Title, Text, Link } = Typography;
const { TabPane } = Tabs;

// ========== Custom Hooks ==========
const useWindowSize = () => {
  const [size, setSize] = useState([window.innerWidth, window.innerHeight]);
  useEffect(() => {
    const handleResize = () => setSize([window.innerWidth, window.innerHeight]);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  return size;
};

const useDebouncedValue = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
};

// ========== Helpers ==========
const statusTag = (on) => (
  <Tag color={on ? 'green' : 'red'} style={{ marginInlineEnd: 0 }}>
    {on ? 'Active' : 'Inactive'}
  </Tag>
);

const ExpandableText = ({ text, rows = 2 }) => {
  if (!text) return <Text type="secondary">N/A</Text>;
  return (
    <Paragraph ellipsis={{ rows, expandable: true, symbol: 'see more' }} style={{ marginBottom: 0 }}>
      {text}
    </Paragraph>
  );
};

// ========== Main Component ==========
const FreelancerProfileManagementForAdmin = () => {
  // Data states
  const [profiles, setProfiles] = useState([]);
  const [rawProfiles, setRawProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifyLoading, setVerifyLoading] = useState({});
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [messageApi, contextHolder] = message.useMessage();

  // Modal states
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [modalRefreshKey, setModalRefreshKey] = useState(0); // Force modal content refresh
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);

  // Filter & selection states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('any');
  const [verificationFilter, setVerificationFilter] = useState('any');
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  const [width] = useWindowSize();
  const isMobile = width < 768;
  const debouncedSearch = useDebouncedValue(search, 500);

  // ---------- Data Enrichment & Fetching ----------
  const enhanceProfileWithVerifications = useCallback(async (profile) => {
    if (!profile || !profile.user_id) return profile;
    try {
      const verifications = await fetchSkillVerifications(profile.user_id);
      // Create a map skill_id -> verification object
      const verificationMap = verifications.reduce((map, v) => {
        map[v.skill_id] = v;
        return map;
      }, {});
      return {
        ...profile,
        skills: (profile.skills || []).map((skill) => ({
          ...skill,
          verification_status: verificationMap[skill.id]?.status === 'verified' ? 'verified' : 'unverified',
        })),
        verifications: {
          identity: profile.verifications?.identity || false,
          payment: profile.verifications?.payment || false,
          skills: verifications, // array of verification objects
        },
      };
    } catch (error) {
      if (error?.response?.status === 404) {
        return {
          ...profile,
          skills: (profile.skills || []).map((skill) => ({ ...skill, verification_status: 'unverified' })),
          verifications: { identity: false, payment: false, skills: [] },
        };
      }
      console.error(`Verification fetch error for user ${profile.user_id}:`, error);
      return { ...profile, verifications: { identity: false, payment: false, skills: [] } };
    }
  }, []);

  const fetchProfiles = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const response = await fetchAllFreelancerProfiles(page);
      const profilesData = Array.isArray(response.data) ? response.data : [];
      const hydrated = await Promise.all(profilesData.map(enhanceProfileWithVerifications));
      setRawProfiles(hydrated);
      setProfiles(hydrated);
      setPagination({
        current: response.current_page || 1,
        pageSize: response.per_page || 10,
        total: response.total || 0,
      });
      setSelectedRowKeys([]);
    } catch (error) {
      console.error('Fetch profiles error:', error);
      messageApi.error('Failed to fetch profiles');
      setRawProfiles([]);
      setProfiles([]);
    } finally {
      setLoading(false);
    }
  }, [enhanceProfileWithVerifications, messageApi]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  // ---------- Statistics ----------
  const summaryStats = useMemo(() => {
    const total = rawProfiles.length;
    const active = rawProfiles.filter(p => p.isActive).length;
    const identityVerified = rawProfiles.filter(p => p.verifications?.identity).length;
    return { total, active, identityVerified, deactivated: total - active };
  }, [rawProfiles]);

  // ---------- Filtering ----------
  const filteredProfiles = useMemo(() => {
    let arr = [...rawProfiles];
    if (statusFilter !== 'any') {
      const wantActive = statusFilter === 'active';
      arr = arr.filter(p => !!p.isActive === wantActive);
    }
    if (verificationFilter !== 'any') {
      const wantVerified = verificationFilter === 'verified';
      arr = arr.filter(p => !!(p.verifications?.identity) === wantVerified);
    }
    const query = debouncedSearch.trim().toLowerCase();
    if (query) {
      arr = arr.filter(p => {
        const name = (p.name || '').toLowerCase();
        const title = (p.title || '').toLowerCase();
        const skills = (p.skills || []).map(s => s.name?.toLowerCase()).join(' ');
        return name.includes(query) || title.includes(query) || skills.includes(query);
      });
    }
    return arr;
  }, [rawProfiles, statusFilter, verificationFilter, debouncedSearch]);

  useEffect(() => {
    setProfiles(filteredProfiles);
  }, [filteredProfiles]);

  // ---------- CRUD & Verification Actions ----------
  const updateProfileState = useCallback((userId, updates) => {
    setRawProfiles(prev => prev.map(p => (p.user_id === userId ? { ...p, ...updates } : p)));
  }, []);

  const handleDelete = useCallback(async (userId) => {
    try {
      await deleteFreelancerProfile(userId);
      messageApi.success('Profile deleted');
      fetchProfiles(pagination.current);
    } catch (error) {
      messageApi.error('Delete failed');
    }
  }, [fetchProfiles, pagination.current, messageApi]);

  const handleDeactivate = useCallback(async (userId) => {
    try {
      await deactivateFreelancerProfile(userId);
      updateProfileState(userId, { isActive: false });
      messageApi.success('Profile deactivated');
    } catch (error) {
      messageApi.error('Deactivation failed');
    }
  }, [updateProfileState, messageApi]);

  const handleActivate = useCallback(async (userId) => {
    try {
      await activateFreelancerProfile(userId);
      updateProfileState(userId, { isActive: true });
      messageApi.success('Profile activated');
    } catch (error) {
      messageApi.error('Activation failed');
    }
  }, [updateProfileState, messageApi]);

  // Refresh the currently opened profile in the modal
  const refreshCurrentProfile = useCallback(async () => {
    if (!selectedProfile) return;
    const updated = rawProfiles.find(p => p.user_id === selectedProfile.user_id);
    if (updated) {
      setSelectedProfile(updated);
      setModalRefreshKey(prev => prev + 1); // Force re-render of modal content
    } else {
      // If profile disappeared, close modal
      setDetailModalVisible(false);
      setSelectedProfile(null);
    }
  }, [selectedProfile, rawProfiles]);

  const handleVerifySkill = useCallback(async (userId, skillName, verified, skillId) => {
    const loadingKey = skillId;
    setVerifyLoading(prev => ({ ...prev, [loadingKey]: true }));
    try {
      await verifyFreelancerSkill(userId, skillName, verified);
      // Refresh all profiles to get new verification data
      await fetchProfiles(pagination.current);
      // Also refresh the modal content if this profile is open
      if (detailModalVisible && selectedProfile?.user_id === userId) {
        await refreshCurrentProfile();
      }
      messageApi.success(`Skill "${skillName}" ${verified ? 'verified' : 'unverified'}`);
    } catch (error) {
      messageApi.error('Skill verification failed');
    } finally {
      setVerifyLoading(prev => ({ ...prev, [loadingKey]: false }));
    }
  }, [fetchProfiles, pagination.current, detailModalVisible, selectedProfile, refreshCurrentProfile, messageApi]);

  const handleVerifyIdentity = useCallback(async (userId, verified) => {
    const loadingKey = `identity_${userId}`;
    setVerifyLoading(prev => ({ ...prev, [loadingKey]: true }));
    try {
      await verifyFreelancerIdentity(userId, verified);
      await fetchProfiles(pagination.current);
      if (detailModalVisible && selectedProfile?.user_id === userId) {
        await refreshCurrentProfile();
      }
      messageApi.success(`Identity ${verified ? 'verified' : 'unverified'}`);
    } catch (error) {
      messageApi.error('Identity verification failed');
    } finally {
      setVerifyLoading(prev => ({ ...prev, [loadingKey]: false }));
    }
  }, [fetchProfiles, pagination.current, detailModalVisible, selectedProfile, refreshCurrentProfile, messageApi]);

  const handleVerifyPayment = useCallback(async (userId, verified) => {
    const loadingKey = `payment_${userId}`;
    setVerifyLoading(prev => ({ ...prev, [loadingKey]: true }));
    try {
      await verifyFreelancerPaymentMethod(userId, verified);
      await fetchProfiles(pagination.current);
      if (detailModalVisible && selectedProfile?.user_id === userId) {
        await refreshCurrentProfile();
      }
      messageApi.success(`Payment method ${verified ? 'verified' : 'unverified'}`);
    } catch (error) {
      messageApi.error('Payment verification failed');
    } finally {
      setVerifyLoading(prev => ({ ...prev, [loadingKey]: false }));
    }
  }, [fetchProfiles, pagination.current, detailModalVisible, selectedProfile, refreshCurrentProfile, messageApi]);

  const handleDeleteVerification = useCallback(async (verificationId) => {
    try {
      await deleteSkillVerification(verificationId);
      messageApi.success('Verification record deleted');
      await fetchProfiles(pagination.current);
      if (detailModalVisible && selectedProfile) {
        await refreshCurrentProfile();
      }
    } catch (error) {
      messageApi.error('Failed to delete verification');
    }
  }, [fetchProfiles, pagination.current, detailModalVisible, selectedProfile, refreshCurrentProfile, messageApi]);

  const handleOpenEditModal = useCallback((record) => {
    setEditingRecord(record);
    setIsEditModalVisible(true);
  }, []);

  const handleModalCancel = useCallback(() => {
    setIsEditModalVisible(false);
    setEditingRecord(null);
  }, []);

  const handleModalOk = useCallback(() => {
    setIsEditModalVisible(false);
    setEditingRecord(null);
    fetchProfiles(pagination.current);
  }, [fetchProfiles, pagination.current]);

  // ---------- Bulk Actions & Export ----------
  const exportToCSV = useCallback(() => {
    const rows = (profiles || []).map(p => ({
      user_id: p.user_id,
      name: p.name,
      title: p.title,
      hourlyRate: p.hourlyRate,
      location: p.location,
      phone_number: p.phone_number,
      paymentMethods: p.paymentMethods?.map(m => m.name).join('|') || '',
      isActive: p.isActive ? 'Active' : 'Inactive',
      identityVerified: p.verifications?.identity ? 'Yes' : 'No',
      paymentVerified: p.verifications?.payment ? 'Yes' : 'No',
      skills: (p.skills || []).map(s => `${s.name}(${s.verification_status === 'verified' ? 'Verified' : 'Unverified'})`).join('|'),
      nationalIdImage: p.nationalIdImageUrl || 'N/A',
    }));
    if (rows.length === 0) {
      messageApi.info('No data to export');
      return;
    }
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map(r => headers.map(h => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `freelancers_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    messageApi.success('Exported to CSV');
  }, [profiles, messageApi]);

  const onBulkActivate = useCallback(async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      await Promise.all(selectedRowKeys.map(id => activateFreelancerProfile(id)));
      messageApi.success(`${selectedRowKeys.length} profiles activated`);
      fetchProfiles(pagination.current);
      setSelectedRowKeys([]);
    } catch (error) {
      messageApi.error('Bulk activation failed');
    }
  }, [selectedRowKeys, fetchProfiles, pagination.current, messageApi]);

  const onBulkDeactivate = useCallback(async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      await Promise.all(selectedRowKeys.map(id => deactivateFreelancerProfile(id)));
      messageApi.success(`${selectedRowKeys.length} profiles deactivated`);
      fetchProfiles(pagination.current);
      setSelectedRowKeys([]);
    } catch (error) {
      messageApi.error('Bulk deactivation failed');
    }
  }, [selectedRowKeys, fetchProfiles, pagination.current, messageApi]);

  const onBulkDelete = useCallback(async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      await Promise.all(selectedRowKeys.map(id => deleteFreelancerProfile(id)));
      messageApi.success(`${selectedRowKeys.length} profiles deleted`);
      fetchProfiles(pagination.current);
      setSelectedRowKeys([]);
    } catch (error) {
      messageApi.error('Bulk deletion failed');
    }
  }, [selectedRowKeys, fetchProfiles, pagination.current, messageApi]);

  // ---------- Table Configuration ----------
  const rowSelection = useMemo(() => ({
    selectedRowKeys,
    onChange: (keys) => setSelectedRowKeys(keys),
    preserveSelectedRowKeys: true,
  }), [selectedRowKeys]);

  const handleTableChange = useCallback((newPagination) => {
    fetchProfiles(newPagination.current);
  }, [fetchProfiles]);

  const showProfileDetails = useCallback((record) => {
    setSelectedProfile(record);
    setModalRefreshKey(prev => prev + 1);
    setDetailModalVisible(true);
  }, []);

  const closeDetailModal = useCallback(() => {
    setDetailModalVisible(false);
    setSelectedProfile(null);
  }, []);

  // Columns (add a "View" button)
  const columns = useMemo(() => {
    const baseColumns = getColumns({
      verifyLoading,
      handleVerifySkill,
      handleVerifyIdentity,
      handleVerifyPayment,
      handleDelete,
      handleDeactivate,
      handleActivate,
      messageApi,
      isMobile,
    });
    const viewColumn = {
      title: 'Details',
      key: 'view_details',
      fixed: isMobile ? false : 'left',
      width: 80,
      render: (_, record) => (
        <Button type="link" icon={<EyeOutlined />} onClick={() => showProfileDetails(record)}>
          View
        </Button>
      ),
    };
    const processed = baseColumns.map(col => ({ ...col, responsive: undefined, width: col.width || 120 }));
    return [viewColumn, ...processed];
  }, [verifyLoading, handleVerifySkill, handleVerifyIdentity, handleVerifyPayment, handleDelete, handleDeactivate, handleActivate, messageApi, isMobile, showProfileDetails]);

  // ========== MODAL CONTENT (Improved Layout + Fixed Toggle & Verified List) ==========
  const renderSkillsSection = () => {
    if (!selectedProfile) return null;
    const skills = selectedProfile.skills || [];
    if (skills.length === 0) {
      return <Empty description="No skills added by this freelancer" />;
    }
    return (
      <List
        itemLayout="horizontal"
        dataSource={skills}
        renderItem={(skill) => {
          const isVerified = skill.verification_status === 'verified';
          return (
            <List.Item
              actions={[
                <Tooltip title={isVerified ? 'Mark as unverified' : 'Verify skill'}>
                  <Switch
                    checked={isVerified}
                    onChange={(checked) => handleVerifySkill(selectedProfile.user_id, skill.name, checked, skill.id)}
                    loading={verifyLoading[skill.id]}
                    checkedChildren={<CheckOutlined />}
                    unCheckedChildren={<CloseOutlined />}
                  />
                </Tooltip>
              ]}
            >
              <List.Item.Meta
                avatar={
                  isVerified ? (
                    <VerifiedOutlined style={{ color: '#52c41a', fontSize: 20 }} />
                  ) : (
                    <CloseOutlined style={{ color: '#ff4d4f', fontSize: 20 }} />
                  )
                }
                title={<Text strong>{skill.name}</Text>}
                description={
                  <Tag color={isVerified ? 'green' : 'default'}>
                    {isVerified ? 'Verified' : 'Unverified'}
                  </Tag>
                }
              />
            </List.Item>
          );
        }}
      />
    );
  };

  const renderVerifiedSkillsOnly = () => {
    if (!selectedProfile) return null;
    const verifiedVerifications = (selectedProfile.verifications?.skills || []).filter(v => v.status === 'verified');
    if (verifiedVerifications.length === 0) {
      return <Empty description="No verified skills yet" />;
    }
    // Build a map of skill_id -> skill name from the skills array
    const skillNameMap = (selectedProfile.skills || []).reduce((map, skill) => {
      map[skill.id] = skill.name;
      return map;
    }, {});
    return (
      <List
        itemLayout="horizontal"
        dataSource={verifiedVerifications}
        renderItem={(verification) => {
          const skillName = verification.skill_name || skillNameMap[verification.skill_id] || `Skill ID ${verification.skill_id}`;
          return (
            <List.Item>
              <List.Item.Meta
                avatar={<VerifiedOutlined style={{ color: '#52c41a', fontSize: 20 }} />}
                title={<Text strong>{skillName}</Text>}
                description={
                  <Space direction="vertical" size={0}>
                    <Text type="secondary">Verified at: {verification.verified_at ? new Date(verification.verified_at).toLocaleString() : 'Unknown'}</Text>
                    {verification.verified_by && <Text type="secondary">Verified by: {verification.verified_by}</Text>}
                  </Space>
                }
              />
            </List.Item>
          );
        }}
      />
    );
  };

  const renderProfileModalContent = () => {
    if (!selectedProfile) return null;
    const record = selectedProfile;

    return (
      <div key={modalRefreshKey} style={{ maxHeight: '75vh', overflowY: 'auto', paddingRight: 8 }}>
        {/* Header with refresh button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
          <Tooltip title="Refresh profile data">
            <Button icon={<ReloadOutlined />} onClick={refreshCurrentProfile} loading={loading}>
              Refresh
            </Button>
          </Tooltip>
        </div>

        <Tabs defaultActiveKey="1" type="card" size="large">
          {/* Tab 1: Profile Info & Skills */}
          <TabPane tab="Profile Info" key="1">
            <Row gutter={[24, 16]}>
              <Col xs={24} lg={10}>
                <Card bordered={false} style={{ height: '100%', backgroundColor: '#fafafa', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                  <Space direction="vertical" size="large" style={{ width: '100%' }}>
                    <Space align="center">
                      <Avatar size={80} src={record.profile_image_url} icon={<UserOutlined />} />
                      <div>
                        <Title level={4} style={{ marginBottom: 4 }}>{record.name || 'N/A'}</Title>
                        <Text type="secondary">{record.title || 'No Title'}</Text>
                        <div style={{ marginTop: 8 }}>{statusTag(record.isActive)}</div>
                      </div>
                    </Space>
                    <Descriptions bordered column={1} size="small" labelStyle={{ fontWeight: 500, width: '130px' }}>
                      <Descriptions.Item label="Hourly Rate">
                        {record.hourlyRate ? <Tag color="blue">${record.hourlyRate}</Tag> : <Text type="secondary">N/A</Text>}
                      </Descriptions.Item>
                      <Descriptions.Item label="Availability">{record.availability || <Text type="secondary">N/A</Text>}</Descriptions.Item>
                      <Descriptions.Item label="Location">{record.location || <Text type="secondary">N/A</Text>}</Descriptions.Item>
                      <Descriptions.Item label="Phone Number">{record.phone_number || <Text type="secondary">N/A</Text>}</Descriptions.Item>
                      <Descriptions.Item label="Payment Methods">
                        <Space direction="vertical" size={0}>
                          {record.paymentMethods?.length ? (
                            record.paymentMethods.map((method, idx) => (
                              <div key={idx}>
                                <Text strong>{method.name}</Text>
                                <Text type="secondary" style={{ marginLeft: 8 }}>
                                  {method.bank_account_number && `(Acc: ${method.bank_account_number})`}
                                  {method.bank_account_holder_name && ` (Holder: ${method.bank_account_holder_name})`}
                                </Text>
                              </div>
                            ))
                          ) : <Text type="secondary">No payment methods</Text>}
                        </Space>
                      </Descriptions.Item>
                      <Descriptions.Item label="Link">
                        <Link href={`/freelancer/${record.user_id}`} target="_blank">View Profile <LinkOutlined /></Link>
                      </Descriptions.Item>
                    </Descriptions>
                    <div>
                      <Title level={5}>About</Title>
                      <ExpandableText text={record.about} rows={4} />
                    </div>
                  </Space>
                </Card>
              </Col>
              <Col xs={24} lg={14}>
                <Card title="Skills Verification" bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 16 }}>
                  {renderSkillsSection()}
                </Card>
                <Card title="Identity & Payment Verification" bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                  <Row gutter={16}>
                    <Col span={12}>
                      <Space direction="vertical">
                        <Text strong>Identity</Text>
                        <Tag color={record.verifications?.identity ? 'green' : 'default'}>
                          {record.verifications?.identity ? 'Verified' : 'Unverified'}
                        </Tag>
                        <Button
                          type="link"
                          onClick={() => handleVerifyIdentity(record.user_id, !record.verifications?.identity)}
                          loading={verifyLoading[`identity_${record.user_id}`]}
                        >
                          {record.verifications?.identity ? 'Unverify' : 'Verify'}
                        </Button>
                      </Space>
                    </Col>
                    <Col span={12}>
                      <Space direction="vertical">
                        <Text strong>Payment Method</Text>
                        <Tag color={record.verifications?.payment ? 'green' : 'default'}>
                          {record.verifications?.payment ? 'Verified' : 'Unverified'}
                        </Tag>
                        <Button
                          type="link"
                          onClick={() => handleVerifyPayment(record.user_id, !record.verifications?.payment)}
                          loading={verifyLoading[`payment_${record.user_id}`]}
                        >
                          {record.verifications?.payment ? 'Unverify' : 'Verify'}
                        </Button>
                      </Space>
                    </Col>
                  </Row>
                </Card>
              </Col>
            </Row>
          </TabPane>

          {/* Tab 2: Experience & Portfolio */}
          <TabPane tab="Experience & Portfolio" key="2">
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card title="Work Experience" bordered={false} style={{ borderRadius: 12 }}>
                  <List
                    itemLayout="vertical"
                    dataSource={record.experience || []}
                    renderItem={(item) => (
                      <List.Item>
                        <List.Item.Meta
                          title={
                            <Space split={<Divider type="vertical" />}>
                              <Text strong>{item.role}</Text>
                              <Text type="secondary">{item.company}</Text>
                            </Space>
                          }
                          description={<Text type="secondary">{item.period}</Text>}
                        />
                        <ExpandableText text={item.description} />
                      </List.Item>
                    )}
                    locale={{ emptyText: <Empty description="No experience listed" /> }}
                  />
                </Card>
              </Col>
              <Col span={24}>
                <Card title="Portfolio Projects" bordered={false} style={{ borderRadius: 12 }}>
                  <Row gutter={[16, 16]}>
                    {record.portfolio?.length ? (
                      record.portfolio.map((item, idx) => (
                        <Col xs={24} md={12} key={idx}>
                          <Card
                            hoverable
                            cover={item.imageUrl && <Image alt={item.title} src={item.imageUrl} style={{ height: 180, objectFit: 'cover' }} />}
                            actions={item.url ? [<Link href={item.url} target="_blank"><LinkOutlined /> View Project</Link>] : []}
                          >
                            <Card.Meta
                              title={item.title || `Project ${idx + 1}`}
                              description={<ExpandableText text={item.description} rows={2} />}
                            />
                          </Card>
                        </Col>
                      ))
                    ) : (
                      <Col span={24}>
                        <Empty description="No portfolio items" />
                      </Col>
                    )}
                  </Row>
                </Card>
              </Col>
            </Row>
          </TabPane>

          {/* Tab 3: Verification Files & Verified Skills */}
          <TabPane tab="Verification Files" key="3">
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card title="National ID Document" bordered={false} style={{ borderRadius: 12 }}>
                  {record.nationalIdImageUrl ? (
                    <Image src={record.nationalIdImageUrl} alt="National ID" width={200} preview />
                  ) : (
                    <Text type="secondary">No ID uploaded</Text>
                  )}
                  <IdcardOutlined style={{ color: record.nationalIdImageUrl ? '#52c41a' : '#d9d9d9', fontSize: 20, marginLeft: 16 }} />
                </Card>
              </Col>
              <Col span={24}>
                <Card title="✅ Skill Verification Details (Verified Skills)" bordered={false} style={{ borderRadius: 12 }}>
                  {renderVerifiedSkillsOnly()}
                </Card>
              </Col>
              <Col span={24}>
                <FreelancerVerificationFileManagement
                  profile={record}
                  onVerifySkill={handleVerifySkill}
                  verifyLoading={verifyLoading}
                  onEdit={() => handleOpenEditModal(record)}
                  onDelete={handleDeleteVerification}
                  ExpandableText={ExpandableText}
                />
              </Col>
            </Row>
          </TabPane>
        </Tabs>
      </div>
    );
  };

  // ---------- Render ----------
  return (
    <>
      {contextHolder}
      {/* Summary Statistics Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Total Profiles" value={summaryStats.total} prefix={<TeamOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Active" value={summaryStats.active} prefix={<UserSwitchOutlined />} valueStyle={{ color: '#3f8600' }} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Identity Verified" value={summaryStats.identityVerified} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#1890ff' }} />
          </Card>
        </Col>
      </Row>

      {/* Toolbar */}
      <Toolbar
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        verificationFilter={verificationFilter}
        setVerificationFilter={setVerificationFilter}
        exportToCSV={exportToCSV}
        onBulkActivate={onBulkActivate}
        onBulkDeactivate={onBulkDeactivate}
        onBulkDelete={onBulkDelete}
        selectedRowKeys={selectedRowKeys}
      />

      {/* Profiles Table */}
      <Card style={{ marginTop: 16, borderRadius: 8 }}>
        <Spin spinning={loading} size="large" tip="Loading profiles...">
          <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <Table
              columns={columns}
              dataSource={profiles}
              rowKey="user_id"
              pagination={{
                ...pagination,
                showSizeChanger: false,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
              }}
              onChange={handleTableChange}
              scroll={{ x: isMobile ? 800 : 'max-content' }}
              sticky={{ offsetHeader: 0 }}
              size={isMobile ? 'small' : 'middle'}
              rowSelection={rowSelection}
              locale={{
                emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No freelancer profiles found" />,
              }}
            />
          </div>
        </Spin>
      </Card>

      {/* Profile Details Modal */}
      <Modal
        title={
          <Space>
            <UserOutlined />
            <span>Freelancer Profile Overview</span>
            {selectedProfile && statusTag(selectedProfile.isActive)}
          </Space>
        }
        open={detailModalVisible}
        onCancel={closeDetailModal}
        width="90%"
        style={{ top: 20, maxWidth: 1400 }}
        footer={[<Button key="close" onClick={closeDetailModal} type="primary">Close</Button>]}
        destroyOnClose
      >
        {renderProfileModalContent()}
      </Modal>

      {/* Skill Verification Form Modal */}
      <SkillVerificationForm
        visible={isEditModalVisible}
        onCancel={handleModalCancel}
        onOk={handleModalOk}
        mode="edit"
        initialValues={editingRecord}
      />
    </>
  );
};

export default FreelancerProfileManagementForAdmin;