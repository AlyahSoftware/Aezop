// src/components/Dashboards/Freelancer/Gigs/GigPreviewModal.jsx
import React from 'react';
import { Modal, Typography, Card, Tag, Divider, List, Avatar } from 'antd';
import { DollarOutlined, ClockCircleOutlined } from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

const GigPreviewModal = ({ visible, onCancel, formValues }) => {
  return (
    <Modal
      title="Gig Preview"
      visible={visible}
      onCancel={onCancel}
      width={800}
      footer={null}
    >
      <Card>
        <Title level={3}>{formValues?.title || 'Your Gig Title'}</Title>
        
        <div className="mb-4">
          <Tag color="blue">{formValues?.category_id || 'Category'}</Tag>
          <Tag>{formValues?.subcategory_id || 'Subcategory'}</Tag>
        </div>

        <Divider orientation="left">Description</Divider>
        <Paragraph>
          {formValues?.description || 'Your gig description will appear here'}
        </Paragraph>

        {formValues?.packages && (
          <>
            <Divider orientation="left">Pricing Packages</Divider>
            <div className="pricing-packages">
              {formValues.packages.map((pkg, index) => (
                <Card key={index} className="mb-3">
                  <Title level={4}>{pkg.name || 'Package Name'}</Title>
                  <Paragraph>{pkg.description || 'Package description'}</Paragraph>
                  <div className="flex gap-4">
                    <Text strong>
                      <DollarOutlined /> ${pkg.price || '0'}
                    </Text>
                    <Text>
                      <ClockCircleOutlined /> {pkg.delivery_days || '0'} days delivery
                    </Text>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}

        {formValues?.requirements?.length > 0 && (
          <>
            <Divider orientation="left">Client Requirements</Divider>
            <List
              dataSource={formValues.requirements}
              renderItem={(item) => (
                <List.Item>
                  <Text>{item.question}</Text> ({item.type})
                </List.Item>
              )}
            />
          </>
        )}
      </Card>
    </Modal>
  );
};

export default GigPreviewModal;