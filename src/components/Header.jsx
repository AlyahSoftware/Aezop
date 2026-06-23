import { useEffect, useState, useCallback } from 'react';
import { Layout, Typography, Dropdown, Menu, Avatar, Spin, message, Grid, Badge, Button, Drawer } from 'antd';
import {
  UserOutlined,
  MessageOutlined,
  LogoutOutlined,
  ProfileOutlined,
  SettingOutlined,
  BulbOutlined,
  HomeOutlined,
  ToolOutlined,
  MenuOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { fetchUser, logoutUser, fetchFreelancerProfile, fetchClientProfile } from '../services/api';
import TransactionNotification from '../components/Dashboards/Client/jobs/TransactionNotification';
import AdminNotification from '../components/Dashboards/Admin/AdminNotification';
import FreelancerNotification from '../components/Dashboards/Freelancer/FreelancerNotification';

const { Header } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

// --- Avatar Utility Functions ---
const normalizeAvatar = (profileData, userData) => {
  const avatarFromProfile = profileData?.avatarUrl || 
                          profileData?.avatar || 
                          profileData?.profile_image || 
                          profileData?.profile?.avatarUrl || 
                          profileData?.profile?.avatar ||
                          profileData?.image_url;
  
  return avatarFromProfile || userData?.avatar || null;
};

const getAvatarUrl = (avatarPath) => {
  if (!avatarPath) return null;
  
  if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
    return avatarPath;
  }
  
  return `https://aezope.com/storage/${avatarPath.replace(/^\/+/, '')}`;
};

// --- Route Utility Functions ---
const getProfileRoute = (user) => {
  if (!user?.role?.name) return '/';
  switch (user.role.name) {
    case 'aezop-admin': return '/aezop-admin/profile';
    case 'aezop-freelance': return '/aezop-freelancer/profile';
    case 'aezop-client': return '/aezop-client/profile';
    default: return '/';
  }
};

const getSettingsRoute = (user) => {
  if (!user?.role?.name) return '/';
  switch (user.role.name) {
    case 'aezop-admin': return '/aezop-admin/settings';
    case 'aezop-freelance': return '/aezop-freelancer/settings';
    case 'aezop-client': return '/aezop-client/settings';
    default: return '/';
  }
};

const getMessagesRoute = (user) => {
  if (!user?.role?.name) return '/';
  switch (user.role.name) {
    case 'aezop-admin': return '/aezop-admin/messages';
    case 'aezop-freelance': return '/aezop-freelancer/messages';
    case 'aezop-client': return '/aezop-client/messages';
    default: return '/';
  }
};

