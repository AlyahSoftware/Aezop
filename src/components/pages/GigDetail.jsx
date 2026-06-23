import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Row,
    Col,
    Card,
    Typography,
    Tag,
    Button,
    Empty,
    Divider,
    Space,
    Avatar,
    message,
    Tooltip,
    Skeleton,
    List,
    Descriptions,
    Breadcrumb,
    Tabs,
    Popover,
    Carousel,
} from 'antd';
import {
    EnvironmentOutlined,
    DollarCircleOutlined,
    StarFilled,
    CheckCircleOutlined,
    CloseCircleOutlined,
    UserOutlined,
    HomeOutlined,
    ClockCircleOutlined,
    SyncOutlined,
    HeartOutlined,
    HeartFilled,
    ShareAltOutlined,
    LinkOutlined,
    YoutubeFilled,
    ArrowRightOutlined,
    CrownOutlined,
} from '@ant-design/icons';
import axios from '../../api/axiosConfig';
import GigDetailModal from './GigDetailModal';

const { Title, Text } = Typography;

const getImageUrl = (path, context) => {
    if (!path || typeof path !== 'string') {
        return 'https://aezope.com/images/aezop-gig.png';
    }
    if (path.startsWith('http')) {
        return path;
    }
    let formattedPath = path;
    if (path.startsWith('/storage/')) {
        formattedPath = path.substring(9);
    } else if (path.startsWith('storage/')) {
        formattedPath = path.substring(8);
    } else if (path.startsWith('/')) {
        formattedPath = path.substring(1);
    }
    return `https://aezope.com/storage/${formattedPath}`;
};

const styles = {
    pageContainer: {
        padding: '16px',
        background: '#f5f7fa',
        minHeight: '100vh',
    },
    pageHeader: {
        background: '#fff',
        padding: '12px 16px',
        border: '1px solid #e8ecef',
        borderRadius: '8px',
        marginBottom: '16px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
    },
    card: {
        border: 'none',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
        transition: 'all 0.3s ease',
    },
    sidebarCard: {
        borderRadius: '8px',
        background: '#fff',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
        padding: '12px',
    },
    stickySidebar: {
        position: 'sticky',
        top: '16px',
        maxHeight: 'calc(100vh - 32px)',
        overflowY: 'auto',
        scrollbarWidth: 'thin',
        scrollbarColor: '#d9d9d9 #f5f7fa',
    },
    listItem: {
        padding: '0',
        border: 'none',
        fontSize: '15px',
        margin: '0',
    },
    verifiedGreen: {
        color: '#52c41a',
        fontSize: '16px',
        marginLeft: '4px',
    },
    unverifiedGrey: {
        color: '#bfbfbf',
    },
    sectionTitle: {
        marginTop: '16px',
        marginBottom: '8px',
        fontWeight: 600,
    },
    gigImage: {
        width: '100%',
        maxWidth: '100%',
        height: 'auto',
        maxHeight: '300px',
        objectFit: 'cover',
        borderRadius: '8px',
        transition: 'transform 0.3s ease',
        display: 'block',
        margin: '0 auto',
    },
    freelancerHeader: {
        display: 'flex',
        alignItems: 'center',
        width: '100%',
        padding: '8px 0',
    },
    avatarWrapper: {
        position: 'relative',
        marginRight: '12px',
    },
    founderBadge: {
        position: 'absolute',
        bottom: '-2px',
        right: '-2px',
        backgroundColor: '#fff',
        borderRadius: '50%',
        padding: '3px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 0 6px rgba(0,0,0,0.2)',
    },
    founderStar: {
        color: '#ffc107',
        fontSize: '16px',
    },
    orderButton: {
        width: '100%',
        maxWidth: '100%',
        margin: '12px auto 0',
        display: 'block',
        height: '40px',
        fontSize: '14px',
        borderRadius: '6px',
        transition: 'all 0.3s ease',
    },
    actionButtons: {
        position: 'absolute',
        top: '12px',
        right: '12px',
        display: 'flex',
        gap: '8px',
        zIndex: 10,
    },
    faqQuestion: {
        fontSize: '16px',
        fontWeight: '600',
        marginBottom: '8px',
        color: '#1a1a1a',
    },
    faqAnswer: {
        color: 'rgba(0, 0, 0, 0.7)',
        marginBottom: '16px',
        lineHeight: '1.6',
    },
    guidelineItem: {
        marginBottom: '8px',
        padding: '0',
    },
    linkContainer: {
        marginTop: '16px',
        padding: '8px',
        background: '#fafafa',
        borderRadius: '6px',
    },
    contentSection: {
        padding: '16px',
        background: '#fff',
        borderRadius: '8px',
    },
    carouselItem: {
        padding: '12px',
        borderRadius: '8px',
        minHeight: '150px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    carouselTitle: {
        marginBottom: '4px',
        color: '#1f2937',
        fontWeight: 600,
        fontSize: '14px',
    },
    carouselText: {
        color: '#4b5563',
        fontSize: '12px',
        lineHeight: '1.4',
    },
    verificationTag: {
        fontSize: '12px',
        padding: '2px 8px',
        borderRadius: '4px',
    },
};

