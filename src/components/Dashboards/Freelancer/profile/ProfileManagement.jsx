import React, { useEffect, useState } from 'react';
import { message, Layout, Row, Col, Card, Skeleton, Space, Divider } from 'antd';
import { fetchUser } from '../../../../services/api';
import FreelancerProfile from './FreelancerProfile';

// Re-usable Skeleton Loader for the profile page.
// This is the same component used in FreelancerProfile.
const FreelancerProfileSkeleton = () => (
    <Layout style={{ background: '#f8f9fa' }}>
      <Layout.Content style={{ padding: '24px 0' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
          <Row gutter={[24, 24]}>
            <Col xs={24} lg={17}>
              <Card>
                <Row gutter={[24, 24]} align="middle">
                  <Col xs={24} sm={6} style={{ textAlign: 'center' }}>
                    <Skeleton.Avatar active size={128} shape="circle" />
                  </Col>
                  <Col xs={24} sm={18}>
                    <Skeleton active title={{ width: '60%' }} paragraph={{ rows: 2, width: ['80%', '50%'] }} />
                  </Col>
                </Row>
                <Divider />
                <Skeleton active paragraph={{ rows: 1 }} />
              </Card>
              <Card style={{ marginTop: 24 }}>
                <Skeleton active paragraph={{ rows: 8 }} />
              </Card>
            </Col>
            <Col xs={24} lg={7}>
              <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <Card>
                  <Skeleton active paragraph={{ rows: 2 }} />
                </Card>
                <Card>
                  <Skeleton active paragraph={{ rows: 3 }} />
                </Card>
                <Card>
                  <Skeleton active paragraph={{ rows: 4 }} />
                </Card>
              </Space>
            </Col>
          </Row>
        </div>
      </Layout.Content>
    </Layout>
  );


const ProfileManagement = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const userData = await fetchUser();
        setCurrentUser(userData?.user || null);
      } catch (error) {
        setError(`Failed to fetch user data: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (error) {
      messageApi.error(error);
    }
  }, [error, messageApi]);

  // Render the skeleton loader while fetching the current user
  if (loading) {
    return <FreelancerProfileSkeleton />;
  }

  if (error || !currentUser) {
    return (
        <div style={{ padding: '50px', textAlign: 'center' }}>
            <h2>Could Not Load Profile</h2>
            <p>{error || 'Please log in to view your profile.'}</p>
        </div>
    );
  }

  return (
    <>
      {contextHolder}
      {/* 
        The FreelancerProfile component will manage its own loading state internally,
        showing the same skeleton, which results in a smooth, flicker-free transition.
      */}
      <FreelancerProfile userId={currentUser.id} />
    </>
  );
};

export default ProfileManagement;