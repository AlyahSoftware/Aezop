import React, { useState } from 'react';
import { Layout, Menu, Card, Grid } from 'antd';
import {
  UserOutlined,
  AppstoreOutlined,
  BuildOutlined,
  DollarCircleOutlined,
  SettingOutlined,
  PieChartOutlined,
  ProfileOutlined,
  SolutionOutlined,
  TagsOutlined,
  GiftOutlined,
  CodeOutlined,
  FileOutlined,
  BankOutlined,
  CreditCardOutlined,
  MessageOutlined,
  FileTextOutlined,
  CommentOutlined,
  WalletOutlined,
  ReadOutlined,
  FileDoneOutlined,
  ToolOutlined,
  HistoryOutlined,
  SoundOutlined,
  NotificationOutlined,
  TeamOutlined,
  MoneyCollectOutlined,
 SettingTwoTone
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';

import HeaderComponent from '../../Header';
import UserManagement from './user-management/UserManagement';
import PostNotificationManagement from './user-management/PostNotificationManagement'
import ManageRoles from './user-management/ManageRoles';
import ManageCategories from './category-management/ManageCategories';
import ManageTags from './category-management/ManageTags';
import ManageExtras from './category-management/ManageExtras';
import FreelancerProfileManagementForAdmin from './FreelancerProfileManagementForAdmin';
import ClientProfileManagementForAdmin from './ClientProfileManagementForAdmin';
import TraficAnalytics from './AezopTrafficAnalytics';
import AdminJobManagement from './job-management/AdminJobManagement';
import TransactionManagement from './transaction-management/TransactionManagement';
import SubmitPackagePage from '../../packages/SubmitPackagePage';
import SystemParameters from './SystemParameters';
import PaymentMethod from '../../pages/PaymentMethod';
import AdminWithdrawManagement from './AdminWithdrawManagement';
import AdminDisputeManagement from './AdminDisputeManagement';
import SettingsManager from '../../pages/SettingManager';
import ActivityLogs from '../../Auth/ActivityLog';
import ManageTransaction from './Gig-management/ManageTransaction';
import ManageBlogPosts from "./Blog-management/ManageBlogPosts";
import ManageBlogCategories from './Blog-management/ManageBlogCategories';
import AmbassadorDashboard from './Ambassador/AmbassadorDashboard';
import BackupManager from './Backup/BackupManager.jsx';
import ManageBlogTags from './Blog-management/ManageBlogTags';
import CategoryManagement from './CommunityManagement/CategoryManagement';
import PostManagement from './CommunityManagement/PostManagement';
import EventManagement from './CommunityManagement/EventManagement';
import MemberManagement from './CommunityManagement/MemberManagement';
import FeedbackManagement from './FeedbackManagement.jsx';

import JobApplications from './JobApplications.jsx';
const { Sider, Content } = Layout;
const { useBreakpoint } = Grid;

function AezopAdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const screens = useBreakpoint();

  const getSelectedKeyFromPath = (pathname) => {
    const keys = [
      '/aezop-admin', '/aezop-admin/users', '/aezop-admin/freelancer-profiles',
      '/aezop-admin/client-profiles', '/aezop-admin/roles', '/aezop-admin/jobs-management',
      '/aezop-admin/categories', '/aezop-admin/tags', '/aezop-admin/extras',
      '/aezop-admin/packages', '/aezop-admin/skills', '/aezop-admin/gigs',
      '/aezop-admin/OrderedGigs', '/aezop-admin/gig-transactions', '/aezop-admin/comments',
      '/aezop-admin/blog-posts', '/aezop-admin/blog-categories', '/aezop-admin/blog-tags',
      '/aezop-admin/withdraw', '/aezop-admin/gateways', '/aezop-admin/payments',
      '/aezop-admin/disputes', '/aezop-admin/settings', '/aezop-admin/parameters',
      '/aezop-admin/payments-method', '/aezop-admin/messages',
      '/aezop-admin/post-notification-management', 
  '/aezop-admin/activity-log',
      '/aezop-admin/traffic-analytics',
      '/aezop-admin/backup-manager',
      '/aezop-admin/ambassador-dashboard'
    ];
    keys.sort((a, b) => b.length - a.length);
    for (const k of keys) {
      if (pathname.startsWith(k)) {
        return k;
      }
    }
    return '/aezop-admin';
  };

  const selectedKey = getSelectedKeyFromPath(location.pathname);

  const getMarginLeft = () => (!screens.md ? 0 : collapsed ? 80 : 220);

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  const activeMenu = selectedKey.split('/').pop() || 'analytics';

  const renderContent = () => {
    switch (activeMenu) {
      case 'users': return <UserManagement />;
     case 'post-notification-management': return <PostNotificationManagement />;
      case 'roles': return <ManageRoles />;
      case 'categories': return <ManageCategories />;
      case 'tags': return <ManageTags />;
      case 'extras': return <ManageExtras />;
      case 'freelancer-profiles': return <FreelancerProfileManagementForAdmin />;
      case 'client-profiles': return <ClientProfileManagementForAdmin />;
      case 'jobs-management': return <AdminJobManagement />;
      case 'payments': return <TransactionManagement />;
      case 'blog-posts': return <ManageBlogPosts />;
        
      case 'category-management':
        return <CategoryManagement />;
      case 'post-management':
        return <PostManagement />;
      case 'event-management':
        return <EventManagement />;
      case 'member-management': // Ensure this matches the key
      return <MemberManagement />;
      
      case 'blog-categories': return <ManageBlogCategories />;
      case 'blog-tags': return <ManageBlogTags />;
      case 'packages': return <SubmitPackagePage />;
      case 'parameters': return <SystemParameters />;
      case 'payments-method': return <PaymentMethod />;
      case 'withdraw': return <AdminWithdrawManagement />;
      case 'disputes': return <AdminDisputeManagement />;
      case 'settings': return <SettingsManager />;
      case 'gig-transactions': return <ManageTransaction />;
      case 'activity-log': return <ActivityLogs />;
      case 'Traffic Analytics':return <TraficAnalytics/>;
      case 'ambassador-dashboard': return <AmbassadorDashboard />;
      case 'job-applications': return <JobApplications />;
      case 'feedback': return <FeedbackManagement />;
      default: return <Outlet />;
    }
  };

  const menuItems = [
    { key: '/aezop-admin', icon: <PieChartOutlined />, label: 'Analytics' },
    // User Management menu (original, without Post Notification Management)
{
  key: '/aezop-admin/user-management',
  icon: <UserOutlined />,
  label: 'User Management',
  children: [
    { key: '/aezop-admin/users', label: 'User Management', icon: <ProfileOutlined /> },
    { key: '/aezop-admin/freelancer-profiles', label: 'Freelancer Profiles', icon: <ProfileOutlined /> },
    { key: '/aezop-admin/client-profiles', label: 'Client Profiles', icon: <ProfileOutlined /> },
    { key: '/aezop-admin/roles', label: 'Manage Roles', icon: <SolutionOutlined /> },
  ]
},
{
  key: '/aezop-admin/ambassador-dashboard',
  icon: <TeamOutlined />,
  label: 'Ambassador Dashboard',
  children: [
    
    { key: '/aezop-admin/ambassador-dashboard', label: 'Ambassador Dashboard', icon: <SolutionOutlined /> }
  ]
},

{
  key: '/aezop-admin/notifications',
  icon: <NotificationOutlined />, 
  label: 'Notifications',
  children: [
    { key: '/aezop-admin/post-notification-management', label: 'Post Notification Management', icon: <SoundOutlined /> },
    { key: '/aezop-admin/job-applications', label: 'Job Applications', icon: <NotificationOutlined /> },
    { key: '/aezop-admin/feedback', label: 'Feedback Management', icon: <NotificationOutlined /> }
  ]
},

    {
      key: '/aezop-admin/job-management', icon: <BuildOutlined />, label: 'Job Management', children: [
        { key: '/aezop-admin/jobs-management', label: 'Jobs Management', icon: <ProfileOutlined /> }
      ]
    },
    {
      key: '/aezop-admin/categories-packages', icon: <AppstoreOutlined />, label: 'Categories & Packages', children: [
        { key: '/aezop-admin/categories', label: 'Manage Categories', icon: <AppstoreOutlined /> },
        { key: '/aezop-admin/tags', label: 'Manage Tags', icon: <TagsOutlined /> },
        { key: '/aezop-admin/extras', label: 'Manage Extras', icon: <GiftOutlined /> },
        { key: '/aezop-admin/packages', label: 'Manage Packages', icon: <FileOutlined /> },
        { key: '/aezop-admin/skills', label: 'Manage Skills', icon: <CodeOutlined /> },
      ]
    },
    {
      key: '/aezop-admin/gig-management', icon: <BuildOutlined />, label: 'Gig Management', children: [
        { key: '/aezop-admin/gigs', label: 'Manage Gigs', icon: <FileTextOutlined /> },
        { key: '/aezop-admin/OrderedGigs', label: 'Manage Ordered Gigs', icon: <FileDoneOutlined /> },
        { key: '/aezop-admin/gig-transactions', label: 'Manage Gig Transactions', icon: <FileDoneOutlined /> },
        { key: '/aezop-admin/comments', label: 'Comments', icon: <CommentOutlined /> }
      ]
    },
    {
      key: '/aezop-admin/blog-management', icon: <ReadOutlined />, label: 'Blog Management', children: [
        { key: '/aezop-admin/blog-posts', label: 'Manage Posts', icon: <FileTextOutlined /> },
        { key: '/aezop-admin/blog-categories', label: 'Manage Categories', icon: <AppstoreOutlined /> },
        { key: '/aezop-admin/blog-tags', label: 'Manage Tags', icon: <TagsOutlined /> }
      ]
    },
    {
      key: '/aezop-admin/community-management',
      icon: <ReadOutlined />,
      label: 'Community Management',
      children: [
        { key: '/aezop-admin/member-management', label: 'Manage Members', icon: <AppstoreOutlined /> },
        { key: '/aezop-admin/category-management', label: 'Category Management', icon: <FileTextOutlined /> },
      { key: '/aezop-admin/post-management', label: 'Manage Posts', icon: <AppstoreOutlined /> },
      { key: '/aezop-admin/event-management', label: 'Manage Events', icon: <TagsOutlined /> },
    ],
  },
    {
      key: '/aezop-admin/finance', icon: <DollarCircleOutlined />, label: 'Finance', children: [
        { key: '/aezop-admin/withdraw', label: 'Withdraw Requests', icon: <WalletOutlined /> },
        { key: '/aezop-admin/gateways', label: 'Payment Gateways', icon: <BankOutlined /> },
        { key: '/aezop-admin/payments', label: 'Payments Overview', icon: <CreditCardOutlined /> },
        { key: '/aezop-admin/parameters', label: 'Update Parameters', icon: <ToolOutlined /> },
        { key: '/aezop-admin/payments-method', label: 'Manage Payment Methods', icon: <MoneyCollectOutlined /> },
        { key: '/aezop-admin/disputes', label: 'Manage Disputes', icon: <MessageOutlined /> }
      ]
    },
    {
      key: '/aezop-admin/settings-communication', icon: <SettingOutlined />, label: 'Settings & Communication', children: [
        { key: '/aezop-admin/settings', label: 'System Settings', icon: <SettingTwoTone /> },
        
        { key: '/aezop-admin/messages', label: 'Admin Messages', icon: <MessageOutlined /> },
     { key: '/aezop-admin/activity-log', label: 'Activity Log', icon: <HistoryOutlined /> },
     { key: '/aezop-admin/traffic-analytics', label: 'Traffic Analytics', icon: <PieChartOutlined /> },
     { key: '/aezop-admin/backup-manager', label: 'Backup Manager', icon: <BankOutlined />}
      ]
    }
  ];

  const SidebarContent = () => (
    <>
      <div style={{
        height: 48, margin: 16, borderRadius: 8, textAlign: 'center',
        color: '#fff', lineHeight: '48px', fontWeight: 700, fontSize: 18,
        backgroundColor: '#0d436fff'
      }}>
        {collapsed && screens.md ? 'A' : 'Aezop Admin'}
      </div>

      <Menu
        theme="light"
        mode="inline"
        selectedKeys={[selectedKey]}
        onClick={handleMenuClick}
        style={{
          borderRight: 0,
          backgroundColor: '#77c4edff',
          height: '100%',
        }}
        items={menuItems}
      />
    </>
  );

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#f0f5ff' }}>
      {screens.md && (
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          width={220}
          style={{
            overflow: 'auto', height: '100vh', position: 'fixed',
            left: 0, background: '#e6f7ff', borderRight: '1px solid #91d5ff'
          }}
        >
          <SidebarContent />
        </Sider>
      )}

      <Layout className="site-layout" style={{ marginLeft: getMarginLeft(), transition: 'margin-left 0.2s' }}>
        <HeaderComponent 
          mobileMenuItems={menuItems}
          onMobileMenuItemClick={handleMenuClick}
        />

        <Content style={{ margin: '16px', overflow: 'initial' }}>
          <Card style={{
            padding: 16, minHeight: 'calc(100vh - 88px)',
            borderRadius: 12, boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
            backgroundColor: '#ffffff'
          }}>
            {renderContent()}
          </Card>
        </Content>
      </Layout>
    </Layout>
  );
}

export default AezopAdminLayout;