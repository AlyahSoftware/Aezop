import React from 'react';
import {
  Modal, Spin, Row, Col, Image, Typography, Collapse, Tag, List, Divider,
  Space, Button, Card, Tabs
} from 'antd';
import {
  EditOutlined, FileTextOutlined, QuestionCircleOutlined, VideoCameraOutlined,
  LinkOutlined, CheckCircleOutlined, DollarCircleOutlined, ClockCircleOutlined,
  SyncOutlined, PauseOutlined, CloseCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Link } = Typography;
const { Panel } = Collapse;

const GigDetailModal = ({
  visible,
  onCancel,
  gig,
  loading,
  onEdit,
  screens = {} // ✅ default empty object to prevent undefined error
}) => {
  const getStatusTag = (status) => {
    const statusMap = {
      active: { color: 'success', icon: <CheckCircleOutlined />, text: 'Published' },
      paused: { color: 'warning', icon: <PauseOutlined />, text: 'Paused' },
      draft: { color: 'default', icon: <EditOutlined />, text: 'Draft' },
    };
    const { color, icon, text } =
      statusMap[status] ||
      {
        color: 'default',
        icon: <SyncOutlined />,
        text: status?.charAt(0).toUpperCase() + status?.slice(1),
      };
    return (
      <Tag color={color} icon={icon}>
        {text}
      </Tag>
    );
  };

  const getAcceptanceStatusTag = (status) => {
    const statusMap = {
      accepted: { color: 'success', icon: <CheckCircleOutlined />, text: 'Accepted' },
      pending: { color: 'gold', icon: <ClockCircleOutlined />, text: 'Pending' },
      rejected: { color: 'error', icon: <CloseCircleOutlined />, text: 'Rejected' },
    };
    const { color, icon, text } =
      statusMap[status] || { color: 'default', icon: <SyncOutlined />, text: 'Unknown' };
    return (
      <Tag color={color} icon={icon}>
        {text}
      </Tag>
    );
  };

  if (!gig) return null;

  const modalTitle = (
    <Title level={4} style={{ margin: 0, paddingRight: 30 }} ellipsis={{ tooltip: gig.title }}>
      {gig.title}
    </Title>
  );

  const basicFeatures = [...new Set((gig.basic_descriptions || []).filter(Boolean))];
  const standardFeatures = [
    ...new Set([...(gig.basic_descriptions || []), ...(gig.standard_descriptions || [])].filter(Boolean)),
  ];
  const premiumFeatures = [
    ...new Set(
      [
        ...(gig.basic_descriptions || []),
        ...(gig.standard_descriptions || []),
        ...(gig.premium_descriptions || []),
      ].filter(Boolean)
    ),
  ];

  const packagesData = [
    {
      key: '1',
      title: 'Basic',
      price: gig.basic_price,
      delivery: gig.basic_delivery_time,
      revisions: gig.basic_revisions,
      features: basicFeatures,
    },
    {
      key: '2',
      title: 'Standard',
      price: gig.standard_price,
      delivery: gig.standard_delivery_time,
      revisions: gig.standard_revisions,
      features: standardFeatures,
    },
    {
      key: '3',
      title: 'Premium',
      price: gig.premium_price,
      delivery: gig.premium_delivery_time,
      revisions: gig.premium_revisions,
      features: premiumFeatures,
    },
  ];

  return (
    <Modal
      title={modalTitle}
      open={visible}
      onCancel={onCancel}
      width={screens?.lg ? '80vw' : '95vw'} // ✅ safe access
      destroyOnClose
      bodyStyle={{ paddingTop: 16 }}
      footer={
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
            width: '100%',
          }}
        >
          <Button key="close" onClick={onCancel}>
            Close
          </Button>
          <Button key="edit" type="primary" icon={<EditOutlined />} onClick={() => onEdit(gig)}>
            Edit Gig
          </Button>
        </div>
      }
    >
      {loading ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '400px',
          }}
        >
          <Spin size="large" />
        </div>
      ) : (
        <Row gutter={[32, 24]}>
          <Col xs={24} lg={12}>
            <div style={{ position: 'relative' }}>
              <Image
                width="100%"
                style={{ aspectRatio: '4 / 3', borderRadius: '8px', objectFit: 'cover' }}
                src={gig.featured_image || 'https://via.placeholder.com/800x600?text=No+Image'}
                alt={gig.title}
              />
              <div style={{ position: 'absolute', top: 12, left: 12 }}>
                {getAcceptanceStatusTag(gig.acceptance_status)}
              </div>
            </div>

            {gig.video_link && (
              <div style={{ marginTop: 24 }}>
                <Title level={5}>
                  <Space>
                    <VideoCameraOutlined /> Video / External Link
                  </Space>
                </Title>
                <Link href={gig.video_link} target="_blank" rel="noopener noreferrer" ellipsis>
                  <Space>
                    <LinkOutlined />
                    {gig.video_link}
                  </Space>
                </Link>
              </div>
            )}

            <Collapse ghost style={{ marginTop: 24 }}>
              <Panel
                header={
                  <Space>
                    <FileTextOutlined /> <Text strong>Description</Text>
                  </Space>
                }
                key="1"
              >
                <Text style={{ whiteSpace: 'pre-wrap' }}>{gig.description}</Text>
              </Panel>

              {gig.requirements && gig.requirements.length > 0 && (
                <Panel
                  header={
                    <Space>
                      <EditOutlined /> <Text strong>Essential Guidelines</Text>
                    </Space>
                  }
                  key="2"
                >
                  <List
                    size="small"
                    dataSource={gig.requirements}
                    renderItem={(req) => (
                      <List.Item>
                        <Tag>{req.type}</Tag> {req.question}
                      </List.Item>
                    )}
                  />
                </Panel>
              )}

              {gig.faqs && gig.faqs.length > 0 && (
                <Panel
                  header={
                    <Space>
                      <QuestionCircleOutlined /> <Text strong>Frequently Asked Questions</Text>
                    </Space>
                  }
                  key="3"
                >
                  {gig.faqs.map((faq, index) => (
                    <div key={index}>
                      <Text strong>{faq.question}</Text>
                      <br />
                      <Text type="secondary">{faq.answer}</Text>
                      {index < gig.faqs.length - 1 && <Divider style={{ margin: '12px 0' }} />}
                    </div>
                  ))}
                </Panel>
              )}
            </Collapse>
          </Col>

          <Col xs={24} lg={12}>
            <div style={{ marginBottom: 16 }}>{getStatusTag(gig.status)}</div>

            <Card size="small" bordered={false} style={{ background: '#fafafa', marginBottom: 24 }}>
              <Row gutter={[16, 8]}>
                <Col span={24}>
                  <Text strong style={{ marginRight: 8 }}>
                    Category:
                  </Text>{' '}
                  <Tag color="blue">{gig.category?.name || 'N/A'}</Tag>
                </Col>
                <Col span={24}>
                  <Text strong style={{ marginRight: 8 }}>
                    Subcategory:
                  </Text>{' '}
                  <Tag color="geekblue">{gig.subcategory?.name || 'N/A'}</Tag>
                </Col>
                <Col span={24}>
                  <Text strong style={{ marginRight: 8 }}>
                    Tags:
                  </Text>{' '}
                  <Space wrap>
                    {gig.tags?.map((tag) => (
                      <Tag key={tag.id}>{tag.name}</Tag>
                    ))}
                  </Space>
                </Col>
              </Row>
            </Card>

            <div>
              <Title level={5} style={{ marginTop: 24, marginBottom: 16 }}>
                Packages
              </Title>
              <Tabs defaultActiveKey="1" type="card">
                {packagesData.map((pkg) => (
                  <Tabs.TabPane tab={pkg.title} key={pkg.key} disabled={!pkg.price}>
                    <Card
                      bordered={false}
                      bodyStyle={{
                        padding: 16,
                        background: '#fafafa',
                        borderRadius: '0 0 8px 8px',
                      }}
                    >
                      <Row
                        gutter={[16, 16]}
                        align="middle"
                        justify="space-around"
                        style={{ textAlign: 'center', marginBottom: 24 }}
                      >
                        <Col xs={8} sm={8}>
                          <Space direction="vertical" size={0}>
                            <DollarCircleOutlined style={{ fontSize: 22, color: '#1677ff' }} />
                            <Text strong style={{ fontSize: '1.1em' }}>
                              ETB {pkg.price}
                            </Text>
                            <Text type="secondary" style={{ fontSize: '0.8em' }}>
                              Price
                            </Text>
                          </Space>
                        </Col>
                        <Col xs={8} sm={8}>
                          <Space direction="vertical" size={0}>
                            <ClockCircleOutlined style={{ fontSize: 22, color: '#faad14' }} />
                            <Text strong>{pkg.delivery}</Text>
                            <Text type="secondary" style={{ fontSize: '0.8em' }}>
                              Delivery
                            </Text>
                          </Space>
                        </Col>
                        <Col xs={8} sm={8}>
                          <Space direction="vertical" size={0}>
                            <SyncOutlined style={{ fontSize: 22, color: '#52c41a' }} />
                            <Text strong>{pkg.revisions ?? 'N/A'}</Text>
                            <Text type="secondary" style={{ fontSize: '0.8em' }}>
                              Revisions
                            </Text>
                          </Space>
                        </Col>
                      </Row>
                      <Divider plain>Features Included</Divider>
                      <List
                        size="small"
                        dataSource={(pkg.features || []).filter(Boolean)}
                        renderItem={(item) => (
                          <List.Item style={{ padding: '4px 0', border: 'none' }}>
                            <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                            {item}
                          </List.Item>
                        )}
                      />
                    </Card>
                  </Tabs.TabPane>
                ))}
              </Tabs>
            </div>
          </Col>
        </Row>
      )}
    </Modal>
  );
};

export default GigDetailModal;
