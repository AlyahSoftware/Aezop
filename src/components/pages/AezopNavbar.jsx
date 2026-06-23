import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu, message, Button, Drawer, Grid, Space, Input, Typography, AutoComplete, Dropdown, Collapse, Avatar, Badge } from 'antd';
import { MenuOutlined, GlobalOutlined, DownOutlined, UpOutlined, RightOutlined, LeftOutlined, UserOutlined, MessageOutlined, LogoutOutlined, ProfileOutlined, SettingOutlined, HomeOutlined } from '@ant-design/icons';
import logo from "../../assets/logo.png";
import axios from '../../api/axiosConfig';
import RegisterModal from '../Auth/RegisterModal';
import LoginModal from '../Auth/LoginModal';
import PreferencesModal from './PreferencesModal';
import AdminNotification from '../Dashboards/Admin/AdminNotification';
import TransactionNotification from '../Dashboards/Client/jobs/TransactionNotification';
import FreelancerNotification from '../Dashboards/Freelancer/FreelancerNotification';
import { fetchUser, logoutUser, fetchFreelancerProfile, fetchClientProfile } from '../../services/api';

const { Header } = Layout;
const { Text } = Typography;
const { Panel } = Collapse;
const { useBreakpoint } = Grid;

// --- Utility Functions ---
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

const getDashboardRoute = (user) => {
  if (!user?.role?.name) return '/';
  switch (user.role.name) {
    case 'aezop-admin': return '/aezop-admin';
    case 'aezop-freelance': return '/aezop-freelancer';
    case 'aezop-client': return '/aezop-client';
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

// Fixed avatar normalization function - handles multiple field names
const normalizeAvatar = (profileData, userData) => {
  // Try different possible avatar field names from profile
  const avatarFromProfile = profileData?.avatarUrl || 
                          profileData?.avatar || 
                          profileData?.profile_image || 
                          profileData?.profile?.avatarUrl || 
                          profileData?.profile?.avatar ||
                          profileData?.image_url;
  
  // Fallback to user-level avatar
  return avatarFromProfile || userData?.avatar || null;
};

const getAvatarUrl = (avatarPath) => {
  if (!avatarPath) return null;
  
  // If it's already a full URL
  if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
    return avatarPath;
  }
  
  // If it's a relative path, construct full URL
  return `https://aezope.com/storage/${avatarPath.replace(/^\/+/, '')}`;
};

// --- Style Definitions (All former styles preserved) ---
const styles = {
  header: {
    position: 'fixed',
    top: 0,
    zIndex: 1000,
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.98)',
    backdropFilter: 'blur(10px)',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
    transition: 'all 0.3s ease',
    height: '65px',
    padding: '0 16px',
  },
  headerScrolled: {
    height: '60px',
    boxShadow: '0 2px 12px rgba(0, 0, 0, 0.1)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    marginRight: '16px',
  },
  logo: {
    height: '120px',
    width: 'auto',
    transition: 'height 0.3s ease',
  },
  logoScrolled: {
    height: '100px',
  },
  logoMobile: {
    height: '60px',
  },
  logoMobileDrawer: {
    height: '60px',
  },
  desktopMenu: {
    backgroundColor: 'transparent',
    borderBottom: 'none',
    flex: 1,
    minWidth: 0,
    lineHeight: '65px',
  },
  searchContainer: {
    transition: 'all 0.3s ease',
    maxWidth: '300px',
    width: '100%',
    opacity: 0,
    transform: 'scale(0.8)',
    pointerEvents: 'none',
    paddingLeft: '16px',
  },
  searchContainerVisible: {
    opacity: 1,
    transform: 'scale(1)',
    pointerEvents: 'all',
  },
  signUpButton: {
    border: '1px solid #1890ff',
    backgroundColor: 'transparent',
    color: '#1890ff',
    fontWeight: 'bold',
    whiteSpace: 'nowrap',
  },
  signUpButtonHover: {
    backgroundColor: '#1890ff',
    color: 'white',
  },
  dropdownMenuItemTitle: {
    fontWeight: 500,
    fontSize: '16px',
    color: '#333',
  },
  dropdownMenuItemDesc: {
    fontSize: '14px',
    color: '#666',
  },
  mobileDrawerJoinButton: {
    backgroundColor: '#1890ff',
    color: 'white',
    height: '48px',
    fontSize: '16px',
    fontWeight: 'bold',
    border: 'none',
  },
  mobileDrawerSignInButton: {
    width: '100%',
    textAlign: 'center',
    height: '48px',
    fontSize: '16px',
    fontWeight: '600',
    color: '#62646a',
  },
  generalHeading: {
    padding: '12px 16px',
    fontSize: '1rem',
    color: '#95979d',
    fontWeight: 'bold',
    display: 'block',
  },
  mobileHeaderContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    gap: '8px',
  },
  mobileLogoContainer: {
    position: 'absolute',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    justifyContent: 'center',
  },
  joinButton: {
    borderRadius: '12px',
    padding: '0 20px',
    fontWeight: 700,
    background: 'linear-gradient(135deg, #4585f3 0%, #4c8ef0 50%, #5f8ac5 100%)',
    border: 'none',
    boxShadow: '0 4px 12px rgba(67, 100, 247, 0.3)',
    whiteSpace: 'nowrap',
    height: '40px',
    fontSize: '14px',
  },
  navContainer: {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'space-between',
  },
  leftNavItems: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
  },
  centerSearch: {
    display: 'flex',
    justifyContent: 'center',
    flex: 1,
    minWidth: 0,
    padding: '0 8px',
  },
  rightNavItems: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexShrink: 0,
  },
  mobileSubmenuHeader: {
    padding: '16px',
    borderBottom: '1px solid #f0f0f0',
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
    fontWeight: '500',
  },
  mobileSubmenuItem: {
    padding: '16px 24px 16px 48px',
    display: 'block',
    color: '#62646a',
    borderBottom: '1px solid #f0f0f0',
  },
  mobileMenuIcon: {
    marginRight: '12px',
    fontSize: '16px',
  },
  mobileBackIcon: {
    marginRight: '12px',
    cursor: 'pointer',
  },
  mobileCategoryItem: {
    padding: '16px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    color: '#62646a',
    borderBottom: '1px solid #f0f0f0',
    cursor: 'pointer',
  },
  mobileSubcategoryItem: {
    padding: '16px 24px 16px 48px',
    display: 'block',
    color: '#62646a',
    borderBottom: '1px solid #f0f0f0',
  },
  userSectionStyle: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  iconButtonStyle: {
    width: 36,
    height: 36,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    backgroundColor: 'transparent',
    border: 'none',
  },
  messageIconStyle: {
    width: 36,
    height: 36,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    backgroundColor: 'transparent',
  },
  mobileIconButtonStyle: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
};

