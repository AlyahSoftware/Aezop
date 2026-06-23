/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Table, Typography, Space, Card, Descriptions, Empty, Spin, Row, Col } from 'antd';
import { Link } from 'react-router-dom';
import moment from 'moment';
import { fetchCoinCredits } from '../../services/api';

const { Title, Text } = Typography;

// Component for MOBILE coin credits view (freelancers only)
const renderMobileCoinCredits = (credits, loading) => (
  <div style={{ marginTop: 16 }}>
    <Title level={5}>Coin Credits</Title>
    {loading ? (
      <Spin tip="Loading coin credits..." />
    ) : credits.length > 0 ? (
      credits.map(credit => (
        <Card key={credit.id} style={{ marginBottom: 12, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} bodyStyle={{ padding: '0px' }}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Descriptions column={1} size="small" labelStyle={{ fontWeight: '600' }}>
              <Descriptions.Item label="Credit ID">{credit.id}</Descriptions.Item>
              <Descriptions.Item label="Job">
                <Link to={`/jobs/${credit.job_id}`} className="text-blue-600 hover:underline">
                  {credit.job_title || `ID: ${credit.job_id}`}
                </Link>
              </Descriptions.Item>
              <Descriptions.Item label="Credit Amount">{credit.credit_amount} coins</Descriptions.Item>
              <Descriptions.Item label="Price in ETB">{credit.price_in_etb} ETB</Descriptions.Item>
              <Descriptions.Item label="Settled">{credit.settled ? 'Yes' : 'No'}</Descriptions.Item>
              <Descriptions.Item label="Credited On">{moment(credit.created_at).format('MMM D, YYYY')}</Descriptions.Item>
            </Descriptions>
          </Space>
        </Card>
      ))
    ) : (
      <Empty description="No coin credits found." />
    )}
  </div>
);

const CoinCredit = ({ isMobile }) => {
  const [credits, setCredits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const response = await fetchCoinCredits();
        setCredits(response.data || []);
        setIsAdmin(response.is_admin || false);
      } catch (error) {
        // Error handling managed by fetchCoinCredits
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Columns for DESKTOP coin credits table (freelancers) or all credits (admins)
  const creditColumns = isAdmin
    ? [
        { title: 'Credit ID', dataIndex: 'id', key: 'id', width: '10%' },
        { title: 'Freelancer', dataIndex: 'freelancer_name', key: 'freelancer_name', render: (name, record) => name || `ID: ${record.user_id}`, width: '20%' },
        {
          title: 'Job',
          dataIndex: 'job_title',
          key: 'job_title',
          render: (title, record) => (
            <Link to={`/jobs/${record.job_id}`} className="text-blue-600 hover:underline">
              {title || `ID: ${record.job_id}`}
            </Link>
          ),
          width: '20%',
        },
        { title: 'Credit Amount', dataIndex: 'credit_amount', key: 'credit_amount', render: amount => `${amount} coins`, width: '15%' },
        { title: 'Price in ETB', dataIndex: 'price_in_etb', key: 'price_in_etb', render: amount => `${amount} ETB`, width: '15%' },
        { title: 'Settled', dataIndex: 'settled', key: 'settled', render: settled => settled ? 'Yes' : 'No', width: '10%' },
        {
          title: 'Credited On',
          dataIndex: 'created_at',
          key: 'created_at',
          render: date => moment(date).format('MMM D, YYYY'),
          width: '20%',
        },
      ]
    : [
        { title: 'Credit ID', dataIndex: 'id', key: 'id', width: '10%' },
        {
          title: 'Job',
          dataIndex: 'job_title',
          key: 'job_title',
          render: (title, record) => (
            <Link to={`/jobs/${record.job_id}`} className="text-blue-600 hover:underline">
              {title || `ID: ${record.job_id}`}
            </Link>
          ),
          width: '25%',
        },
        { title: 'Credit Amount', dataIndex: 'credit_amount', key: 'credit_amount', render: amount => `${amount} coins`, width: '15%' },
        { title: 'Price in ETB', dataIndex: 'price_in_etb', key: 'price_in_etb', render: amount => `${amount} ETB`, width: '15%' },
        { title: 'Settled', dataIndex: 'settled', key: 'settled', render: settled => settled ? 'Yes' : 'No', width: '15%' },
        {
          title: 'Credited On',
          dataIndex: 'created_at',
          key: 'created_at',
          render: date => moment(date).format('MMM D, YYYY'),
          width: '20%',
        },
      ];

  return (
    <div style={{ background: 'rgb(240, 242, 245)', minHeight: '100vh', padding: '0px' }}>
      <Row justify="center">
        <Col xs={24} sm={22} md={20} lg={16} xl={12}>
          <Card style={{ borderRadius: '8px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)', border: 'none' }} bodyStyle={{ padding: isMobile ? '0px' : '24px' }}>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <Title level={2} style={{ marginBottom: '8px' }}>
                {isAdmin ? 'All Coin Credits' : 'Your Coin Credits'}
              </Title>
              <Text type="secondary">
                {isAdmin ? 'View all coin credits issued to freelancers.' : 'View all coins credited for your proposal submissions.'}
              </Text>
            </div>
            <Spin spinning={loading} tip="Loading coin credits...">
              {isAdmin ? (
                credits.length > 0 ? (
                  <Table
                    columns={creditColumns}
                    dataSource={credits}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    size="small"
                    style={{ margin: '0 16px' }}
                  />
                ) : (
                  <Empty description="No coin credits found." style={{ margin: '16px' }} />
                )
              ) : isMobile ? (
                renderMobileCoinCredits(credits, loading)
              ) : (
                credits.length > 0 ? (
                  <Table
                    columns={creditColumns}
                    dataSource={credits}
                    rowKey="id"
                    pagination={false}
                    size="small"
                    style={{ margin: '0 16px' }}
                  />
                ) : (
                  <Empty description="No coin credits found." style={{ margin: '16px' }} />
                )
              )}
            </Spin>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CoinCredit;