const promotions = [
    {
        title: 'Order Now',
        description: 'Get started with your project today at the best price!',
        bg: 'linear-gradient(135deg, #e0f7fa, #b2ebf2)',
        icon: <DollarCircleOutlined style={{ fontSize: '24px', color: '#10b981' }} />,
        cta: 'Order Now',
    },
    {
        title: 'Switch to Standard',
        description: 'Upgrade to Standard for faster delivery and more features!',
        bg: 'linear-gradient(135deg, #fff3e0, #ffe0b2)',
        icon: <StarFilled style={{ fontSize: '24px', color: '#f59e0b' }} />,
        cta: 'Switch to Standard',
    },
    {
        title: 'Switch to Premium',
        description: 'Go Premium for priority support and exclusive benefits!',
        bg: 'linear-gradient(135deg, #f0f4ff, #d1e0ff)',
        icon: <CrownOutlined style={{ fontSize: '24px', color: '#7c3aed' }} />,
        cta: 'Switch to Premium',
    },
];

const GigDetailSkeleton = () => (
    <div style={styles.pageContainer}>
        <div style={styles.pageHeader}>
            <Skeleton.Input style={{ width: 200 }} active size="small" />
        </div>
        <Row gutter={[16, 16]}>
            <Col xs={24} lg={16}>
                <Card style={styles.card}>
                    <Skeleton active title={{ width: '70%' }} paragraph={{ rows: 2 }} />
                    <Skeleton.Image style={{ width: '100%', height: 150, marginBottom: 16, marginTop: 16 }} />
                    <Skeleton active paragraph={{ rows: 6 }} />
                </Card>
            </Col>
            <Col xs={24} lg={8}>
                <div style={styles.stickySidebar}>
                    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                        <Card style={styles.sidebarCard}><Skeleton active paragraph={{ rows: 6 }} /></Card>
                        <Card style={styles.sidebarCard}><Skeleton active avatar paragraph={{ rows: 4 }} /></Card>
                    </Space>
                </div>
            </Col>
        </Row>
    </div>
);

const GigMainContent = ({ gig }) => {
    const [isLiked, setIsLiked] = useState(false);

    const handleLike = () => {
        setIsLiked(!isLiked);
        message.info(isLiked ? 'Removed from favorites' : 'Added to favorites');
    };

    const handleShare = (platform) => {
        const shareUrl = window.location.href;
        const shareText = `Check out this gig: ${gig.title}`;
        let url;

        switch (platform) {
            case 'twitter':
                url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
                break;
            case 'facebook':
                url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
                break;
            case 'linkedin':
                url = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(gig.title)}`;
                break;
            case 'copy':
                navigator.clipboard.writeText(shareUrl)
                    .then(() => message.success('Link copied to clipboard!'))
                    .catch(() => message.error('Failed to copy link'));
                return;
            default:
                return;
        }

        window.open(url, '_blank', 'noopener,noreferrer');
    };

    const shareContent = (
        <Space direction="vertical">
            <Button block onClick={() => handleShare('twitter')} icon={<ShareAltOutlined />}>Share on Twitter</Button>
            <Button block onClick={() => handleShare('facebook')} icon={<ShareAltOutlined />}>Share on Facebook</Button>
            <Button block onClick={() => handleShare('linkedin')} icon={<ShareAltOutlined />}>Share on LinkedIn</Button>
            <Button block onClick={() => handleShare('copy')} icon={<LinkOutlined />}>Copy Link</Button>
        </Space>
    );

    const isYouTubeUrl = (url) => {
        return url && (url.includes('youtube.com') || url.includes('youtu.be'));
    };

    const gigUrl = gig ? `${window.location.origin}/gigs/${gig.category?.name ? gig.category.name.toLowerCase().replace(/\s+/g, '-') : 'general'}/${gig.subcategory?.name ? gig.subcategory.name.toLowerCase().replace(/\s+/g, '-') : 'service'}/${gig.title ? gig.title.toLowerCase().replace(/\s+/g, '-') : 'gig'}-${gig.id}` : '';
    const displayUrl = gig.url || gigUrl;
    const additionalUrls = gig.additional_urls || [];

    const renderHTML = (htmlString) => {
        return { __html: htmlString };
    };

    return (
        <Card style={{ ...styles.card, padding: '16px' }} bodyStyle={{ padding: 0 }}>
            <div style={styles.actionButtons}>
                <Tooltip title={isLiked ? 'Remove from favorites' : 'Add to favorites'}>
                    <Button
                        icon={isLiked ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />}
                        onClick={handleLike}
                        shape="circle"
                        size="large"
                        style={{ boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)' }}
                    />
                </Tooltip>
                <Popover content={shareContent} title="Share this gig" trigger="click">
                    <Button icon={<ShareAltOutlined />} shape="circle" size="large" style={{ boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)' }} />
                </Popover>
            </div>
            <div style={styles.contentSection}>
                <Title level={2} style={{ marginBottom: 12, color: '#1a1a1a', fontSize: '20px' }}>{gig.title}</Title>
                <Space align="center" style={{ marginBottom: 12 }} wrap>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                        Posted on {new Date(gig.created_at).toLocaleDateString()}
                    </Text>
                    {gig.category && <Tag color="blue" style={{ fontSize: '12px', padding: '2px 8px' }}>{gig.category.name}</Tag>}
                    {gig.subcategory && <Tag color="cyan" style={{ fontSize: '12px', padding: '2px 8px' }}>{gig.subcategory.name}</Tag>}
                </Space>
                <Divider style={{ margin: '12px 0' }} />
                <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                    <img
                        style={styles.gigImage}
                        src={getImageUrl(gig.featured_image, { gigId: gig.id, type: 'featured' })}
                        alt={gig.title}
                        onError={(e) => {
                            e.target.src = 'https://aezope.com/images/aezop-gig.png';
                            e.target.onerror = null;
                        }}
                    />
                </div>
                <Title level={4} style={styles.sectionTitle}>Description</Title>
                <div
                    style={{ fontSize: '14px', lineHeight: '1.6', color: '#2d2d2d' }}
                    dangerouslySetInnerHTML={renderHTML(gig.description)}
                />
                {gig.requirements?.length > 0 && (
                    <>
                        <Divider style={{ margin: '16px 0' }} />
                        <Title level={4} style={styles.sectionTitle}>Essential Guidelines</Title>
                        <Space direction="vertical" style={{ width: '100%' }} size="small">
                            {gig.requirements.map((req, index) => (
                                <div key={index} style={styles.guidelineItem}>
                                    <Text strong style={styles.faqQuestion}>
                                        <CheckCircleOutlined style={{ marginRight: 6, color: '#52c41a' }} />
                                        {req.question}
                                    </Text>
                                    {req.answer && (
                                        <Text style={styles.faqAnswer}>{req.answer}</Text>
                                    )}
                                    {req.features?.length > 0 && (
                                        <div>
                                            {req.features.filter(Boolean).map((feature, idx) => (
                                                <Text key={idx} style={{ fontSize: '14px', color: '#2d2d2d', display: 'block' }}>
                                                    {feature}
                                                </Text>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </Space>
                    </>
                )}
                {gig.faqs?.length > 0 && (
                    <>
                        <Divider style={{ margin: '16px 0' }} />
                        <Title level={4} style={styles.sectionTitle}>Frequently Asked Questions</Title>
                        <Space direction="vertical" style={{ width: '100%' }} size="small">
                            {gig.faqs.map((faq, index) => (
                                <div key={index}>
                                    <Text strong style={styles.faqQuestion}>
                                        <CheckCircleOutlined style={{ marginRight: 6, color: '#52c41a' }} />
                                        {faq.question}
                                    </Text>
                                    <Text style={styles.faqAnswer}>{faq.answer}</Text>
                                </div>
                            ))}
                        </Space>
                    </>
                )}
                <Divider style={{ margin: '16px 0' }} />
                <Title level={4} style={styles.sectionTitle}>Tags</Title>
                <Space wrap size={[6, 8]}>
                    {gig.tags?.map(tag => (
                        <Tag key={tag.id} style={{ fontSize: '12px', padding: '4px 8px', borderRadius: '4px' }}>{tag.name}</Tag>
                    ))}
                </Space>
                {(displayUrl || additionalUrls.length > 0) && (
                    <div style={styles.linkContainer}>
                        {additionalUrls.length > 0 && (
                            <>
                                <Title level={5} style={{ ...styles.sectionTitle, marginBottom: '8px' }}>
                                    <Tag color="blue" style={{ fontSize: '12px', padding: '2px 8px' }}>Additional URLs</Tag>
                                </Title>
                                <Space direction="vertical" style={{ width: '100%' }} size="small">
                                    {additionalUrls.map((url, index) => (
                                        <div key={index}>
                                            <Text style={{ fontSize: '12px', color: '#2d2d2d' }}>Additional URL:</Text>
                                            <Tooltip title={`Open link: ${url}`}>
                                                <Tag
                                                    icon={isYouTubeUrl(url) ? <YoutubeFilled /> : <LinkOutlined />}
                                                    color={isYouTubeUrl(url) ? '#cd201f' : 'default'}
                                                    style={{ cursor: 'pointer', maxWidth: '100%', fontSize: '12px', padding: '4px 8px', marginTop: '4px' }}
                                                >
                                                    <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
                                                        <Text ellipsis={{ tooltip: url }} style={{ maxWidth: '200px', color: 'inherit', fontSize: '12px' }}>
                                                            {isYouTubeUrl(url) ? 'Watch on YouTube' : url}
                                                        </Text>
                                                    </a>
                                                </Tag>
                                            </Tooltip>
                                        </div>
                                    ))}
                                </Space>
                                <Divider style={{ margin: '12px 0' }} />
                            </>
                        )}
                        {displayUrl && (
                            <div>
                                <Text style={{ fontSize: '12px', color: '#2d2d2d' }}>Gig URL:</Text>
                                <Tooltip title={`Open link: ${displayUrl}`}>
                                    <Tag
                                        icon={isYouTubeUrl(gig.url) ? <YoutubeFilled /> : <LinkOutlined />}
                                        color={isYouTubeUrl(gig.url) ? '#cd201f' : 'default'}
                                        style={{ cursor: 'pointer', maxWidth: '100%', fontSize: '12px', padding: '4px 8px', marginTop: '4px' }}
                                    >
                                        <a href={displayUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
                                            <Text ellipsis={{ tooltip: displayUrl }} style={{ maxWidth: '200px', color: 'inherit', fontSize: '12px' }}>
                                                {isYouTubeUrl(gig.url) ? 'Watch on YouTube' : displayUrl}
                                            </Text>
                                        </a>
                                    </Tag>
                                </Tooltip>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </Card>
    );
};

const PackagesSidebar = ({ gig, freelancerName, onCreateOrder }) => {
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState('basic');

    if (!gig) return null;

    const handleOrder = (packageName) => {
        setSelectedPackage(packageName.toLowerCase());
        setModalVisible(true);
    };

    const packageTiers = [
        { key: 'basic', data: { title: 'Basic', price: gig.basic_price, delivery: gig.basic_delivery_time, revisions: gig.basic_revisions, features: gig.basic_descriptions }},
        { key: 'standard', data: { title: 'Standard', price: gig.standard_price, delivery: gig.standard_delivery_time, revisions: gig.standard_revisions, features: gig.standard_descriptions }},
        { key: 'premium', data: { title: 'Premium', price: gig.premium_price, delivery: gig.premium_delivery_time, revisions: gig.premium_revisions, features: gig.premium_descriptions }},
    ].filter(p => p.data.price);

    const hasPremium = packageTiers.some(pkg => pkg.key === 'premium');

    if (packageTiers.length === 0) {
        return (
            <Card title="Pricing" style={styles.sidebarCard}>
                <Empty description="Pricing for this service is not available." />
            </Card>
        );
    }

    const renderFeatureList = (features) => (
        <List
            size="small"
            dataSource={features.filter(Boolean)}
            renderItem={(item) => (
                <List.Item style={styles.listItem}>
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 6 }} />{item}
                </List.Item>
            )}
        />
    );

    const handlePromotionClick = (cta) => {
        if (cta === 'Switch to Standard') {
            setSelectedPackage('standard');
            setModalVisible(true);
        } else if (cta === 'Switch to Premium') {
            setSelectedPackage('premium');
            setModalVisible(true);
        } else {
            handleOrder(packageTiers[0].data.title);
        }
    };

    return (
        <div>
            {hasPremium && (
                <Card
                    style={{
                        background: 'linear-gradient(145deg, #ffffff, #f9fafb)',
                        border: 'none',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                        borderRadius: '8px',
                        marginBottom: '12px',
                        overflow: 'hidden',
                    }}
                    bodyStyle={{ padding: 0 }}
                >
                    <Carousel autoplay effect="fade" dotPosition="bottom">
                        {promotions.map((promo, index) => (
                            <div
                                key={index}
                                style={{
                                    ...styles.carouselItem,
                                    background: promo.bg,
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <Title level={4} style={styles.carouselTitle}>
                                            {promo.title}
                                        </Title>
                                        <Text style={styles.carouselText}>
                                            {promo.description}
                                        </Text>
                                    </div>
                                    <div>
                                        {promo.icon}
                                    </div>
                                </div>
                                <Button
                                    type="primary"
                                    shape="round"
                                    style={{
                                        background: '#2563eb',
                                        borderColor: '#2563eb',
                                        fontWeight: 500,
                                        padding: '0 12px',
                                        height: '32px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        marginTop: '8px',
                                        fontSize: '12px',
                                    }}
                                    onClick={() => handlePromotionClick(promo.cta)}
                                >
                                    {promo.cta} <ArrowRightOutlined style={{ marginLeft: '4px' }} />
                                </Button>
                            </div>
                        ))}
                    </Carousel>
                </Card>
            )}
            <Card style={styles.sidebarCard}>
                <Tabs defaultActiveKey={packageTiers[0].key} type="card" tabBarStyle={{ marginBottom: 8 }}>
                    {packageTiers.map(pkg => (
                        <Tabs.TabPane tab={pkg.data.title} key={pkg.key}>
                            <div style={{ padding: '12px 0 0 0' }}>
                                <Row justify="space-between" align="middle" style={{ marginBottom: 8 }}>
                                    <Text strong style={{ fontSize: 16, color: '#1a1a1a' }}>{pkg.data.title} Package</Text>
                                    <Text strong style={{ fontSize: 20, color: '#1677ff' }}>ETB {pkg.data.price}</Text>
                                </Row>
                                <Divider plain style={{ margin: '8px 0' }}>What's Included</Divider>
                                {(pkg.key === 'standard' || pkg.key === 'premium') && packageTiers[0].data.features?.length > 0 && (
                                    renderFeatureList(packageTiers[0].data.features)
                                )}
                                {pkg.key === 'premium' && packageTiers[1]?.data.features?.length > 0 && (
                                    renderFeatureList(packageTiers[1].data.features)
                                )}
                                {pkg.data.features?.length > 0 && (
                                    renderFeatureList(pkg.data.features)
                                )}
                                <Divider style={{ margin: '12px 0' }} />
                                <Descriptions column={1} size="small" style={{ marginBottom: 12 }}>
                                    <Descriptions.Item label={<Space><ClockCircleOutlined /> Delivery</Space>}>
                                        <Text strong style={{ fontSize: 14 }}>{pkg.data.delivery}</Text>
                                    </Descriptions.Item>
                                    <Descriptions.Item label={<Space><SyncOutlined /> Revisions</Space>}>
                                        <Text strong style={{ fontSize: 14 }}>{pkg.data.revisions ?? 'N/A'}</Text>
                                    </Descriptions.Item>
                                </Descriptions>
                                <Button
                                    size="large"
                                    style={{
                                        ...styles.orderButton,
                                        backgroundColor: '#ffd700',
                                        borderColor: '#ffd700',
                                        color: '#000',
                                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)',
                                        fontSize: 14,
                                    }}
                                    onClick={() => handleOrder(pkg.data.title)}
                                >
                                    Order Now (ETB {pkg.data.price})
                                </Button>
                            </div>
                        </Tabs.TabPane>
                    ))}
                </Tabs>
            </Card>
            <GigDetailModal
                visible={modalVisible}
                onCancel={() => setModalVisible(false)}
                onConfirm={onCreateOrder}
                gig={gig}
                selectedPackage={selectedPackage}
                freelancerName={freelancerName}
            />
        </div>
    );
};

const FreelancerSidebar = ({ freelancerId }) => {
    const [freelancer, setFreelancer] = useState(null);
    const [loading, setLoading] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const normalizeLocation = (location) => {
        if (!location) return null;
        if (typeof location === 'object' && (location.address || location.city || location.state || location.country)) {
            return {
                address: location.address || '',
                city: location.city || '',
                state: location.state || '',
                country: location.country || ''
            };
        }
        if (typeof location === 'string') {
            try {
                const parsed = JSON.parse(location);
                if (parsed && typeof parsed === 'object') {
                    return {
                        address: parsed.address || '',
                        city: parsed.city || '',
                        state: parsed.state || '',
                        country: parsed.country || ''
                    };
                }
            } catch {
                const parts = location.split(',').map(part => part.trim());
                return {
                    address: '',
                    city: parts[0] || '',
                    state: parts[1] || '',
                    country: parts[2] || ''
                };
            }
        }
        return null;
    };

    const formatLocation = (location) => {
        const normalized = normalizeLocation(location);
        if (!normalized) return 'Location not specified';
        const parts = [
            normalized.address,
            normalized.city,
            normalized.state,
            normalized.country
        ].filter(Boolean);
        return parts.length > 0 ? parts.join(', ') : 'Location not specified';
    };

    useEffect(() => {
        if (!freelancerId) {
            setLoading(false);
            setFreelancer(null);
            return;
        }

        const fetchFreelancerData = async () => {
            setLoading(true);
            try {
                const { data } = await axios.get('/public-freelancer-information', {
                    params: { ids: freelancerId }
                });
                if (data?.data?.[0]) {
                    const freelancerData = data.data[0];
                    setFreelancer({
                        ...freelancerData,
                        location: normalizeLocation(freelancerData.location),
                        verifications: {
                            identity: freelancerData.verifications?.identity || false,
                            payment: freelancerData.verifications?.payment || false,
                            nda: freelancerData.verifications?.nda || false,
                        },
                        avatar_url: freelancerData.avatarUrl || freelancerData.avatar_url,
                        hourly_rate: freelancerData.hourlyRate || freelancerData.hourly_rate,
                    });
                } else {
                    setFreelancer(null);
                    messageApi.warning('Freelancer data not available.');
                }
            } catch (error) {
                console.error('Error fetching freelancer data:', error);
                messageApi.error('Could not load freelancer details.');
                setFreelancer(null);
            } finally {
                setLoading(false);
            }
        };

        fetchFreelancerData();
    }, [freelancerId, messageApi]);

    const VerificationItem = ({ isVerified, text }) => (
        <Tag
            color={isVerified ? 'green' : 'default'}
            style={styles.verificationTag}
        >
            {isVerified ? <CheckCircleOutlined style={styles.verifiedGreen} /> : <CloseCircleOutlined style={styles.unverifiedGrey} />}
            <span style={{ marginLeft: '4px' }}>{text}</span>
        </Tag>
    );

    if (loading) return <Card style={styles.sidebarCard}><Skeleton active avatar paragraph={{ rows: 5 }} /></Card>;
    if (!freelancer) return <Card style={styles.sidebarCard}><Empty description="Freelancer info is unavailable." /></Card>;

    return (
        <>
            {contextHolder}
            <Card title="About The Freelancer" style={styles.sidebarCard}>
                <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <div style={styles.freelancerHeader}>
                        <div style={styles.avatarWrapper}>
                            <Avatar
                                size={48}
                                src={freelancer.avatar_url ? getImageUrl(freelancer.avatar_url, { userId: freelancer.id, type: 'avatar' }) : undefined}
                                icon={<UserOutlined />}
                                onError={() => true}
                            />
                            {freelancer.is_founder && (
                                <Tooltip title="Founder Member">
                                    <div style={styles.founderBadge}>
                                        <StarFilled style={{ ...styles.founderStar, fontSize: '18px' }} />
                                    </div>
                                </Tooltip>
                            )}
                        </div>
                        <div>
                            <Title level={5} style={{ margin: 0, color: '#1a1a1a', fontSize: '16px' }}>
                                {freelancer.name || 'Freelancer'}
                                {freelancer.is_founder && (
                                    <Tag color="gold" style={{ marginLeft: '8px', fontSize: '12px' }}>Founder</Tag>
                                )}
                            </Title>
                            <Text type="secondary" style={{ fontSize: '12px' }}>{freelancer.title || 'No title'}</Text>
                        </div>
                    </div>
                    <Divider style={{ margin: '8px 0' }} />
                    <Descriptions column={1} size="small" labelStyle={{ width: '40%' }}>
                        <Descriptions.Item label={<Space><EnvironmentOutlined style={{ color: '#1677ff' }} /> Location</Space>}>
                            <Text strong style={{ fontSize: '14px' }}>{formatLocation(freelancer.location)}</Text>
                        </Descriptions.Item>
                        <Descriptions.Item label={<Space><DollarCircleOutlined style={{ color: '#1677ff' }} /> Hourly Rate</Space>}>
                            <Text strong style={{ fontSize: '14px' }}>
                                {freelancer.hourly_rate > 0 ? `$${freelancer.hourly_rate}/hr` : 'Rate not specified'}
                            </Text>
                        </Descriptions.Item>
                    </Descriptions>
                    <Divider style={{ margin: '8px 0' }} />
                    <div>
                        <Title level={5} style={{ ...styles.sectionTitle, fontSize: '14px' }}>Verification Status</Title>
                        <Space wrap size={[6, 6]}>
                            <VerificationItem isVerified={freelancer.verifications?.identity} text="Identity" />
                            <VerificationItem isVerified={freelancer.verifications?.payment} text="Payment" />
                            <VerificationItem isVerified={freelancer.verifications?.nda} text="NDA" />
                        </Space>
                    </div>
                    {freelancer.about && (
                        <>
                            <Divider style={{ margin: '8px 0' }} />
                            <div>
                                <Title level={5} style={{ ...styles.sectionTitle, fontSize: '14px' }}>About</Title>
                                <Text type="secondary" style={{ fontSize: '12px', lineHeight: '1.5' }}>
                                    {freelancer.about}
                                </Text>
                            </div>
                        </>
                    )}
                </Space>
            </Card>
        </>
    );
};

const GigDetail = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [gig, setGig] = useState(null);
    const [freelancer, setFreelancer] = useState(null);
    const [loading, setLoading] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const gigId = slug ? slug.split('-').pop() : null;

    const fetchGigDetails = useCallback(async () => {
        if (!gigId || isNaN(parseInt(gigId, 10))) {
            setLoading(false);
            messageApi.error('Invalid gig identifier in URL.');
            navigate('/gigs');
            return;
        }
        setLoading(true);
        try {
            const { data } = await axios.get(`/public/gigs/${gigId}`);
            // Handle different API response structures
            const gigData = data.data || data;
            if (gigData?.id) {
                setGig(gigData);
                if (gigData.user?.id) {
                    try {
                        const { data: freelancerResponse } = await axios.get('/public-freelancer-information', {
                            params: { ids: gigData.user.id }
                        });
                        const freelancerData = freelancerResponse.data?.[0] || null;
                        if (freelancerData) {
                            setFreelancer({
                                ...freelancerData,
                                avatar_url: freelancerData.avatarUrl || freelancerData.avatar_url,
                                hourly_rate: freelancerData.hourlyRate || freelancerData.hourly_rate,
                            });
                        } else {
                            setFreelancer(null);
                            messageApi.warning('Freelancer data not available.');
                        }
                    } catch (error) {
                        console.error('Error fetching freelancer data:', error);
                        messageApi.error('Could not load freelancer details.');
                        setFreelancer(null);
                    }
                } else {
                    setFreelancer(null);
                    messageApi.warning('No freelancer associated with this gig.');
                }
            } else {
                throw new Error('Gig data not found in response');
            }
        } catch (error) {
            console.error('Error fetching gig details:', error);
            messageApi.error('Failed to load this gig. It may not exist or is unavailable.');
            setGig(null);
            setFreelancer(null);
            navigate('/gigs');
        } finally {
            setLoading(false);
        }
    }, [gigId, navigate, messageApi]);

    const handleCreateOrder = async (orderData) => {
        try {
            const response = await axios.post('/gigs/purchase', orderData);
            messageApi.success('Order created successfully!');
            return response.data;
        } catch (error) {
            console.error('Failed to create order:', error.response?.data || error);
            messageApi.error('Failed to create order.');
            throw error;
        }
    };

    useEffect(() => {
        fetchGigDetails();
    }, [fetchGigDetails]);

    if (loading) {
        return <GigDetailSkeleton />;
    }

    if (!gig) {
        return (
            <div style={{ ...styles.pageContainer, textAlign: 'center', paddingTop: '2rem' }}>
                <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={<Title level={4} type="secondary">Sorry, this gig could not be found or is unavailable.</Title>}
                >
                    <Button type="primary" size="large" onClick={() => navigate('/gigs')}>Browse Other Gigs</Button>
                </Empty>
            </div>
        );
    }

    const freelancerId = gig.user?.id;
    const freelancerName = freelancer?.name || 'Freelancer';

    return (
        <>
            {contextHolder}
            <div style={styles.pageContainer}>
                <div style={styles.pageHeader}>
                    <Breadcrumb>
                        <Breadcrumb.Item href="/"><HomeOutlined /></Breadcrumb.Item>
                        <Breadcrumb.Item href="/gigs">Gigs</Breadcrumb.Item>
                        {gig.category && <Breadcrumb.Item>{gig.category.name}</Breadcrumb.Item>}
                        {gig.subcategory && <Breadcrumb.Item>{gig.subcategory.name}</Breadcrumb.Item>}
                    </Breadcrumb>
                </div>
                <Row gutter={[12, 12]}>
                    <Col xs={24} lg={16}>
                        <GigMainContent gig={gig} />
                    </Col>
                    <Col xs={24} lg={8}>
                        <div style={styles.stickySidebar}>
                            <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                <PackagesSidebar
                                    gig={gig}
                                    freelancerName={freelancerName}
                                    onCreateOrder={handleCreateOrder}
                                />
                                <FreelancerSidebar freelancerId={freelancerId} />
                            </Space>
                        </div>
                    </Col>
                </Row>
            </div>
        </>
    );
};

export default GigDetail;