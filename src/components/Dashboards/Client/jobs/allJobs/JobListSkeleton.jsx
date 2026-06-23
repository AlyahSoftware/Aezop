import React from 'react';
import { List, Card, Skeleton, Space, Divider } from 'antd';

const JobCardSkeleton = () => (
  <Card className="w-full shadow-sm rounded-lg border border-gray-200" bodyStyle={{ padding: '16px' }}>
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <div className="flex justify-between items-start">
        <Skeleton.Input style={{ width: 120, height: 20 }} active />
        <Space>
          <Skeleton.Button shape="circle" active size="default" />
          <Skeleton.Button shape="circle" active size="default" />
        </Space>
      </div>
      <Skeleton.Input style={{ width: '80%', height: 28, marginTop: '8px' }} active />
      <Skeleton.Input style={{ width: '60%', height: 20 }} active />
      <Skeleton paragraph={{ rows: 3 }} active />
      <div className="flex flex-wrap gap-2">
        <Skeleton.Button style={{ width: 60, height: 22, borderRadius: '9999px' }} active />
        <Skeleton.Button style={{ width: 80, height: 22, borderRadius: '9999px' }} active />
        <Skeleton.Button style={{ width: 70, height: 22, borderRadius: '9999px' }} active />
      </div>
      <Divider className="my-1" />
      <Skeleton paragraph={{ rows: 2, width: ['40%', '70%'] }} active />
    </Space>
  </Card>
);

const JobListSkeleton = ({ count = 5 }) => {
  return (
    <List
      itemLayout="vertical"
      size="large"
      dataSource={Array.from({ length: count }, (_, i) => i)}
      renderItem={(item) => (
        <List.Item className="p-0 mb-4 border-0" key={item}>
          <JobCardSkeleton />
        </List.Item>
      )}
    />
  );
};

export default JobListSkeleton;