// --- Menu Items Definition (All former menu items preserved) ---
const t = (key) => {
  const translations = {
    'blog': 'Blog',
    'explore': 'Explore',
    'Aezop': 'Aezop',
    'whyAezop': 'Why Aezop',
    'aezopAcademy': 'Aezop Academy',
    'findFreelancer': 'Find Freelancer',
    'findJobs': 'Find Jobs',
    'aezopCoin': 'Aezop Coin',
    'aezopWallet': 'Aezop Wallet',
    'aezopEscrow': 'Aezop Escrow',
    'successStories': 'Success Stories'
  };
  return translations[key] || key;
};

const aezopDropdownItems = [
  { key: '/AezopBlog', title: t('blog'), description: 'News, information and community stories' },
  { key: '/privacy.html', title: 'Privacy', description: 'Your data, your rights' },
  { key: '/terms.html', title: 'Terms', description: 'Our rules and guidelines' },
  { key: '/AezopCommunity', title: 'Community', description: 'Our rules and guidelines' },
];

const exploreDropdownItems = [
  { key: '/gigs', title: t('findFreelancer'), description: 'Discover talented freelancers' },
  { key: '/jobs', title: t('findJobs'), description: 'Find your next project' },
];

const whyAezopDropdownItems = [
  { key: '/why-aezop/coming-soon', title: t('aezopCoin'), description: 'Learn about Aezop Coin' },
  { key: '/why-aezop/coming-soon', title: t('aezopWallet'), description: 'Secure your transactions' },
  { key: '/why-aezop/coming-soon', title: t('aezopEscrow'), description: 'Safe payments with escrow' },
  { key: '/why-aezop/coming-soon', title: t('successStories'), description: 'Real success stories' },
];

const aezopSubMenuItems = aezopDropdownItems.map(item => ({
  key: item.key,
  label: item.key.endsWith('.html') ? (
    <a href={item.key}>{item.title}</a>
  ) : (
    <Link to={item.key}>{item.title}</Link>
  ),
}));

const exploreSubMenuItems = exploreDropdownItems.map(item => ({
  key: item.key,
  label: <Link to={item.key}>{item.title}</Link>,
}));

const whyAezopSubMenuItems = whyAezopDropdownItems.map(item => ({
  key: item.key,
  label: <Link to={item.key}>{item.title}</Link>,
}));

// --- Dropdown Menu Component (Preserved) ---
const CustomDropdownMenu = ({ items }) => (
  <Menu style={{ width: 300 }}>
    {items.map((item) => (
      <Menu.Item key={item.key}>
        {item.key.endsWith(".html") ? (
          <a href={item.key}>
            <div style={styles.dropdownMenuItemTitle}>{item.title}</div>
            {item.description && (
              <div style={styles.dropdownMenuItemDesc}>{item.description}</div>
            )}
          </a>
        ) : (
          <Link to={item.key}>
            <div style={styles.dropdownMenuItemTitle}>{item.title}</div>
            {item.description && (
              <div style={styles.dropdownMenuItemDesc}>{item.description}</div>
            )}
          </Link>
        )}
      </Menu.Item>
    ))}
  </Menu>
);

