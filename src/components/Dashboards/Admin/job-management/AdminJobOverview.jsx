/* eslint-disable no-unused-vars */
import React from 'react';
import { Statistic, Row, Col } from 'antd';

const AdminJobOverview = ({ overview, isMobile }) => {
  return (
    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
      <Col xs={12} sm={6}>
        <Statistic title="Total Jobs" value={overview.totalJobs} />
      </Col>
      <Col xs={12} sm={6}>
        <Statistic title="Active Jobs" value={overview.activeJobs} />
      </Col>
      <Col xs={12} sm={6}>
        <Statistic title="Deactivated Jobs" value={overview.deactivatedJobs} />
      </Col>
      <Col xs={12} sm={6}>
        <Statistic title="Total Budget ($)" value={overview.totalBudget.toFixed(2)} />
      </Col>
      <Col xs={12} sm={6}>
        <Statistic title="Verified Funds" value={overview.verifiedFunds} />
      </Col>
      <Col xs={12} sm={6}>
        <Statistic title="Pending Funds" value={overview.pendingFunds} />
      </Col>
      <Col xs={12} sm={6}>
        <Statistic title="Rejected Funds" value={overview.rejectedFunds} />
      </Col>
    </Row>
  );
};

export default AdminJobOverview;