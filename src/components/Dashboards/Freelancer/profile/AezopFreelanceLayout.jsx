/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Layout, Menu, Card, Grid, Tooltip, Space, Badge } from 'antd';
import {
  AppstoreOutlined,
  DollarOutlined,
  HddOutlined,
  MessageOutlined,
  CreditCardOutlined,
  ShoppingOutlined,
  CrownOutlined

} from '@ant-design/icons';
import { Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
import HeaderComponent from '../../../Header';
import { fetchUser, getChats, fetchMaintenanceStatus } from '../../../../services/api';
import axios from 'axios';
import UnderMaintenance from '../../../pages/UnderMaintenance';
import { useSettings } from '../../../../context/SettingsProvider';

const { Sider, Content } = Layout;
const { useBreakpoint } = Grid;

const AezopFreelanceLayout = () => {
  const { payment } = useSettings();
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadProposalNotifications, setUnreadProposalNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const screens = useBreakpoint();
  const location = useLocation();
  const navigate = useNavigate();

  const isRootPath = location.pathname === '/aezop-freelancer' || location.pathname === '/aezop-freelancer/';

  const getAuthHeaders = () => {
    const authToken = localStorage.getItem('authToken');
    return {
      'Accept': 'application/json',
      ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {}),
    };
  };

  useEffect(() => {
    const getUserAndData = async () => {
      try {
        const [userData, notificationsResponse, chatsResponse, maintenanceStatus] = await Promise.all([
          fetchUser().catch(err => { throw err; }),
          axios.get('/api/notifications', { headers: getAuthHeaders() }).catch(err => { throw err; }),
          getChats().catch(err => { throw err; }),
          fetchMaintenanceStatus().catch(err => { throw err; }),
        ]);
        setUser(userData?.user || null);
        const notifications = notificationsResponse.data.data || [];
        setUnreadProposalNotifications(notifications.filter(n => !n.read && n.type === 'proposal_update').length);
        setUnreadMessages(chatsResponse.chats.reduce((sum, chat) => sum + (chat.unread_count || 0), 0));
        setMaintenanceMode(maintenanceStatus);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    getUserAndData();

    const interval = setInterval(async () => {
      try {
        const [notificationsResponse, chatsResponse] = await Promise.all([
          axios.get('/api/notifications', { headers: getAuthHeaders() }),
          getChats(),
        ]);
        setUnreadProposalNotifications(notificationsResponse.data.data.filter(n => !n.read && n.type === 'proposal_update').length);
        setUnreadMessages(chatsResponse.chats.reduce((sum, chat) => sum + (chat.unread_count || 0), 0));
      } catch (error) {
        console.error('Error polling data:', error);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  const getMarginLeft = () => {
    if (!screens.md) return 0;
    return collapsed ? 80 : 220;
  };

  const menuItems = [
    {
      key: '/aezop-freelancer/payment',
      icon: <DollarOutlined style={{ fontSize: "18px" }} />,
      disabled: !payment,
      label: <Tooltip title={payment ? "View Dashboard" : "Payment is disabled"}><Link to="/aezop-freelancer/payment">Dashboard</Link></Tooltip>
    },
    {
      key: '/aezop-freelancer/gigs',
      icon: <AppstoreOutlined style={{ fontSize: "18px" }} />,
      label: 'Gigs',
      children: [
        { key: '/aezop-freelancer/gigs/management', label: <Link to="/aezop-freelancer/gigs/management">Gig Management</Link> },
        { key: '/aezop-freelancer/gigs/ordered', label: <Link to="/aezop-freelancer/gigs/ordered">Ordered Gigs</Link> },
        { key: '/aezop-freelancer/gigs/completed', label: <Link to="/aezop-freelancer/gigs/completed">Completed Gigs</Link> },
      ]
    },
    {
      key: '/aezop-freelancer/jobs',
      icon: <HddOutlined style={{ fontSize: "18px" }} />,
      label: (
        <Space size={4}>
          <span>Jobs</span>
          {unreadProposalNotifications > 0 && <Badge count={unreadProposalNotifications} size="small" />}
        </Space>
      ),
      children: [
        {
          key: '/aezop-freelancer/proposals/accepted',
          label: (
            <Space size={4}>
              <Link to="/aezop-freelancer/proposals/accepted">Proposals</Link>
              {unreadProposalNotifications > 0 && <Badge count={unreadProposalNotifications} size="small" />}
            </Space>
          )
        },
      ]
    },
    {
      key: '/aezop-freelancer/messages',
      icon: <MessageOutlined style={{ fontSize: "18px" }} />,
      label: (
        <Space size={4}>
          <Link to="/aezop-freelancer/messages">Messages</Link>
          {unreadMessages > 0 && <Badge count={unreadMessages} size="small" />}
        </Space>
      )
    },
    {
      key: '/aezop-freelancer/credit-coins',
      icon: <CreditCardOutlined style={{ fontSize: "18px" }} />,
      disabled: !payment,
      label: <Tooltip title={payment ? "" : "Credit coin is disabled"}><Link to="/aezop-freelancer/credit-coins">Credit Coins</Link></Tooltip>
    },
    {
      key: '/aezop-freelancer/subscription',
      icon: <CrownOutlined style={{ fontSize: "18px" }} />,
      disabled: !payment,
      label: <Tooltip title={payment ? "" : "Subscription is disabled"}><Link to="/aezop-freelancer/subscription">Subscription</Link></Tooltip>
    },
    {
      key: '/aezop-freelancer/buy-coins',
      icon: <ShoppingOutlined style={{ fontSize: "18px" }} />,
      disabled: !payment,
      label: <Tooltip title={payment ? "" : "Buy coin is disabled"}><Link to="/aezop-freelancer/buy-coins">Buy Coins</Link></Tooltip>
    },
  ];

  const SidebarContent = () => (
    <>
      <div style={{
        height: 48, margin: 16, borderRadius: 8, textAlign: 'center',
        color: '#fff', lineHeight: '48px', fontWeight: 700, fontSize: 18,
        backgroundColor: '#0d436fff'
      }}>
        {collapsed && screens.md ? 'F' : 'Aezop Freelancer'}
      </div>
      <Menu
        theme="light"
        mode="inline"
        selectedKeys={[location.pathname]}
        onClick={handleMenuClick}
        style={{
          borderRight: 0,
          backgroundColor: '#77c4edff',
          height: '100%',
          padding: '8px',
          flex: 1
        }}
        items={menuItems}
      />
      <div style={{ padding: "16px", borderTop: "1px solid rgba(255, 255, 255, 0.1)", color: "rgba(255, 255, 255, 0.6)", fontSize: "12px", textAlign: "center" }}>
        {(!collapsed || !screens.md) && <div>© 2025 Aezop Freelance</div>}
      </div>
    </>
  );

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>;
  if (user && user.is_active === 0) return <div>Account Deactivated</div>;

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
            left: 0, background: '#e6f7ff', borderRight: '1px solid #91d5ff',
            boxShadow: '2px 0 10px rgba(0, 0, 0, 0.1)'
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
            {isRootPath && <Navigate to="/aezop-freelancer/payment" replace />}
            <Outlet />
          </Card>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AezopFreelanceLayout;