// --- Fixed SimplifiedHeader with proper avatar handling and **mobile color fix** ---
const SimplifiedHeader = ({ user, navigate, handleLogout, isMobile, messageApi }) => {
  const [unreadCount] = useState(0);

  // Fixed getAvatarSrc function with comprehensive fallback
  const getAvatarSrc = useCallback(() => {
    // Use normalized avatar from user object first
    let avatarPath = user?.avatar;
    
    // If no avatar in user, try profileData with normalizeAvatar
    if (!avatarPath && user?.profileData) {
      avatarPath = normalizeAvatar(user.profileData, user);
    }
    
    // Final fallback check
    if (!avatarPath) {
      avatarPath = user?.avatarUrl || user?.profile_image;
    }
    
    if (!avatarPath) return null;
    
    return getAvatarUrl(avatarPath);
  }, [user]);

  const userMenu = (
    <Menu style={{ minWidth: 200, borderRadius: 8, boxShadow: '0 4px 20px rgba(0,0,0,0.12)', padding: '8px 0' }} >
      <Menu.Item key="user-info" disabled style={{ cursor: 'default', opacity: 1 }}>
        <div style={{ padding: '8px 12px' }}>
          <Text strong style={{ display: 'block', fontSize: '14px' }}>
            {user?.name || user?.email?.split('@')[0] || 'User'}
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
      <Menu.Item key="dashboard" icon={<HomeOutlined style={{ color: '#52c41a' }} />}>
        <Link to={getDashboardRoute(user)} style={{ color: '#262626' }}>
          Dashboard
        </Link>
      </Menu.Item>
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
      <Menu.Item key="logout" icon={<LogoutOutlined style={{ color: '#ff4d4f' }} />} onClick={handleLogout} style={{ color: '#ff4d4f' }} >
        Logout
      </Menu.Item>
    </Menu>
  );

  const handleIconHover = (e) => {
    if (!isMobile) {
      e.currentTarget.style.transform = 'translateY(-2px)';
    }
  };

  const handleIconLeave = (e) => {
    if (!isMobile) {
      e.currentTarget.style.transform = 'translateY(0)';
    }
  };

  const avatarFallback = (
    <UserOutlined 
      style={{ 
        color: '#417bfaff',
        fontSize: isMobile ? 18 : 20 
      }} 
    />
  );

  const avatarSrc = getAvatarSrc();
  console.log('Avatar source for rendering:', avatarSrc); // Debug log

  return (
    <div 
      style={{ ...styles.userSectionStyle, gap: isMobile ? 8 : 12 }}
      className="aezop-simplified-header" // <-- ADDED CLASS FOR CSS OVERRIDE
    >
      {user && (
        <>
          <div
            style={{
              ...(isMobile ? styles.mobileIconButtonStyle : styles.messageIconStyle),
              width: isMobile ? 32 : 36,
              height: isMobile ? 32 : 36,
              border: 'none',
              backgroundColor: 'transparent',
            }}
            onMouseEnter={handleIconHover}
            onMouseLeave={handleIconLeave}
            onClick={() => navigate(getMessagesRoute(user))}
          >
            <Badge count={unreadCount} size="small" offset={[-5, 5]} style={{ backgroundColor: 'transparent', border: 'none' }}>
              <MessageOutlined style={{ color: '#000', fontSize: isMobile ? 18 : 20, backgroundColor: 'transparent' }} />
            </Badge>
          </div>
          
          {/* Role-specific notifications (Color fix applied here to iconButtonStyle, but CSS override is the final backup) */}
          {user.role?.name === 'aezop-admin' && (
            <AdminNotification
              messageApi={messageApi}
              isMobile={isMobile}
              iconButtonStyle={{
                ...(isMobile ? styles.mobileIconButtonStyle : styles.iconButtonStyle),
                width: isMobile ? 32 : 36,
                height: isMobile ? 32 : 36,
                border: 'none',
                backgroundColor: 'transparent',
                color: '#000', // Still pass this for good practice/desktop
              }}
              handleIconHover={isMobile ? () => {} : handleIconHover}
              handleIconLeave={isMobile ? () => {} : handleIconLeave}
            />
          )}
          {user.role?.name === 'aezop-client' && (
            <TransactionNotification
              messageApi={messageApi}
              isMobile={isMobile}
              iconButtonStyle={{
                ...(isMobile ? styles.mobileIconButtonStyle : styles.iconButtonStyle),
                width: isMobile ? 32 : 36,
                height: isMobile ? 32 : 36,
                border: 'none',
                backgroundColor: 'transparent',
                color: '#000', // Still pass this for good practice/desktop
              }}
              handleIconHover={isMobile ? () => {} : handleIconHover}
              handleIconLeave={isMobile ? () => {} : handleIconLeave}
            />
          )}
          {user.role?.name === 'aezop-freelance' && (
            <FreelancerNotification
              messageApi={messageApi}
              isMobile={isMobile}
              iconButtonStyle={{
                ...(isMobile ? styles.mobileIconButtonStyle : styles.iconButtonStyle),
                width: isMobile ? 32 : 36,
                height: isMobile ? 32 : 36,
                border: 'none',
                backgroundColor: 'transparent',
                color: '#000', // Still pass this for good practice/desktop
              }}
              handleIconHover={isMobile ? () => {} : handleIconHover}
              handleIconLeave={isMobile ? () => {} : handleIconLeave}
            />
          )}
        </>
      )}
      
      <Dropdown 
        overlay={userMenu} 
        trigger={['click']} 
        placement="bottomRight" 
        overlayStyle={{ zIndex: 1050 }}
      >
        <Avatar
          src={avatarSrc}
          icon={avatarFallback}
          style={{
            marginRight: isMobile ? 0 : 12,
            backgroundColor: avatarSrc ? 'transparent' : '#f0f2f5',
            border: avatarSrc ? '1px solid #d9d9d9' : 'none',
            cursor: 'pointer',
            width: isMobile ? 32 : 36,
            height: isMobile ? 32 : 36,
            lineHeight: `${isMobile ? 32 : 36}px`,
          }}
          size={isMobile ? 32 : 36}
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
          onMouseEnter={(e) => {
            if (!isMobile) {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isMobile) {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }
          }}
        >
          {avatarFallback}
        </Avatar>
      </Dropdown>
    </div>
  );
};