function HeaderComponent({ mobileMenuItems, onMobileMenuItemClick }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [messageApi, contextHolder] = message.useMessage();
  const [unreadCount, setUnreadCount] = useState(0);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  // Fixed getAvatarSrc function
  const getAvatarSrc = useCallback(() => {
    let avatarPath = user?.avatar;
    
    if (!avatarPath && user?.profileData) {
      avatarPath = normalizeAvatar(user.profileData, user);
    }
    
    if (!avatarPath) {
      avatarPath = user?.avatarUrl || user?.profile_image;
    }
    
    if (!avatarPath) return null;
    
    return getAvatarUrl(avatarPath);
  }, [user]);

  // Unified icon container style to match avatar size
  const iconContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: isMobile ? 32 : 38,
    height: isMobile ? 32 : 38,
    cursor: 'pointer',
    background: 'transparent',
    border: 'none',
    borderRadius: '50%',
    transition: 'all 0.2s ease',
    position: 'relative',
  };

  // Unified notification icon style
  const notificationIconStyle = { 
    color: '#ffffff', 
    fontSize: isMobile ? 16 : 20,
    background: 'transparent',
  };

  // Hover effects for desktop
  const handleIconHover = (e) => {
    if (!isMobile) {
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
      e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
    }
  };

  const handleIconLeave = (e) => {
    if (!isMobile) {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = 'none';
      e.currentTarget.style.backgroundColor = 'transparent';
    }
  };

  useEffect(() => {
    const fetchUserData = async (retry = false) => {
      setLoading(true);
      try {
        const data = await fetchUser();
        const userData = data && data.user ? data.user : data;
        
        console.log('Auth user data:', userData);
        
        if (userData && userData.name && userData.email) {
          let enhancedUserData = { ...userData };
          
          if (userData.role?.name === 'aezop-freelance') {
            try {
              const profileData = await fetchFreelancerProfile(userData.id);
              console.log('Freelancer profile data:', profileData);
              
              const avatarPath = normalizeAvatar(profileData, userData);
              console.log('Extracted freelancer avatar path:', avatarPath);
              
              enhancedUserData = {
                ...enhancedUserData,
                avatar: avatarPath,
                profileData: profileData
              };
            } catch (profileError) {
              console.warn('Failed to fetch freelancer profile:', profileError);
              enhancedUserData.avatar = userData.avatar || userData.avatarUrl;
            }
          } else if (userData.role?.name === 'aezop-client') {
            try {
              const profileData = await fetchClientProfile(userData.id);
              console.log('Client profile data:', profileData);
              
              const avatarPath = normalizeAvatar(profileData, userData);
              console.log('Extracted client avatar path:', avatarPath);
              
              enhancedUserData = {
                ...enhancedUserData,
                avatar: avatarPath,
                profileData: profileData
              };
            } catch (profileError) {
              console.warn('Failed to fetch client profile:', profileError);
              enhancedUserData.avatar = userData.avatar || userData.avatarUrl;
            }
          } else {
            enhancedUserData.avatar = userData.avatar || userData.avatarUrl;
          }
          
          console.log('Final enhanced user data:', enhancedUserData);
          
          setUser(enhancedUserData);
          setUnreadCount(0);
        } else {
          setUser(null);
          navigate('/');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setUser(null);
        if (error.response?.status === 401) {
          if (!retry && location.pathname.includes('/email/verify')) {
            setTimeout(() => fetchUserData(true), 1000);
          } else {
            navigate('/');
          }
        } else {
          navigate('/');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate, location.pathname]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      setUser(null);
      navigate('/');
    } catch (error) {
      // API handles error
    }
  };

  const showDrawer = () => setDrawerVisible(true);
  const closeDrawer = () => setDrawerVisible(false);

  const handleMobileMenuClick = (info) => {
    if (onMobileMenuItemClick) {
      onMobileMenuItemClick(info);
    }
    closeDrawer();
  };

  const formatRoleName = (role) => {
    if (!role || !role.name) return 'Member';
    const roleParts = role.name.split('-');
    const formattedRole = roleParts[roleParts.length - 1];
    return formattedRole.charAt(0).toUpperCase() + formattedRole.slice(1);
  };

  const userMenu = (
    <Menu
      style={{
        minWidth: 200,
        borderRadius: 8,
        boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
        padding: '8px 0'
      }}
    >
      <Menu.Item key="user-info" disabled style={{ cursor: 'default', opacity: 1 }}>
        <div style={{ padding: '8px 12px' }}>
          <Text strong style={{ display: 'block', fontSize: '14px' }}>
            {user?.name || 'User'}
          </Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {user?.email || 'Loading...'}
          </Text>
          {user?.role?.name && (
            <Text type="secondary" style={{ fontSize: '11px', display: 'block', marginTop: '4px' }}>
              {user.role.name.replace('aezop-', '').toUpperCase()}
            </Text>
          )}
        </div>
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="profile" icon={<ProfileOutlined style={{ color: '#1890ff' }} />}>
        <Link to={getProfileRoute(user)} style={{ color: '#262626' }}>
          Profile
        </Link>
      </Menu.Item>
      <Menu.Item key="settings" icon={<SettingOutlined style={{ color: '#722ed1' }} />}>
        <Link to={getSettingsRoute(user)} style={{ color: '#262626' }}>
          Settings
        </Link>
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item
        key="logout"
        icon={<LogoutOutlined style={{ color: '#ff4d4f' }} />}
        onClick={handleLogout}
        style={{ color: '#ff4d4f' }}
      >
        Logout
      </Menu.Item>
    </Menu>
  );

  const headerStyle = {
    background: 'linear-gradient(135deg, #67b5f0ff 0%, #82abd1ff 100%)',
    padding: isMobile ? '0 16px' : '0 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: isMobile ? 64 : 72,
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
  };

  const userSectionStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: isMobile ? 8 : 16,
    position: 'relative',
    zIndex: 10,
  };

  const getButtonStyles = (path, baseColor) => {
    const isActive = location.pathname === path;
    return {
      color: baseColor,
      borderBottom: isActive ? `2px solid ${baseColor}` : 'none',
    };
  };

  const avatarFallback = (
    <UserOutlined 
      style={{ 
        color: '#417bfaff',
        fontSize: isMobile ? 16 : 20 
      }} 
    />
  );

  const avatarSrc = getAvatarSrc();
  console.log('Avatar source for header rendering:', avatarSrc);

  const avatarStyle = {
    backgroundColor: avatarSrc ? 'transparent' : '#fff', 
    border: avatarSrc ? '1px solid rgba(255,255,255,0.3)' : 'none',
    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
    cursor: 'pointer',
    ...iconContainerStyle
  };

  // Mobile drawer title with centered avatar
  const mobileDrawerTitle = user && (
    <div style={{ 
      padding: '24px 16px 16px', 
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{ marginBottom: '12px' }}>
        <Avatar 
          src={avatarSrc}
          icon={avatarFallback}
          size={64} 
          style={{ 
            backgroundColor: avatarSrc ? 'transparent' : '#e6f7ff', 
            border: avatarSrc ? '2px solid #1890ff' : 'none',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}
          onError={(e) => {
            const img = e.target;
            img.style.display = 'none';
          }}
        />
      </div>
      <Text style={{ 
        display: 'block', 
        fontWeight: '600', 
        fontSize: '18px', 
        color: '#333',
        marginBottom: '4px'
      }}>
        {user.name}
      </Text>
      <Text type="secondary" style={{ 
        display: 'block', 
        fontSize: '14px',
        margin: 0
      }}>
        {formatRoleName(user.role)}
      </Text>
    </div>
  );

  return (
    <div>
      <style>
        {`
          .nav-container {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 16px;
            padding: ${isMobile ? '8px' : '12px'};
            max-width: 1200px;
            margin: 0 auto;
          }
          .nav-container .nav-button.ant-btn {
            font-size: ${isMobile ? '1rem' : '1.25rem'};
            font-weight: 600;
            padding: ${isMobile ? '8px 12px' : '12px 20px'};
            display: flex;
            align-items: center;
            gap: 8px;
            background: transparent !important;
            border-radius: 0;
            transition: color 0.3s, border-bottom 0.3s, background-color 0.3s;
            height: auto;
            line-height: normal;
            border: none !important;
            box-shadow: none !important;
          }
          .nav-container .nav-button.ant-btn:hover,
          .nav-container .nav-button.ant-btn:focus,
          .nav-container .nav-button.ant-btn:active {
            background-color: rgba(0, 0, 0, 0.05) !important;
            outline: none;
          }

          .notification-wrapper {
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            z-index: 10;
            margin-right: ${isMobile ? '4px' : '8px'};
          }
          
          .notification-wrapper .ant-btn {
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            width: ${isMobile ? '32px' : '38px'} !important;
            height: ${isMobile ? '32px' : '38px'} !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            border-radius: 50% !important;
            transition: all 0.2s ease !important;
          }
          
          .notification-wrapper .ant-btn:hover,
          .notification-wrapper .ant-btn:focus,
          .notification-wrapper .ant-btn:active {
            background: rgba(255,255,255,0.1) !important;
            transform: translateY(-2px) !important;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2) !important;
          }
          
          .notification-wrapper .anticon {
            color: #ffffff !important;
            font-size: ${isMobile ? '16px' : '20px'} !important;
            background: transparent !important;
          }
          
          .notification-wrapper .ant-badge {
            background: transparent !important;
          }
          
          .notification-wrapper .ant-badge-count {
            background-color: #ff4d4f !important;
            color: #fff !important;
            box-shadow: 0 0 0 1px rgba(255,255,255,0.8) !important;
            z-index: 11 !important;
            font-size: 10px !important;
            min-width: 16px !important;
            height: 16px !important;
            line-height: 16px !important;
            border-radius: 8px !important;
          }

          .ant-avatar {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
          }
          .ant-avatar img {
            object-fit: cover;
          }
          .ant-avatar .ant-avatar-icon {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
          }

          /* Mobile Drawer - Hide X/Close Icon & Centered Profile */
          .mobile-nav-drawer .ant-drawer-header {
            border-bottom: none !important;
            padding: 0 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
          }
          .mobile-nav-drawer .ant-drawer-header-title {
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            order: 2 !important; /* Ensure title comes after close button but we hide close */
          }
          /* HIDE THE X/CLOSE ICON */
          .mobile-nav-drawer .ant-drawer-close {
            display: none !important;
          }
          .mobile-nav-drawer .ant-drawer-header .ant-drawer-close-x {
            display: none !important;
          }
          .mobile-nav-drawer .ant-drawer-close-x svg {
            display: none !important;
          }
          .mobile-nav-drawer .ant-drawer-header {
            position: relative !important;
          }
          .mobile-nav-drawer .ant-drawer-header::before {
            content: '' !important;
            display: block !important;
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            z-index: 1 !important;
          }
          .mobile-nav-drawer .ant-drawer-body {
            padding: 0 16px !important;
          }
          .mobile-nav-drawer .ant-menu {
            border-inline-end: none !important;
          }
          .mobile-nav-drawer .ant-menu-item,
          .mobile-nav-drawer .ant-menu-submenu-title {
            font-size: 1rem;
            font-weight: 500;
            color: #404145;
            padding: 16px 8px !important;
            margin: 4px 0 !important;
            width: 100% !important;
            border-radius: 8px !important;
          }
          .mobile-nav-drawer .ant-menu-item-selected {
            background-color: #e6f7ff !important;
            color: #1890ff !important;
          }
          .mobile-nav-drawer .ant-menu-sub .ant-menu-item {
            font-weight: 400;
            color: #62646a;
            padding-left: 24px !important;
            background-color: #fafafa;
          }

          .notification-component .ant-btn {
            width: ${isMobile ? '32px' : '38px'} !important;
            height: ${isMobile ? '32px' : '38px'} !important;
            border-radius: 50% !important;
            background: transparent !important;
            border: none !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
          }
          .notification-component .anticon {
            font-size: ${isMobile ? '16px' : '20px'} !important;
            color: #ffffff !important;
          }
        `}
      </style>
      
      <Header style={headerStyle}>
        {contextHolder}
        
        <div>
          {isMobile && mobileMenuItems && (
            <MenuOutlined 
              style={{ 
                color: '#fff', 
                fontSize: 18,
                cursor: 'pointer'
              }} 
              onClick={showDrawer}
            />
          )}
        </div>
        
        <div style={userSectionStyle}>
          {user && (
            <div className="notification-wrapper">
              <Badge count={unreadCount} size="small" offset={[-5, 5]}>
                <div 
                  style={iconContainerStyle}
                  onMouseEnter={handleIconHover}
                  onMouseLeave={handleIconLeave}
                  onClick={() => navigate(getMessagesRoute(user))}
                >
                  <MessageOutlined style={notificationIconStyle} />
                </div>
              </Badge>
              
              {user.role?.name === 'aezop-admin' && (
                <AdminNotification 
                  messageApi={messageApi}
                  isMobile={isMobile}
                  iconContainerStyle={iconContainerStyle}
                  iconStyle={notificationIconStyle}
                  handleIconHover={handleIconHover}
                  handleIconLeave={handleIconLeave}
                  onClick={() => navigate('/aezop-admin/notifications')}
                  className="notification-component"
                />
              )}
              {user.role?.name === 'aezop-client' && (
                <TransactionNotification 
                  messageApi={messageApi}
                  isMobile={isMobile}
                  iconContainerStyle={iconContainerStyle}
                  iconStyle={notificationIconStyle}
                  handleIconHover={handleIconHover}
                  handleIconLeave={handleIconLeave}
                  onClick={() => navigate('/aezop-client/transactions')}
                  className="notification-component"
                />
              )}
              {user.role?.name === 'aezop-freelance' && (
                <FreelancerNotification 
                  messageApi={messageApi}
                  isMobile={isMobile}
                  iconContainerStyle={iconContainerStyle}
                  iconStyle={notificationIconStyle}
                  handleIconHover={handleIconHover}
                  handleIconLeave={handleIconLeave}
                  onClick={() => navigate('/aezop-freelancer/notifications')}
                  className="notification-component"
                />
              )}
            </div>
          )}
          
          {loading ? (
            <Spin size="small" />
          ) : user ? (
            <Dropdown 
              overlay={userMenu} 
              trigger={['click']} 
              placement="bottomRight" 
              overlayStyle={{ zIndex: 1050 }}
            >
              <div 
                style={iconContainerStyle}
                onMouseEnter={handleIconHover}
                onMouseLeave={handleIconLeave}
              >
                <Avatar
                  src={avatarSrc}
                  icon={avatarFallback}
                  style={avatarStyle}
                  size={isMobile ? 32 : 38}
                  alt={`${user?.name || 'User'} avatar`}
                  onError={(e) => {
                    console.warn('Avatar image failed to load, showing fallback icon');
                    const img = e.target;
                    img.style.display = 'none';
                    const fallback = img.parentNode.querySelector('.ant-avatar-icon');
                    if (fallback) {
                      fallback.style.display = 'flex';
                    }
                  }}
                >
                  {avatarFallback}
                </Avatar>
              </div>
            </Dropdown>
          ) : null}
        </div>
      </Header>

      <div className="bg-white shadow-md">
        <div className="nav-container">
          <Button 
            type="text" 
            className="nav-button" 
            icon={<HomeOutlined style={{ color: '#1e70c1' }} />} 
            onClick={() => navigate('/')} 
            style={getButtonStyles('/', '#1e70c1')} 
          >
            <span style={{ color: '#1e70c1' }}>Home</span>
          </Button>
          <Button 
            type="text" 
            className="nav-button" 
            icon={<BulbOutlined style={{ color: '#10B981' }} />} 
            onClick={() => navigate('/gigs')} 
            style={getButtonStyles('/gigs', '#10B981')} 
          >
            <span style={{ color: '#10B981' }}>Gigs</span>
          </Button>
          <Button 
            type="text" 
            className="nav-button" 
            icon={<ToolOutlined style={{ color: '#e8970c' }} />} 
            onClick={() => navigate('/jobs')} 
            style={getButtonStyles('/jobs', '#e8970c')} 
          >
            <span style={{ color: '#e8970c' }}>Jobs</span>
          </Button>
        </div>
      </div>
      
      <Drawer
        placement="left"
        onClose={closeDrawer}
        open={drawerVisible}
        bodyStyle={{ padding: 0 }}
        className="mobile-nav-drawer"
        width={300}
        closable={false} // Disable default close button
        title={mobileDrawerTitle}
        maskClosable={true} // Allow closing by clicking outside
        keyboard={true} // Allow ESC key to close
      >
        <Menu
          items={mobileMenuItems}
          mode="inline"
          onClick={handleMobileMenuClick}
          selectedKeys={[location.pathname]}
          style={{ borderTop: '1px solid #f0f0f0', paddingTop: '8px' }}
        />
      </Drawer>
    </div>
  );
}

export default HeaderComponent;