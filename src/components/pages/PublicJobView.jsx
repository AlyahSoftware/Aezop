import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Carousel,
  Skeleton,
  Alert,
  Card,
  Typography,
  Tag,
  Row,
  Col,
  message,
  Space,
  Rate,
  Badge,
  Button,
} from "antd";
import {
  EyeOutlined,
  CheckCircleFilled,
  EnvironmentOutlined,
  FireFilled,
  DollarOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { fetchAllJobs, publicClientInformation } from "../../services/api";

const { Title, Text, Paragraph } = Typography;

const PublicJobView = () => {
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [jobs, setJobs] = useState([]);
  const [clients, setClients] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const carouselRef = useRef(null);

  const JobCard = ({ job, client, onShowDetails }) => {
    const isPaymentVerified = client?.payment_status === "verified";
    const isFeatured = (job.budget || 0) > 2000;

    const content = (
      <Card
        hoverable
        onClick={() => onShowDetails(job)}
        style={{
          height: 380,
          display: "flex",
          flexDirection: "column",
          borderRadius: 12,
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          overflow: "hidden",
          marginLeft: "24px",
          marginTop: '8px',
          marginBottom: '8px',
          marginRight:'4px'
        }}
      >
        <div style={{ flex: 1, overflow: "hidden" }}>
          <Title
            level={5}
            style={{ fontWeight: 600 }} // Increased font weight for title
          >
            {job.title || "Untitled Job"}
          </Title>
          <Space wrap>
            {job.is_urgent && (
              <Tag color="red" icon={<FireFilled />}>
                Urgent
              </Tag>
            )}
            {isPaymentVerified && (
              <Tag color="green" icon={<CheckCircleFilled />}>
                Verified Client
              </Tag>
            )}
          </Space>
          <Text type="secondary">
            {job.freelancer_level?.charAt(0).toUpperCase() +
              job.freelancer_level?.slice(1) || "Intermediate"}{" "}
            {/* • Est. Time: {job.duration || "1 to 3 months"} */}
          </Text>

          <Paragraph
            ellipsis={{ rows: 3 }}
            style={{ marginTop: 8,  fontWeight: 500 }} // Increased font weight for description
          >
            {job.description || "No description provided."}
          </Paragraph>
        </div>

        <div style={{ marginTop: "auto" }}>
          <div style={{ marginBottom: 8 }}>
            {job.skills?.slice(0, 4).map((skill) => (
              <Tag key={skill}>{skill}</Tag>
            ))}
          </div>

          <Row gutter={[16, 8]} align="middle">
            <Col>
              <Space size="small">
                <EyeOutlined />
                <Text strong>{job.views || 0}</Text>
              </Space>
            </Col>
            <Col>
              <Space size="small">
                <DollarOutlined style={{ color: "#faad14" }} />
                <Text strong>${job.budget || "N/A"}</Text>
              </Space>
            </Col>
          </Row>

          <Row gutter={[16, 8]} align="middle" style={{ marginTop: 8 }}>
            <Col>
              <Rate
                disabled
                allowHalf
                defaultValue={client?.rating || 4}
                style={{ fontSize: 12 }}
              />
            </Col>
            <Col>
              <Space size="small">
                <EnvironmentOutlined />
                <Text>
                  {client?.location?.city || "Unknown"},{" "}
                  {client?.location?.country || "World"}
                </Text>
              </Space>
            </Col>
          </Row>
        </div>
      </Card>
    );

    return isFeatured ? (
      <Badge.Ribbon
        text="Featured"
        color="#b006ffff"
        placement="end"
        style={{ borderRadius: "0 12px 0 12px" }}
      >
        {content}
      </Badge.Ribbon>
    ) : (
      content
    );
  };

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchAllJobs(1, 100, "");
      setJobs(response.data);

      const clientIds = [
        ...new Set(
          response.data
            .map((job) => job.client?.user_id || job.client_id)
            .filter(Boolean)
        ),
      ];
      if (clientIds.length > 0) {
        const clientResponse = await publicClientInformation(clientIds);
        const clientMap = clientResponse.data.reduce((map, client) => {
          map[client.user_id] = client;
          return map;
        }, {});
        setClients(clientMap);
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to load jobs.";
      setError(errorMessage);
      messageApi.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [messageApi]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleShowDetails = (job) => {
    navigate(`/jobs/${job.id}`);
  };

  return (
    <div style={{ background: "#fff", padding: "40px 0" }}>
      {contextHolder}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 16px" }}>
        <Title level={2} style={{ textAlign: "center", marginBottom: 32 }}>
          Featured Jobs
        </Title>

        {loading && (
          <Row gutter={[16, 16]}>
            {[...Array(3)].map((_, i) => (
              <Col xs={24} sm={12} md={8} key={i}>
                <Card
                  style={{
                    borderRadius: 12,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  }}
                >
                  <Skeleton active paragraph={{ rows: 4 }} />
                </Card>
              </Col>
            ))}
          </Row>
        )}

        {error && !loading && (
          <Alert
            message={error}
            type="error"
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}

        {!loading && !error && jobs.length > 0 && (
          <div style={{ position: "relative" }}>
            <Button
              shape="circle"
              icon={<LeftOutlined />}
              onClick={() => carouselRef.current.prev()}
              style={{
                position: "absolute",
                left: -20,
                top: "45%",
                zIndex: 10,
              }}
            />
            <Button
              shape="circle"
              icon={<RightOutlined />}
              onClick={() => carouselRef.current.next()}
              style={{
                position: "absolute",
                right: -20,
                top: "45%",
                zIndex: 10,
              }}
            />

            <Carousel
              ref={carouselRef}
              dots={false}
              slidesToShow={3}
              infinite={jobs.length > 3}
              responsive={[
                { breakpoint: 992, settings: { slidesToShow: 2 } },
                { breakpoint: 768, settings: { slidesToShow: 1 } },
              ]}
            >
              {jobs.map((job) => (
                <div key={job.id} style={{ padding: "0 12px" }}>
                  <JobCard
                    job={job}
                    client={clients[job.client?.user_id || job.client_id] || {}}
                    onShowDetails={handleShowDetails}
                  />
                </div>
              ))}
            </Carousel>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicJobView;