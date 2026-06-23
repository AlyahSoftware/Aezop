import React, { useState, useEffect } from 'react';
import {
  Button,
  Space,
  Typography,
  Avatar,
  Tooltip,
  Skeleton,
  Tag,
  Badge,
  Card
} from 'antd';
import {
  HeartOutlined,
  HeartFilled,
  UserOutlined,
  StarFilled,
  RocketOutlined,
  CrownOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';

const { Text, Title } = Typography;

// Enhanced getImageUrl function with better debugging
const getImageUrl = (path, context = {}) => {
  console.log('getImageUrl called with:', { path, context });

  if (!path || typeof path !== 'string') {
    console.warn('Invalid image path:', path, 'Context:', context);
    return 'https://aezope.com/images/aezop-gig.png';
  }

  // If it's already a full URL, return as is
  if (path.startsWith('http')) {
    console.log('Returning full URL:', path);
    return path;
  }

  // Handle different path formats
  let finalUrl = path;

  // If path starts with /storage/, prepend domain
  if (path.startsWith('/storage/')) {
    finalUrl = `https://aezope.com${path}`;
  }
  // If path starts with storage/, prepend domain with slash
  else if (path.startsWith('storage/')) {
    finalUrl = `https://aezope.com/${path}`;
  }
  // If it's a relative path without storage, assume it's in storage
  else if (!path.includes('://') && path.includes('/')) {
    finalUrl = `https://aezope.com/storage/${path.startsWith('/') ? path.substring(1) : path}`;
  }
  // If it's just a filename, assume it's in gigs/featured
  else if (!path.includes('/') && !path.includes('://')) {
    finalUrl = `https://aezope.com/storage/gigs/featured/${path}`;
  }

  console.log('Final image URL:', finalUrl);
  return finalUrl;
};

const GigCard = ({ gig, freelancer, isLoading, isLiked, onLikeToggle, onGigClick, spacing = '0' }) => {
  const [imageError, setImageError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [currentImageUrl, setCurrentImageUrl] = useState('');

  // Set image URL when gig loads or changes
  useEffect(() => {
    if (gig && gig.featured_image) {
      const url = getImageUrl(gig.featured_image, { type: 'gig_featured', gigId: gig.id });
      setCurrentImageUrl(url);
      setImageError(false);
      setImageLoaded(false);

      // Preload image to check if it exists
      const img = new Image();
      img.onload = () => {
        console.log('Image loaded successfully:', url);
        setImageLoaded(true);
      };
      img.onerror = () => {
        console.error('Image failed to load:', url);
        setImageError(true);
        setImageLoaded(true);
      };
      img.src = url;
    }
  }, [gig]);

  // Show skeleton if loading or no gig
  if (isLoading || !gig) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        padding: spacing,
        boxSizing: 'border-box'
      }}>
        <Card
          className="gig-card-skeleton"
          style={{
            borderRadius: '12px',
            overflow: 'hidden',
            border: 'none',
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            height: '360px',
            width: '100%',
            transition: 'all 0.3s ease',
            margin: '0'
          }}
          bodyStyle={{
            padding: '12px',
            height: '100%',
            margin: '0'
          }}
        >
          <Skeleton
            active
            avatar
            paragraph={{ rows: 2 }}
            style={{
              height: '100%',
              margin: '0'
            }}
          />
        </Card>
      </div>
    );
  }

  // Enhanced safe destructuring with professional defaults
  const {
    title = 'Professional Service',
    featured_image,
    average_rating = 0,
    reviews_count = 0,
    basic_delivery_time = 0,
    basic_price = 0,
    id: gigId,
    is_featured = false,
    orders_completed = 0
  } = gig;

  const userData = freelancer || gig.user || {};
  const {
    name: freelancerName = 'Professional Freelancer',
    avatarUrl, // Changed from avatar_url to match GigsPages prop
    verifications = {},
    is_founder = false,
    is_pro = false
  } = userData;

  // Fallback for snake_case in case API uses avatar_url
  const avatar = avatarUrl || userData.avatar_url || null;

  // Professional calculations
  const hasRating = average_rating > 0;
  const isFastDelivery = basic_delivery_time <= 3;

  const identityVerified = verifications?.identity || false;

  // Handle image loading states
  const handleImageError = (e) => {
    console.error('Image error event:', e);
    console.error('Failed to load gig image. Featured_image:', featured_image, 'Current URL:', currentImageUrl);
    setImageError(true);
    setImageLoaded(true);
  };

  const handleImageLoad = () => {
    console.log('Image loaded successfully in component');
    setImageLoaded(true);
  };

  const handleAvatarError = () => {
    console.error('Failed to load avatar:', avatar);
    setAvatarError(true);
  };

  // Get avatar URL
  const getAvatarUrl = () => {
    if (avatarError || !avatar) {
      return null;
    }

    const url = getImageUrl(avatar, { type: 'avatar', userId: userData.id });
    console.log('Avatar URL:', url);
    return url;
  };

  // Enhanced event handlers
  const handleCardClick = () => {
    if (onGigClick) {
      onGigClick(gig);
    }
  };

  const handleLikeClick = (e) => {
    e.stopPropagation();
    if (onLikeToggle && gigId) {
      onLikeToggle(e, gigId);
    }
  };

  const handleButtonClick = (e) => {
    e.stopPropagation();
    if (onGigClick) {
      onGigClick(gig);
    }
  };

  // Truncate title to show only part of it
  const truncateTitle = (text, maxLength = 45) => {
    if (!text) return 'Professional Service';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Determine which image to display
  const displayImageUrl = imageError
    ? 'https://aezope.com/images/aezop-gig.png'
    : currentImageUrl;

  console.log('Rendering GigCard:', {
    gigId,
    featured_image,
    currentImageUrl,
    displayImageUrl,
    imageError,
    imageLoaded
  });

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: spacing,
      boxSizing: 'border-box'
    }}>
      <Card
        className="professional-gig-card"
        style={{
          borderRadius: '12px',
          overflow: 'hidden',
          border: 'none',
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
          cursor: 'pointer',
          height: '360px',
          width: '100%',
          maxWidth: '280px',
          margin: '0',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          background: '#ffffff',
          position: 'relative'
        }}
        bodyStyle={{
          padding: '0',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          margin: '0'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
          e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0) scale(1)';
          e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.08)';
        }}
        onClick={handleCardClick}
      >
        {/* Premium Badge */}
        {is_featured && (
          <div style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            zIndex: 3
          }}>
            <Tag
              color="gold"
              style={{
                margin: 0,
                border: 'none',
                background: 'linear-gradient(135deg, #ffd666 0%, #faad14 100%)',
                color: '#000',
                fontWeight: 600,
                fontSize: '9px',
                padding: '3px 6px',
                borderRadius: '8px',
                height: '18px',
                lineHeight: '12px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              <RocketOutlined style={{ marginRight: '2px', fontSize: '8px' }} />
              FEATURED
            </Tag>
          </div>
        )}

        {/* Image Section */}
        <div style={{
          position: 'relative',
          height: '160px',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}>
          {/* Loading State */}
          {!imageLoaded && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
              backgroundSize: '200% 100%',
              animation: 'loading 1.5s infinite',
              zIndex: 1
            }} />
          )}

          <img
            alt={title}
            src={displayImageUrl}
            onError={handleImageError}
            onLoad={handleImageLoad}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.4s ease',
              opacity: imageLoaded ? 1 : 0,
              position: 'relative',
              zIndex: 2
            }}
          />

          {/* Gradient Overlay */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.3) 100%)',
            zIndex: 3
          }} />

          {/* Top Right Badges */}
          <div style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            zIndex: 4,
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}>
            {/* Favorite Button */}
            <Tooltip title={isLiked ? 'Remove from favorites' : 'Add to favorites'}>
              <Button
                shape="circle"
                size="small"
                icon={isLiked ?
                  <HeartFilled style={{ color: '#ff4d4f', fontSize: '12px' }} /> :
                  <HeartOutlined style={{ color: 'rgba(255,255,255,0.9)', fontSize: '12px' }} />
                }
                onClick={handleLikeClick}
                style={{
                  background: isLiked ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.3)',
                  border: 'none',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                  width: '28px',
                  height: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              />
            </Tooltip>

            {/* Quick Badges */}
            {isFastDelivery && (
              <Tooltip title="Fast Delivery">
                <Tag
                  style={{
                    margin: 0,
                    background: 'rgba(255,255,255,0.9)',
                    border: 'none',
                    color: '#1890ff',
                    fontWeight: 600,
                    fontSize: '8px',
                    padding: '1px 4px',
                    borderRadius: '6px',
                    height: '16px',
                    lineHeight: '14px'
                  }}
                >
                  <ThunderboltOutlined style={{ marginRight: '2px', fontSize: '8px' }} />
                  FAST
                </Tag>
              </Tooltip>
            )}
          </div>

          {/* Bottom Gradient Info Bar */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
            padding: '8px',
            color: 'white',
            zIndex: 4
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Space size={4}>
                <StarFilled style={{ color: '#ffd666', fontSize: '10px' }} />
                <Text style={{ color: 'white', fontSize: '10px', fontWeight: 600 }}>
                  {average_rating.toFixed(1)} ({reviews_count})
                </Text>
              </Space>
              {orders_completed > 0 && (
                <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '9px', fontWeight: 500 }}>
                  {orders_completed} orders
                </Text>
              )}
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div style={{
          padding: '12px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          {/* Freelancer Info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge
              dot={identityVerified}
              color="#52c41a"
              offset={[-1, 1]}
              size="small"
            >
              <Avatar
                size={32}
                src={getAvatarUrl()}
                icon={!getAvatarUrl() && <UserOutlined />}
                onError={handleAvatarError}
                style={{
                  border: '2px solid #fff',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                }}
              />
            </Badge>

            <div style={{ flex: 1, minWidth: 0 }}>
              <Text
                strong
                style={{
                  fontSize: '12px',
                  color: '#262626',
                  display: 'block',
                  lineHeight: 1.2,
                  fontWeight: 600
                }}
                ellipsis={{ tooltip: freelancerName }}
              >
                {freelancerName}
              </Text>
              <div style={{ marginTop: '2px' }}>
                <Space size={4} wrap>
                  {is_pro && (
                    <Tag
                      color="purple"
                      style={{
                        fontSize: '8px',
                        padding: '1px 4px',
                        margin: 0,
                        border: 'none',
                        background: 'linear-gradient(135deg, #722ed1 0%, #1677ff 100%)',
                        color: 'white',
                        fontWeight: 600,
                        height: '14px',
                        lineHeight: '12px',
                        borderRadius: '4px'
                      }}
                    >
                      <CrownOutlined style={{ marginRight: '1px', fontSize: '7px' }} />
                      PRO
                    </Tag>
                  )}
                  {is_founder && (
                    <Tag
                      color="gold"
                      style={{
                        fontSize: '8px',
                        padding: '1px 4px',
                        margin: 0,
                        border: 'none',
                        background: 'linear-gradient(135deg, #faad14 0%, #ffec3d 100%)',
                        color: '#000',
                        fontWeight: 600,
                        height: '14px',
                        lineHeight: '12px',
                        borderRadius: '4px'
                      }}
                    >
                      FOUNDER
                    </Tag>
                  )}
                  {identityVerified && (
                    <Tag
                      color="green"
                      style={{
                        fontSize: '8px',
                        padding: '1px 4px',
                        margin: 0,
                        border: 'none',
                        background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                        color: 'white',
                        fontWeight: 600,
                        height: '14px',
                        lineHeight: '12px',
                        borderRadius: '4px'
                      }}
                    >
                      <CheckCircleOutlined style={{ marginRight: '1px', fontSize: '7px' }} />
                      VERIFIED
                    </Tag>
                  )}
                </Space>
              </div>
            </div>
          </div>

          {/* Gig Title */}
          <Tooltip title={title}>
            <Title
              level={5}
              style={{
                margin: 0,
                fontSize: '13px',
                fontWeight: 600,
                lineHeight: 1.3,
                color: '#1a1a1a',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                minHeight: '32px',
                marginBottom: '2px'
              }}
            >
              {truncateTitle(title, 45)}
            </Title>
          </Tooltip>

          {/* Stats and CTA */}
          <div style={{
            marginTop: 'auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '8px'
          }}>
            <div style={{ flex: 1 }}>
              <Text strong style={{
                fontSize: '16px',
                color: '#389e0d',
                background: 'linear-gradient(135deg, #389e0d, #52c41a)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: 700,
                display: 'block',
                lineHeight: 1.2
              }}>
                ETB {parseFloat(basic_price).toFixed(2)}
              </Text>
              {basic_delivery_time > 0 && (
                <Text style={{
                  display: 'block',
                  fontSize: '10px',
                  color: '#666',
                  marginTop: '2px',
                  fontWeight: 500
                }}>
                  ⏱️ {basic_delivery_time} day{basic_delivery_time !== 1 ? 's' : ''}
                </Text>
              )}
            </div>

            <Button
              type="primary"
              size="small"
              onClick={handleButtonClick}
              style={{
                background: 'linear-gradient(135deg, #fa8c16 0%, #faad14 100%)',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                padding: '6px 12px',
                height: '28px',
                minWidth: '80px',
                boxShadow: '0 2px 6px rgba(250, 140, 22, 0.3)',
                transition: 'all 0.2s ease',
                fontSize: '11px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(250, 140, 22, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 6px rgba(250, 140, 22, 0.3)';
              }}
            >
              Details
            </Button>
          </div>
        </div>

        {/* Custom CSS for animations */}
        <style>{`
          @keyframes loading {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }

          .professional-gig-card:hover img {
            transform: scale(1.08);
          }
        `}</style>
      </Card>
    </div>
  );
};

export default GigCard;