/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import { Layout, Menu, Grid, Spin, Card } from "antd";
import {
  UserOutlined,
  FileDoneOutlined,
  ProfileOutlined,
  MessageOutlined,
  ShoppingOutlined,
  CheckCircleOutlined,
  UnorderedListOutlined,
  CrownOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { fetchUser, fetchMaintenanceStatus } from "../../../services/api";
import HeaderComponent from "../../Header";
import MyJobs from "../Client/jobs/MyJobs";
import AllJobs from "../Client/jobs/allJobs/AllJobs";
import GigManagement from "./Gigs/GigManagement";
import OrderGigs from "./Gigs/OrderGigs";
import Messages from "../../Message";
import WelcomeLandingPage from "./WelcomeLandingPage";
import ClientPackages from "../../packages/ClientPackages";
import ClientHiredJobs from "./jobs/ClientHiredJob";
import UnderMaintenance from "../../../components/pages/UnderMaintenance";

const { Sider, Content } = Layout;
const { useBreakpoint } = Grid;

const AezopClientLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const screens = useBreakpoint();

  const pathParts = location.pathname.split("/");
  const activeMenu = pathParts[pathParts.length - 1] || "dashboard";

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [userData, maintenanceStatus] = await Promise.all([
          fetchUser(),
          fetchMaintenanceStatus(),
        ]);
        setCurrentUser(userData?.user || null);
        
      } catch (e) {
        console.error("Failed to fetch data:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getMarginLeft = () => {
    if (!screens.md) return 0;
    return collapsed ? 80 : 220;
  };

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center p-10">
          <Spin size="large" />
        </div>
      );
    }
   
    switch (activeMenu) {
      case "dashboard":
        return <WelcomeLandingPage currentUser={currentUser} navigate={navigate} />;
      case "profile":
        return currentUser ? <Outlet context={{ userId: currentUser.id.toString() }} /> : <div>No user data</div>;
      case "jobs":
        return <MyJobs />;
      case "hired-jobs":
        return <ClientHiredJobs />;
      case "all-jobs":
        return <AllJobs />;
      case "messages":
        return <Messages />;
      case "gig-management":
        return <GigManagement />;
      case "order-gig":
        return <OrderGigs />;
      case "completed-gig":
        return <div>Completed Gig Content</div>;
      case "subscription":
        return <ClientPackages />;
      default:
        return <WelcomeLandingPage currentUser={currentUser} navigate={navigate} />;
    }
  };

  const menuItems = [
    { key: "/aezop-client", icon: <UserOutlined />, label: "Dashboard" },
    { key: "/aezop-client/profile", icon: <ProfileOutlined />, label: "Profile" },
    {
      key: "jobs", icon: <ShoppingOutlined />, label: "Jobs", children: [
        { key: "/aezop-client/jobs", icon: <FileDoneOutlined />, label: "My Jobs" },
        { key: "/aezop-client/hired-jobs", icon: <UnorderedListOutlined />, label: "Hired Jobs" },
      ],
    },
    { key: "/aezop-client/all-jobs", icon: <FileDoneOutlined />, label: "Jobs on Aezop" },
    { key: "/aezop-client/messages", icon: <MessageOutlined />, label: "Messages" },
    { key: "/aezop-client/subscription", icon: <CrownOutlined />, label: "Subscription" },
    {
      key: "gig", icon: <ShoppingOutlined />, label: "Gig", children: [
        { key: "/aezop-client/gig-management", icon: <ShoppingOutlined />, label: "Gig Management" },
        { key: "/aezop-client/order-gig", icon: <UnorderedListOutlined />, label: "Order Gig" },
        { key: "/aezop-client/completed-gig", icon: <CheckCircleOutlined />, label: "Completed Gig" },
      ],
    },
  ];

  const SidebarContent = () => (
    <>
      <div style={{
        height: 48, margin: 16, borderRadius: 8, textAlign: 'center',
        color: '#fff', lineHeight: '48px', fontWeight: 700, fontSize: 18,
        backgroundColor: '#0d436fff'
      }}>
        {collapsed && screens.md ? 'A' : 'Aezop'}
      </div>
      <Menu
        theme="light"
        mode="inline"
        selectedKeys={[location.pathname]}
        onClick={handleMenuClick}
        items={menuItems}
       
        style={{
          borderRight: 0,
          backgroundColor: '#77c4edff',
          height: '100%',
        }}
      />
    </>
  );

  return (
    <Layout style={{ minHeight: "100vh", backgroundColor: '#f0f5ff' }}>
      {screens.md && (
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          width={220}
          collapsedWidth={80}
          style={{
            overflow: "auto",
            height: "100vh",
            position: "fixed",
            left: 0,
            zIndex: 1000,
            background: '#e6f7ff',
            borderRight: '1px solid #91d5ff'
          }}
        >
          <SidebarContent />
        </Sider>
      )}

      <Layout
        className="site-layout"
        style={{
          marginLeft: getMarginLeft(),
          transition: "margin-left 0.2s",
        }}
      >
        <HeaderComponent 
          mobileMenuItems={menuItems}
          onMobileMenuItemClick={handleMenuClick}
        />

        <Content style={{ margin: '16px', overflow: 'initial' }}>
          <Card style={{
            padding: 16,
            minHeight: 'calc(100vh - 88px)',
            borderRadius: 12,
            boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
            backgroundColor: '#ffffff'
          }}>
            {renderContent()}
          </Card>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AezopClientLayout;