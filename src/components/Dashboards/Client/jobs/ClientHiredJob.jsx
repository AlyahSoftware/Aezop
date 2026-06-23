/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import {
  Spin,
  Pagination,
  Card,
  Typography,
  Button,
  Tag,
  Empty,
  Space,
  Divider,
  Row,
  Col,
  message,
} from "antd";
import {
  DownloadOutlined,
  UserOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  LinkOutlined,
  WalletOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import {
  fetchClientHiredJobs,
  updateHiredJobStatus,
  fetchEscrowWallets,
  requestRefund,
} from "../../../../services/api";
import DisputeForm from '../../../pages/DisputeForm';

const { Title, Text, Link } = Typography;

const statusColors = {
  working: "blue",
  delivered: "orange",
  revision: "red",
  client_accepted: "green",
  cancelled: "grey",
};

const ClientHiredJobs = () => {
  const [hiredJobs, setHiredJobs] = useState([]);
  const [escrowWallets, setEscrowWallets] = useState({});
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [disputeModalVisible, setDisputeModalVisible] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [messageApi, contextHolder] = message.useMessage();

  const loadData = async () => {
    setLoading(true);
    try {
      const jobsResponse = await fetchClientHiredJobs(currentPage);
      setHiredJobs(jobsResponse.data || []);
      setTotalPages(jobsResponse.last_page || 1);

      const walletsResponse = await fetchEscrowWallets();
      const walletsMap = (walletsResponse.data || []).reduce((acc, wallet) => ({
        ...acc,
        [wallet.job_id]: wallet,
      }), {});
      setEscrowWallets(walletsMap);
    } catch (error) {
      messageApi.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentPage]);

  const handlePageChange = (page) => setCurrentPage(page);

  const handleStatusChange = async (jobId, status) => {
    setLoading(true);
    try {
      await updateHiredJobStatus(jobId, status);
      messageApi.success(`Job status updated to ${status}`);
      await loadData();
    } catch (error) {
      messageApi.error(error.response?.data?.message || 'Failed to update job status');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestRefund = async (jobId) => {
    setLoading(true);
    try {
      await requestRefund(jobId, { reason: 'Client requested refund' });
      messageApi.success('Refund requested successfully, pending admin approval');
      await loadData();
    } catch (error) {
      messageApi.error(error.response?.data?.message || 'Failed to request refund');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      {contextHolder}
      <Title level={2} className="!mb-6 text-center">
        My Hired Jobs
      </Title>

      {loading ? (
        <div className="flex justify-center py-20">
          <Spin size="large" />
        </div>
      ) : hiredJobs.length === 0 ? (
        <Empty description="No hired jobs found" className="my-10" imageStyle={{ height: 120 }} />
      ) : (
        <>
          <Row gutter={[16, 16]}>
            {hiredJobs.map((hiredJob) => (
              <Col
                key={hiredJob.id}
                xs={24}
                sm={12}
                md={12}
                lg={12}
                xl={12}
                xxl={12}
              >
                <Card
                  className="rounded-2xl shadow-md hover:shadow-lg transition-all h-full"
                  title={
                    <Space direction="vertical" size={2}>
                      <Text strong className="text-lg">
                        {hiredJob?.job?.title}
                      </Text>
                      <Tag
                        color={statusColors[hiredJob.status] || "default"}
                        className="self-start"
                      >
                        {String(hiredJob.status || "")
                          .replace("_", " ")
                          .toUpperCase()}
                      </Tag>
                    </Space>
                  }
                >
                  <Space direction="vertical" size="small" className="w-full">
                    <Text>
                      <UserOutlined className="mr-1 text-gray-500" />{" "}
                      <strong>Freelancer:</strong> {hiredJob?.freelancer?.name}
                    </Text>
                    <Text>
                      <ClockCircleOutlined className="mr-1 text-gray-500" />{" "}
                      <strong>Started:</strong>{" "}
                      {hiredJob.started_at
                        ? new Date(hiredJob.started_at).toLocaleDateString()
                        : "Not started"}
                    </Text>
                    <Text>
                      <CheckCircleOutlined className="mr-1 text-gray-500" />{" "}
                      <strong>Delivered:</strong>{" "}
                      {hiredJob.delivered_at
                        ? new Date(hiredJob.delivered_at).toLocaleDateString()
                        : "Not delivered"}
                    </Text>
                   {/**
                    *  <Text>
                      <WalletOutlined className="mr-1 text-gray-500" />{" "}
                      <strong>Available Balance:</strong>{" "}
                      {escrowWallets[hiredJob.job_id]
                        ? `$${parseFloat(escrowWallets[hiredJob.job_id].available_balance).toFixed(2)}`
                        : "$0.00"}
                    </Text>
                    */}
                    {hiredJob.files?.length > 0 && (
                      <div className="mt-3">
                        <Divider orientation="left" plain>
                          Files
                        </Divider>
                        <Space direction="vertical" size="small">
                          {hiredJob.files.map((file, index) => (
                            <Button
                              key={`${hiredJob.id}-file-${index}`}
                              type="link"
                              href={file}
                              target="_blank"
                              download
                              icon={<DownloadOutlined />}
                              className="p-0 h-auto text-left"
                            >
                              {file.split("/").pop()}
                            </Button>
                          ))}
                        </Space>
                      </div>
                    )}
                    {hiredJob.link && (
                      <p className="mt-2 break-all">
                        <LinkOutlined className="mr-1 text-gray-500" />
                        <strong>Link:</strong>{" "}
                        <Link href={hiredJob.link} target="_blank">
                          {hiredJob.link}
                        </Link>
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {hiredJob.status === "delivered" && (
                        <>
                          <Button
                            type="primary"
                            onClick={() =>
                              handleStatusChange(hiredJob.job_id, "client_accepted")
                            }
                            disabled={loading}
                          >
                            Accept
                          </Button>
                          <Button
                            type="default"
                            danger
                            onClick={() =>
                              handleStatusChange(hiredJob.job_id, "revision")
                            }
                            disabled={loading}
                          >
                            Request Revision
                          </Button>
                        </>
                      )}
                      {['working', 'delivered', 'revision'].includes(hiredJob.status) && (
                        <Button
                          type="default"
                          icon={<ExclamationCircleOutlined />}
                          onClick={() => {
                            setSelectedJobId(hiredJob.job_id);
                            setDisputeModalVisible(true);
                          }}
                          disabled={loading}
                        >
                          Raise Dispute
                        </Button>
                      )}
                      {['ordered', 'working'].includes(hiredJob.status) && (
                        <Button
                          type="default"
                          danger
                          onClick={() => handleRequestRefund(hiredJob.job_id)}
                          disabled={loading}
                        >
                          Request Refund
                        </Button>
                      )}
                    </div>
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
          <div className="flex justify-center mt-8">
            <Pagination
              current={currentPage}
              total={(totalPages || 1) * 10}
              pageSize={10}
              onChange={handlePageChange}
              showSizeChanger={false}
            />
          </div>
        </>
      )}
      <DisputeForm
        visible={disputeModalVisible}
        onCancel={() => {
          setDisputeModalVisible(false);
          setSelectedJobId(null);
        }}
        jobId={selectedJobId}
        messageApi={messageApi}
      />
    </div>
  );
};

export default ClientHiredJobs;