// --- Desktop Navigation (All former functionality preserved) ---
const DesktopNav = ({ currentPath, onLoginClick, onSignUpClick, onLanguageClick, isScrolled, searchOptions, handleSearch, onSelect, searchValue, isAuthenticated, user, handleLogout, messageApi }) => {
  const [openMenu, setOpenMenu] = useState(null);
  const [isSignUpHovered, setIsSignUpHovered] = useState(false);
  const navigate = useNavigate();

  const handleDropdownVisibleChange = (menuKey, flag) => {
    setOpenMenu(flag ? menuKey : null);
  };

  const processedMenuItems = [
    {
      key: "aezop-submenu",
      label: (
        <Dropdown
          overlay={<CustomDropdownMenu items={aezopDropdownItems} />}
          placement="bottomLeft"
          overlayClassName="custom-dropdown"
          trigger={["click"]}
          open={openMenu === "aezop-submenu"}
          onOpenChange={(flag) => handleDropdownVisibleChange("aezop-submenu", flag)}
        >
          <span className="custom-menu-item" style={{ cursor: "pointer" }}>
            <Space>
              {t("Aezop")}
              {openMenu === "aezop-submenu" ? <UpOutlined /> : <DownOutlined />}
            </Space>
          </span>
        </Dropdown>
      ),
    },
    {
      key: "explore-submenu",
      label: (
        <Dropdown
          overlay={<CustomDropdownMenu items={exploreDropdownItems} />}
          placement="bottomLeft"
          overlayClassName="custom-dropdown"
          trigger={["click"]}
          open={openMenu === "explore-submenu"}
          onOpenChange={(flag) => handleDropdownVisibleChange("explore-submenu", flag)}
        >
          <span className="custom-menu-item" style={{ cursor: "pointer" }}>
            <Space>
              {t("explore")}
              {openMenu === "explore-submenu" ? <UpOutlined /> : <DownOutlined />}
            </Space>
          </span>
        </Dropdown>
      ),
    },
    {
      key: "why-aezop-submenu",
      label: (
        <Dropdown
          overlay={<CustomDropdownMenu items={whyAezopDropdownItems} />}
          placement="bottomLeft"
          overlayClassName="custom-dropdown"
          trigger={["click"]}
          open={openMenu === "why-aezop-submenu"}
          onOpenChange={(flag) => handleDropdownVisibleChange("why-aezop-submenu", flag)}
        >
          <span className="custom-menu-item" style={{ cursor: "pointer" }}>
            <Space>
              {t("whyAezop")}
              {openMenu === "why-aezop-submenu" ? <UpOutlined /> : <DownOutlined />}
            </Space>
          </span>
        </Dropdown>
      ),
    },
    // Updated route to match the defined /why-aezop/coming-soon path
    // Original code: { key: "/AezopAcademy", label: <Link to="/AezopAcademy">{t("aezopAcademy")}</Link> },
    { key: "/why-aezop/coming-soon", label: <Link to="/why-aezop/coming-soon">{t("aezopAcademy")}</Link> },
  ];

  return (
    <div style={styles.navContainer}>
      <div style={styles.leftNavItems}>
        <Menu
          theme="light"
          mode="horizontal"
          selectedKeys={[currentPath]}
          items={processedMenuItems}
          style={styles.desktopMenu}
          disabledOverflow={true}
          className="responsive-menu"
        />
      </div>
      <div style={styles.centerSearch}>
        <div style={{ ...styles.searchContainer, ...(isScrolled ? styles.searchContainerVisible : {}), }}>
          <AutoComplete
            popupMatchSelectWidth={300}
            style={{ width: '100%' }}
            options={searchOptions}
            onSelect={onSelect}
            onSearch={handleSearch}
            value={searchValue}
          >
            <Input.Search
              placeholder="Search services..."
              enterButton
              allowClear
              size={isScrolled ? 'middle' : 'large'}
            />
          </AutoComplete>
        </div>
      </div>
      <div style={styles.rightNavItems}>
        {isAuthenticated ? (
          <SimplifiedHeader
            user={user}
            navigate={navigate}
            handleLogout={handleLogout}
            isMobile={false}
            messageApi={messageApi}
          />
        ) : (
          <Space size="middle" style={{ flexShrink: 0 }}>
            <Button
              type="text"
              onClick={onLanguageClick}
              className="custom-menu-item"
            >
              <Space>
                <GlobalOutlined />
                <span className="language-text">EN</span>
              </Space>
            </Button>
            <Button
              type="text"
              onClick={onLoginClick}
              style={{ color: 'black', fontWeight: 'bold', whiteSpace: 'nowrap' }}
            >
              Login
            </Button>
            <Button
              type="primary"
              onClick={onSignUpClick}
              style={{ ...styles.signUpButton, ...(isSignUpHovered ? styles.signUpButtonHover : {}) }}
              onMouseEnter={() => setIsSignUpHovered(true)}
              onMouseLeave={() => setIsSignUpHovered(false)}
            >
              Sign Up
            </Button>
          </Space>
        )}
      </div>
    </div>
  );
};

