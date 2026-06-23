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
  Rate,
  Badge,
  Button,
  Tooltip,
  Avatar,
  Space,
} from "antd";
import {
  EyeOutlined,
  CheckCircleFilled,
  EnvironmentOutlined,
  FireFilled,
  DollarOutlined,
  LeftOutlined,
  RightOutlined,
  ClockCircleOutlined,
  UserOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { fetchAllJobs, publicClientInformation } from "../../services/api";

const { Title, Text, Paragraph } = Typography;

// Helper: Strip HTML tags
const stripHtml = (html) => {
  if (!html) return "No description provided.";
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = html;
  const text = tempDiv.textContent || tempDiv.innerText || "";
  return text.replace(/\s+/g, " ").trim();
};

// Helper: Plain text preview (without "read more" inside description)
const getDescriptionPreview = (html) => {
  const plainText = stripHtml(html);
  if (plainText.length <= 110) return plainText;
  return plainText.substring(0, 110) + "...";
};

// Helper: Relative time (e.g., "Posted 2 days ago")
const getRelativeTime = (dateString) => {
  if (!dateString) return "Recently";
  const now = new Date();
  const past = new Date(dateString);
  const diffMs = now - past;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  return past.toLocaleDateString();
};

// JobCard component - Upwork style
const JobCard = ({ job, client, onShowDetails }) => {
  const isPaymentVerified = client?.payment_status === "verified";
  const isFeatured = (job.budget || 0) > 2000;
  const clientName = client?.full_name || client?.name || "Client";
  const clientLocation = client?.location?.city || "Remote";
  const clientRating = client?.rating || 4.0;

  const handleCardClick = () => {
    onShowDetails(job);
  };

  const handleReadMoreClick = (e) => {
    e.stopPropagation();
    onShowDetails(job);
  };

  const cardContent = (
    <Card
      hoverable
      onClick={handleCardClick}
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 16,
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
        overflow: "hidden",
        border: "1px solid #f0f0f0",
        transition: "all 0.3s cubic-bezier(0.2, 0, 0, 1)",
        cursor: "pointer",
      }}
      bodyStyle={{ padding: "20px", flex: 1, display: "flex", flexDirection: "column" }}
      className="upwork-job-card"
    >
      {/* Header with title & urgent badge */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 12 }}>
        <Title level={5} style={{ margin: 0, fontWeight: 600, fontSize: "1.1rem", lineHeight: 1.4, flex: 1 }}>
          {job.title || "Untitled Job"}
        </Title>
        {job.is_urgent && (
          <Tag color="red" icon={<FireFilled />} style={{ borderRadius: 20, fontSize: 11, fontWeight: 500 }}>
            URGENT
          </Tag>
        )}
      </div>

      {/* Client info row: avatar + name + verification + rating */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <Avatar size="small" icon={<UserOutlined />} style={{ backgroundColor: "#1677ff" }} />
        <Space size={4} wrap>
          <Text strong style={{ fontSize: 13 }}>
            {clientName}
          </Text>
          {isPaymentVerified && (
            <Tooltip title="Payment verified">
              <CheckCircleFilled style={{ color: "#52c41a", fontSize: 12 }} />
            </Tooltip>
          )}
          <Rate disabled allowHalf defaultValue={clientRating} style={{ fontSize: 12, marginLeft: 4 }} />
          <Text type="secondary" style={{ fontSize: 12 }}>
            ({clientRating})
          </Text>
        </Space>
      </div>

      {/* Budget & level row - prominent */}
      <div
        style={{
          background: "#f6f8fa",
          borderRadius: 12,
          padding: "8px 12px",
          marginBottom: 16,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Space size={4}>
          <DollarOutlined style={{ color: "#2e7d32", fontSize: 14 }} />
          <Text strong style={{ fontSize: 16, color: "#2e7d32" }}>
            ETB {(job.budget || 0).toLocaleString()}
          </Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            fixed price
          </Text>
        </Space>
        <Tag style={{ borderRadius: 20, background: "#e9ecef", border: "none", fontSize: 11 }}>
          {job.freelancer_level ? job.freelancer_level.charAt(0).toUpperCase() + job.freelancer_level.slice(1) : "Intermediate"}
        </Tag>
      </div>

      {/* Description preview */}
      <div style={{ marginBottom: 16, flex: 1 }}>
        <Paragraph
          ellipsis={{ rows: 2, expandable: false }}
          style={{ fontSize: 13, color: "#5e6c84", marginBottom: 8, lineHeight: 1.5 }}
        >
          {getDescriptionPreview(job.description)}
        </Paragraph>
      </div>

      {/* Skills tags */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {job.skills?.slice(0, 3).map((skill, idx) => (
            <Tag
              key={skill}
              style={{
                borderRadius: 20,
                fontSize: 11,
                padding: "2px 10px",
                border: "none",
                background: idx % 3 === 0 ? "#eef2ff" : idx % 3 === 1 ? "#e6f7e6" : "#fff4e5",
                color: idx % 3 === 0 ? "#3b82f6" : idx % 3 === 1 ? "#2e7d32" : "#ea6a00",
              }}
            >
              {skill}
            </Tag>
          ))}
          {job.skills?.length > 3 && (
            <Tag style={{ borderRadius: 20, fontSize: 11 }}>+{job.skills.length - 3}</Tag>
          )}
        </div>
      </div>

      {/* Footer meta: posted time, location, views, and read more button */}
      <div style={{ borderTop: "1px solid #edf2f7", paddingTop: 14, marginTop: "auto" }}>
        <Row gutter={[12, 8]} align="middle">
          <Col span={12}>
            <Space size="small">
              <ClockCircleOutlined style={{ color: "#8c9bb3", fontSize: 12 }} />
              <Text type="secondary" style={{ fontSize: 12 }}>
                {getRelativeTime(job.created_at)}
              </Text>
            </Space>
          </Col>
          <Col span={12}>
            <Space size="small">
              <EnvironmentOutlined style={{ color: "#8c9bb3", fontSize: 12 }} />
              <Text type="secondary" style={{ fontSize: 12 }}>
                {clientLocation}
              </Text>
            </Space>
          </Col>
          <Col span={12}>
            <Space size="small">
              <EyeOutlined style={{ color: "#8c9bb3", fontSize: 12 }} />
              <Text type="secondary" style={{ fontSize: 12 }}>
                {job.views || 0} views
              </Text>
            </Space>
          </Col>
          <Col span={12} style={{ textAlign: "right" }}>
            <Button
              type="link"
              size="small"
              onClick={handleReadMoreClick}
              style={{ padding: 0, height: "auto", fontWeight: 500 }}
            >
              Read More <ArrowRightOutlined />
            </Button>
          </Col>
        </Row>
      </div>
    </Card>
  );

  return isFeatured ? (
    <Badge.Ribbon
      text="FEATURED"
      color="#b006ff"
      placement="end"
      style={{ borderRadius: "0 12px 0 12px", fontSize: 10, fontWeight: 600, padding: "2px 8px" }}
    >
      {cardContent}
    </Badge.Ribbon>
  ) : (
    cardContent
  );
};

// Main TopJobsSection component
const TopJobsSection = () => {
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [jobs, setJobs] = useState([]);
  const [clients, setClients] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const carouselRef = useRef(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetchAllJobs(1, 12, "");
      // Sort by latest first
      const sortedJobs = (response.data || []).sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      );
      setJobs(sortedJobs);

      const clientIds = [
        ...new Set(
          sortedJobs.map((job) => job.client?.user_id || job.client_id).filter(Boolean)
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
      const errorMessage = error.response?.data?.message || "Failed to load opportunities.";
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

  const renderContent = () => {
    if (loading) {
      return (
        <Row gutter={[24, 24]} justify="center">
          {[...Array(3)].map((_, i) => (
            <Col xs={24} sm={12} md={8} lg={7} key={i}>
              <Card style={{ borderRadius: 16, height: 420 }}>
                <Skeleton active avatar paragraph={{ rows: 6 }} />
              </Card>
            </Col>
          ))}
        </Row>
      );
    }

    if (error) {
      return (
        <Alert
          message={error}
          type="error"
          showIcon
          style={{ marginBottom: 32, borderRadius: 12 }}
        />
      );
    }

    if (jobs.length === 0) {
      return (
        <div style={{ padding: "60px 20px", textAlign: "center", background: "#fff", borderRadius: 20 }}>
          <Text style={{ fontSize: 16, color: "#8c9bb3" }}>
            No featured opportunities at the moment. Check back soon!
          </Text>
        </div>
      );
    }

    return (
      <div style={{ position: "relative", padding: "0 40px" }}>
        {/* Navigation buttons */}
        <Tooltip title="Previous jobs">
          <Button
            shape="circle"
            icon={<LeftOutlined />}
            onClick={() => carouselRef.current?.prev()}
            style={{
              position: "absolute",
              left: 0,
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 10,
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              background: "#fff",
              border: "none",
            }}
            size="large"
          />
        </Tooltip>
        <Tooltip title="Next jobs">
          <Button
            shape="circle"
            icon={<RightOutlined />}
            onClick={() => carouselRef.current?.next()}
            style={{
              position: "absolute",
              right: 0,
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 10,
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              background: "#fff",
              border: "none",
            }}
            size="large"
          />
        </Tooltip>

        <Carousel
          ref={carouselRef}
          dots={false}
          slidesToShow={3}
          slidesToScroll={1}
          infinite={jobs.length >= 3}
          responsive={[
            { breakpoint: 1200, settings: { slidesToShow: 3 } },
            { breakpoint: 992, settings: { slidesToShow: 2 } },
            { breakpoint: 768, settings: { slidesToShow: 1 } },
          ]}
        >
          {jobs.map((job) => (
            <div key={job.id} style={{ padding: "0 12px", height: "100%" }}>
              <JobCard
                job={job}
                client={clients[job.client?.user_id || job.client_id] || {}}
                onShowDetails={handleShowDetails}
              />
            </div>
          ))}
        </Carousel>
      </div>
    );
  };

  return (
    <section
      style={{
        padding: "64px 24px",
        background: "linear-gradient(135deg, #f8faff 0%, #f3f6fe 100%)",
      }}
    >
      {contextHolder}
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* Section header */}
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <Title
            level={2}
            style={{
              fontSize: "2.2rem",
              fontWeight: 700,
              marginBottom: "16px",
              color: "#1f2a3e",
              letterSpacing: "-0.3px",
            }}
          >
            Featured Opportunities
          </Title>
          <Text
            style={{
              fontSize: "1.1rem",
              color: "#5e6c84",
              maxWidth: "680px",
              margin: "0 auto",
              lineHeight: 1.5,
              display: "block",
            }}
          >
            Discover high-quality projects from verified clients. Start your next freelance journey
            with these top-rated opportunities.
          </Text>
        </div>

        {renderContent()}
      </div>

      {/* Global style overrides for hover effects */}
      <style>
        {`
          .upwork-job-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 20px 28px -12px rgba(0, 0, 0, 0.15) !important;
            border-color: #d9e2ef !important;
          }
          .ant-carousel .slick-slide {
            height: inherit !important;
          }
          .ant-carousel .slick-track {
            display: flex !important;
          }
          .ant-carousel .slick-slide > div {
            height: 100%;
          }
        `}
      </style>
    </section>
  );
};

export default TopJobsSection;