
import React, { useState } from 'react';
import { Layout, Menu } from 'antd';
import { UserOutlined, DesktopOutlined } from '@ant-design/icons';
import { Link, useLocation } from 'react-router-dom';

const { Sider } = Layout;

const AdminSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <Sider collapsible collapsed={collapsed} onCollapse={(value) => setCollapsed(value)}>
      <div className="logo" style={{ height: '32px', margin: '16px', background: 'rgba(255, 255, 255, 0.2)' }} />
      <Menu theme="dark" selectedKeys={[location.pathname]} mode="inline">
        <Menu.Item key="/aezop-admin" icon={<DesktopOutlined />}>
          <Link to="/aezop-admin">Dashboard</Link>
        </Menu.Item>
        <Menu.Item key="/aezop-admin/freelancer-profiles" icon={<UserOutlined />}>
          <Link to="/aezop-admin/freelancer-profiles">Freelancer Profiles</Link>
        </Menu.Item>
      </Menu>
    </Sider>
  );
};

export default AdminSidebar;