// --- Complete Mobile Navigation (All former functionality restored) ---
const MobileNav = ({ onLoginClick, onSignUpClick, categoryMenuItems, isScrolled, isAuthenticated, user, handleLogout, messageApi }) => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();

  const showDrawer = () => setDrawerVisible(true);
  const closeDrawer = () => {
    setDrawerVisible(false);
    setActiveSubmenu(null);
    setExpandedCategories([]);
  };

  useEffect(() => {
    closeDrawer();
  }, [location.pathname]);

  const handleSubmenuClick = (key) => {
    setActiveSubmenu(key);
  };

  const handleBackToMainMenu = () => {
    setActiveSubmenu(null);
  };

  const toggleCategoryExpansion = (categoryId) => {
    if (expandedCategories.includes(categoryId)) {
      setExpandedCategories(expandedCategories.filter(id => id !== categoryId));
    } else {
      setExpandedCategories([...expandedCategories, categoryId]);
    }
  };

  const languageOptions = [
    { key: 'lang-en', label: 'English' },
    { key: 'lang-es', label: 'Español' },
    { key: 'lang-fr', label: 'Français' },
  ];

  const generalMenuItems = [
    { key: '/', label: <Link to="/" onClick={closeDrawer}>Home</Link> },
    { key: 'language-switcher', label: 'Language', icon: <GlobalOutlined />, children: languageOptions },
  ];

  const getActiveSubmenuItems = () => {
    if (activeSubmenu === 'aezop-submenu') {
      return aezopDropdownItems;
    } else if (activeSubmenu === 'explore-submenu') {
      return exploreDropdownItems;
    } else if (activeSubmenu === 'why-aezop-submenu') {
      return whyAezopDropdownItems;
    }
    return [];
  };

  const getActiveSubmenuTitle = () => {
    if (activeSubmenu === 'aezop-submenu') return t("Aezop");
    if (activeSubmenu === 'explore-submenu') return t("explore");
    if (activeSubmenu === 'why-aezop-submenu') return t("whyAezop");
    return "";
  };

  const renderSubmenuItems = () => {
    const items = getActiveSubmenuItems();
    return (
      <div>
        {items.map((item) => (
          <div key={item.key} style={styles.mobileSubmenuItem}>
            {item.key.endsWith('.html') ? (
              <a href={item.key} onClick={closeDrawer}>
                <div style={styles.dropdownMenuItemTitle}>{item.title}</div>
                {item.description && (
                  <div style={styles.dropdownMenuItemDesc}>{item.description}</div>
                )}
              </a>
            ) : (
              <Link to={item.key} onClick={closeDrawer}>
                <div style={styles.dropdownMenuItemTitle}>{item.title}</div>
                {item.description && (
                  <div style={styles.dropdownMenuItemDesc}>{item.description}</div>
                )}
              </Link>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderCategoryItems = () => {
    return (
      <div>
        <div style={styles.generalHeading}>Browse Categories</div>
        {categoryMenuItems.map(category => {
          const hasChildren = category.children && category.children.length > 0;
          const isExpanded = expandedCategories.includes(category.key);
          return (
            <div key={category.key}>
              <div
                style={styles.mobileCategoryItem}
                onClick={() => hasChildren ? toggleCategoryExpansion(category.key) : closeDrawer()}
              >
                {hasChildren ? (
                  <>
                    <span>{category.label}</span>
                    {isExpanded ? <UpOutlined /> : <DownOutlined />}
                  </>
                ) : (
                  <Link to={category.key} onClick={closeDrawer} style={{width: '100%', color: '#62646a'}}>
                    {category.label}
                  </Link>
                )}
              </div>
              {hasChildren && isExpanded && (
                <div>
                  {category.children.map(child => (
                    <div key={child.key} style={styles.mobileSubcategoryItem}>
                      <Link to={child.key} onClick={closeDrawer} style={{color: '#62646a'}}>
                        {child.label}
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const mainMenuItems = [
    {
      key: 'aezop-submenu',
      label: (
        <div onClick={() => handleSubmenuClick('aezop-submenu')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{t("Aezop")}</span>
          <RightOutlined />
        </div>
      )
    },
    {
      key: 'explore-submenu',
      label: (
        <div onClick={() => handleSubmenuClick('explore-submenu')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{t("explore")}</span>
          <RightOutlined />
        </div>
      )
    },
    {
      key: 'why-aezop-submenu',
      label: (
        <div onClick={() => handleSubmenuClick('why-aezop-submenu')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{t("whyAezop")}</span>
          <RightOutlined />
        </div>
      )
    },
    // Updated route to match the defined /why-aezop/coming-soon path
    // Original code:
    // {
    //   key: '/academy',
    //   label: <Link to="/academy" onClick={closeDrawer}>{t("aezopAcademy")}</Link>
    // },
    {
      key: '/why-aezop/coming-soon',
      label: <Link to="/why-aezop/coming-soon" onClick={closeDrawer}>{t("aezopAcademy")}</Link>
    },
  ];

  return (
    <>
      <div style={styles.mobileHeaderContent}>
        <Button
          type="text"
          onClick={showDrawer}
          style={{ fontSize: '20px', flexShrink: 0 }}
          icon={<MenuOutlined style={{ color: 'black' }} />}
          aria-label="Open navigation menu"
        />
        <div style={styles.mobileLogoContainer}>
          <Link to="/" style={styles.brand}>
            <img
              src={logo}
              alt="Aezop Marketplace Logo"
              style={{ ...styles.logoMobile, ...(isScrolled ? styles.logoScrolled : {}) }}
            />
          </Link>
        </div>
        <Space style={{ flexShrink: 0, gap: 8 }}>
          {isAuthenticated ? (
            <SimplifiedHeader
              user={user}
              navigate={navigate}
              handleLogout={handleLogout}
              isMobile={true}
              messageApi={messageApi}
            />
          ) : (
            <Button
              type="primary"
              onClick={onSignUpClick}
              style={styles.joinButton}
            >
              <span>Join</span>
            </Button>
          )}
        </Space>
      </div>
      <Drawer
        placement="left"
        onClose={closeDrawer}
        open={drawerVisible}
        closable={false}
        width={300}
        bodyStyle={{ padding: 0, backgroundColor: '#fff', display: 'flex', flexDirection: 'column' }}
        className="mobile-nav-drawer"
        title={
          activeSubmenu ? (
            <div style={styles.mobileSubmenuHeader} onClick={handleBackToMainMenu}>
              <LeftOutlined style={styles.mobileBackIcon} />
              {getActiveSubmenuTitle()}
            </div>
          ) : (
            <Link to="/" onClick={closeDrawer} style={styles.brand}>
              <img src={logo} alt="Aezop Marketplace Logo" style={styles.logoMobileDrawer} />
            </Link>
          )
        }
      >
        {activeSubmenu ? (
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {renderSubmenuItems()}
          </div>
        ) : (
          <>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {renderCategoryItems()}
              <Text style={styles.generalHeading}>Navigation</Text>
              <Menu
                theme="light"
                mode="inline"
                items={mainMenuItems}
                selectedKeys={[location.pathname]}
              />
              <Text style={styles.generalHeading}>General</Text>
              <Menu
                theme="light"
                mode="inline"
                items={generalMenuItems}
              />
            </div>
          </>
        )}
      </Drawer>
    </>
  );
};

// --- Main Component with Fixed Authentication ---
const AezopNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const [isRegisterModalVisible, setIsRegisterModalVisible] = useState(false);
  const [isLoginModalVisible, setIsLoginModalVisible] = useState(false);
  const [isPreferencesModalVisible, setIsPreferencesModalVisible] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchOptions, setSearchOptions] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [searchValue, setSearchValue] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [messageApi, contextHolder] = message.useMessage();

  // Fixed authentication with comprehensive avatar extraction
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        setIsLoading(true);
        const data = await fetchUser();
        const userData = data && data.user ? data.user : data;
        
        console.log('Auth user data:', userData); // Debug log
        
        if (userData && userData.name && userData.email) {
          let enhancedUserData = { ...userData };
          
          // Fetch profile data based on role with proper avatar extraction
          if (userData.role?.name === 'aezop-freelance') {
            try {
              const profileData = await fetchFreelancerProfile(userData.id);
              console.log('Freelancer profile data:', profileData); // Debug log
              
              const avatarPath = normalizeAvatar(profileData, userData);
              console.log('Extracted freelancer avatar path:', avatarPath); // Debug log
              
              enhancedUserData = {
                ...enhancedUserData,
                avatar: avatarPath, // Store normalized avatar path
                profileData: profileData // Keep full profile for other uses
              };
            } catch (profileError) {
              console.warn('Failed to fetch freelancer profile:', profileError);
              // Fallback to user-level avatar
              enhancedUserData.avatar = userData.avatar || userData.avatarUrl;
            }
          } else if (userData.role?.name === 'aezop-client') {
            try {
              const profileData = await fetchClientProfile(userData.id);
              console.log('Client profile data:', profileData); // Debug log
              
              const avatarPath = normalizeAvatar(profileData, userData);
              console.log('Extracted client avatar path:', avatarPath); // Debug log
              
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
            // For admin or other roles, use user-level avatar
            enhancedUserData.avatar = userData.avatar || userData.avatarUrl;
          }
          
          console.log('Final enhanced user data:', enhancedUserData); // Debug log
          
          setUser(enhancedUserData);
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
          setUser(null);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setIsAuthenticated(false);
        setUser(null);
        if (error.response?.status === 401 && location.pathname.includes('/email/verify')) {
          setTimeout(() => checkAuthStatus(), 1000);
        }
      } finally {
        setIsLoading(false);
      }
    };
    
    checkAuthStatus();
  }, [location.pathname]);

  // All former useEffects preserved
  useEffect(() => {
    const fetchSearchData = async () => {
      try {
        const [catRes, subRes] = await Promise.all([
          axios.get('/categories/root'),
          axios.get('/categories/sub')
        ]);
        const categories = catRes.data.map(cat => ({ ...cat, type: 'category', id: Number(cat.id) }));
        const subcategories = subRes.data.map(sub => ({ ...sub, type: 'subcategory', id: Number(sub.id), parent_id: Number(sub.parent_id) }));
        setAllCategories([...categories, ...subcategories]);
      } catch (error) {
        console.error("Failed to fetch categories for search", error);
      }
    };
    fetchSearchData();
  }, []);

  useEffect(() => {
    let rafId;
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    const scrollHandler = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          handleScroll();
          rafId = null;
        });
      }
    };
    window.addEventListener('scroll', scrollHandler, { passive: true });
    return () => {
      window.removeEventListener('scroll', scrollHandler);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('social_user') && params.get('new_user') === 'true') {
      setIsRegisterModalVisible(true);
    } else if (params.get('errors')) {
      setIsLoginModalVisible(true);
    } else if (params.get('ref')) {
      setIsRegisterModalVisible(true);
    }
  }, [location.search]);

  const handleSearch = useCallback((value) => {
    setSearchValue(value);
    if (value) {
      const lowerCaseValue = value.toLowerCase();
      const filtered = allCategories
        .filter(item => item.name.toLowerCase().includes(lowerCaseValue))
        .map(item => {
          const index = item.name.toLowerCase().indexOf(lowerCaseValue);
          const beforeStr = item.name.substring(0, index);
          const matchStr = item.name.substring(index, index + value.length);
          const afterStr = item.name.substring(index + value.length);
          const label = (<span>{beforeStr}<span style={{ color: 'blue' }}>{matchStr}</span>{afterStr}</span>);
          return { value: item.name, label: label, key: `${item.type}-${item.id}`, type: item.type, slug: item.slug };
        });
      setSearchOptions(filtered);
    } else {
      setSearchOptions([]);
    }
  }, [allCategories]);

  const onSelect = useCallback((value, option) => {
    setSearchValue(value);
    if (option.type === 'category') {
      navigate(`/categories/${option.slug}`);
    } else {
      navigate(`/subcategories/${option.slug}`);
    }
  }, [navigate]);

  const generateCategoryMenuItems = useCallback(() => {
    const rootCategories = allCategories.filter(c => c.type === 'category');
    const subCategories = allCategories.filter(c => c.type === 'subcategory');
    return rootCategories.map(cat => {
      const children = subCategories
        .filter(sub => sub.parent_id === cat.id)
        .map(sub => ({
          key: `/subcategories/${sub.slug}`,
          label: sub.name,
        }));
      if (children.length > 0) {
        return {
          key: `/categories/${cat.slug}`,
          label: cat.name,
          children
        };
      } else {
        return {
          key: `/categories/${cat.slug}`,
          label: cat.name
        };
      }
    });
  }, [allCategories]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      setUser(null);
      setIsAuthenticated(false);
      navigate('/');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const showRegisterModal = () => {
    setIsRegisterModalVisible(true);
    setIsLoginModalVisible(false);
  };

  const showLoginModal = () => {
    setIsLoginModalVisible(true);
    setIsRegisterModalVisible(false);
  };

  const showPreferencesModal = () => setIsPreferencesModalVisible(true);
  const handlePreferencesCancel = () => setIsPreferencesModalVisible(false);
  const handleRegisterCancel = () => setIsRegisterModalVisible(false);
  const handleLoginCancel = () => setIsLoginModalVisible(false);

  const categoryMenuItemsForMobile = generateCategoryMenuItems();

  if (isLoading) {
    return null;
  }

  return (
    <>
      {contextHolder}
      <style>
        {`
          .custom-menu-item, .custom-menu-item > a, .custom-menu-item > span {
            color: black !important;
            font-weight: 500;
            transition: color 0.3s;
          }
          .custom-menu-item:hover, .custom-menu-item:hover > a, .custom-menu-item:hover > span {
            color: #1890ff !important;
          }
          .custom-dropdown .ant-dropdown-menu {
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            border-radius: 8px;
            padding: 8px;
          }
          /* FIX FOR WHITE ICONS ON MOBILE */
          .aezop-simplified-header .ant-btn .anticon {
            color: #000 !important; /* Force black color, overriding the inline style */
          }

          @media (min-width: 1200px) {
            .responsive-menu .ant-menu-item, .responsive-menu .ant-menu-submenu-title {
              padding: 0 16px !important;
              font-size: 16px;
            }
          }
          @media (max-width: 1200px) {
            .responsive-menu .ant-menu-item, .responsive-menu .ant-menu-submenu-title {
              padding: 0 12px !important;
              font-size: 15px;
            }
            .language-text {
              display: none;
            }
          }
          @media (max-width: 992px) {
            .responsive-menu .ant-menu-item, .responsive-menu .ant-menu-submenu-title {
              padding: 0 8px !important;
              font-size: 14px;
            }
          }
          @media (max-width: 768px) {
            .ant-layout-header {
              padding: 0 12px !important;
            }
            .mobile-header-content {
              gap: 6px !important;
            }
            .ant-btn.join-button {
              padding: 0 12px !important;
              font-size: 12px !important;
              height: 36px;
            }
            img.mobile-logo {
              height: 50px !important;
            }
          }
          /* The rest of the CSS styles... */
          .mobile-nav-drawer .ant-menu {
            border-inline-end: none !important;
          }
          .mobile-nav-drawer .ant-menu-item, .mobile-nav-drawer .ant-menu-submenu-title {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 1rem;
            font-weight: 400;
            color: #404145;
            padding: 16px 24px !important;
          }
          .mobile-nav-drawer .ant-menu-sub .ant-menu-item {
            font-weight: 400;
            color: #62646a;
            padding-left: 48px !important;
          }
          .mobile-nav-drawer .ant-menu-submenu[data-menu-id*="browse-categories"] .ant-menu-submenu-arrow {
            display: none !important;
          }
          .mobile-nav-drawer .ant-menu-submenu[data-menu-id*="browse-categories"] .ant-menu-sub .ant-menu-item .ant-menu-item-icon {
            display: none !important;
          }
          .mobile-nav-drawer .ant-drawer-header {
            position: relative;
            border-bottom: 1px solid #f0f0f0;
            padding: 16px;
          }
          .mobile-nav-drawer .ant-drawer-title {
            height: 100%;
            margin-right: 30px;
          }
          .mobile-nav-drawer .ant-drawer-close {
            position: absolute;
            top: 50%;
            right: 24px;
            transform: translateY(-50%);
            margin: 0;
            padding: 0;
          }
          @media (max-width: 480px) {
            img.mobile-logo {
              height: 40px !important;
              margin-left: 8px;
              margin-right: 8px;
              max-width: 100px;
              object-fit: contain;
              object-position: center;
              display: block;
              position: relative;
              left: -10px;
              transform: none;
              margin: 0 auto;
              width: auto;
            }
            .ant-btn.join-button {
              padding: 0 10px !important;
              font-size: 11px !important;
              height: 32px;
            }
          }
        `}
      </style>
      <div style={{ height: isScrolled ? '60px' : '65px', transition: 'height 0.3s ease' }} />
      <Header
        style={{
          ...styles.header,
          ...(isScrolled ? styles.headerScrolled : {}),
          ...(screens.lg ? { padding: '0 24px' } : {})
        }}
      >
        {screens.lg ? (
          <>
            <Link to="/" style={styles.brand}>
              <img
                src={logo}
                alt="Aezop Marketplace Logo"
                style={{ ...styles.logo, ...(isScrolled ? styles.logoScrolled : {}) }}
              />
            </Link>
            <DesktopNav
              currentPath={location.pathname}
              onLoginClick={showLoginModal}
              onSignUpClick={showRegisterModal}
              onLanguageClick={showPreferencesModal}
              isScrolled={isScrolled}
              searchOptions={searchOptions}
              handleSearch={handleSearch}
              onSelect={onSelect}
              searchValue={searchValue}
              isAuthenticated={isAuthenticated}
              user={user}
              handleLogout={handleLogout}
              messageApi={messageApi}
            />
          </>
        ) : (
          <MobileNav
            onLoginClick={showLoginModal}
            onSignUpClick={showRegisterModal}
            categoryMenuItems={categoryMenuItemsForMobile}
            isScrolled={isScrolled}
            isAuthenticated={isAuthenticated}
            user={user}
            handleLogout={handleLogout}
            messageApi={messageApi}
          />
        )}
      </Header>
      <RegisterModal
        visible={isRegisterModalVisible}
        onCancel={handleRegisterCancel}
        showLoginModal={showLoginModal}
        socialUser={null}
      />
      <LoginModal
        visible={isLoginModalVisible}
        onCancel={handleLoginCancel}
        showRegisterModal={showRegisterModal}
      />
      <PreferencesModal
        visible={isPreferencesModalVisible}
        onCancel={handlePreferencesCancel}
      />
    </>
  );
};

// --- Menu Items Array (Preserved for reference) ---
const menuItems = [
  { key: "aezop-submenu", label: t("Aezop"), children: aezopSubMenuItems },
  { key: "explore-submenu", label: t("explore"), children: exploreSubMenuItems },
  { key: "why-aezop-submenu", label: t("whyAezop"), children: whyAezopSubMenuItems },
  // Updated route to match the defined /why-aezop/coming-soon path
  // Original code: { key: "/AezopAcademy", label: <Link to="/AezopAcademy">{t("aezopAcademy")}</Link> },
  { key: "/coming-soon", label: <Link to="/coming-soon">{t("aezopAcademy")}</Link> },
];

export default AezopNavbar;