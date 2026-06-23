// src/pages/admin/JobApplications.jsx
import React, { useState, useEffect } from "react";
import {
  Table,
  Tag,
  Button,
  Space,
  Typography,
  Input,
  Select,
  message,
  Modal,
  Descriptions,
  Popconfirm, // ← Added for delete confirmation
} from "antd";
import {
  DownloadOutlined,
  DeleteOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import {
  fetchAllJobApplications,
  deleteJobApplication,
} from "../../../services/api";

const { Title } = Typography;
const { Search } = Input;
const { Option } = Select;

const JobApplications = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);

  const fetchApplications = async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetchAllJobApplications({
        page,
        search,
        role: roleFilter,
      });

      setData(res.data || res.items || []);
      setPagination({
        current: res.current_page || res.current || 1,
        pageSize: res.per_page || res.pageSize || 15,
        total: res.total || 0,
      });
    } catch (err) {
      console.error("Fetch error:", err);
      message.error("Failed to load job applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications(1);
  }, [search, roleFilter]);

  const handleTableChange = (newPagination) => {
    fetchApplications(newPagination.current);
  };

  // Proper resume download (handles auth + forces download)
  const handleResumeDownload = async (id, applicantName = "resume") => {
    try {
      const token = localStorage.getItem("token") || ""; // Adjust if you store token elsewhere
      const response = await fetch(`/api/job-applications/${id}/resume`, {
        method: "GET",
        credentials: "include", // Important for session/cookie auth
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to download resume");
      }

      const blob = await response.blob();

      // Try to extract filename from Content-Disposition header
      let fileName = `${applicantName.replace(/\s+/g, "_")}_resume.pdf`;
      const disposition = response.headers.get("content-disposition");
      if (disposition && disposition.includes("filename=")) {
        const match = disposition.match(/filename="?([^"]+)"?/);
        if (match?.[1]) fileName = match[1];
      }

      // Trigger download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      message.success("Resume downloaded successfully");
    } catch (err) {
      console.error("Download error:", err);
      message.error("Failed to download resume");
    }
  };

  // Delete handler (used by Popconfirm)
  const handleDelete = async (id) => {
    try {
      await deleteJobApplication(id);
      message.success("Application deleted successfully");
      fetchApplications(pagination.current);
    } catch (err) {
      console.error("Delete error:", err);
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        "Failed to delete application";
      message.error(errorMsg);
    }
  };

  const columns = [
    {
      title: "Name",
      dataIndex: "full_name",
      key: "full_name",
      sorter: (a, b) => a.full_name.localeCompare(b.full_name),
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (role) => <Tag color="blue">{role || "Other"}</Tag>,
      filters: [
        { text: "Marketing & Community Growth Manager", value: "Marketing & Community Growth Manager" },
        { text: "Office Manager", value: "Office Manager" },
        { text: "Other", value: "Other" },
      ],
      onFilter: (value, record) => record.role?.includes(value),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Applied",
      dataIndex: "created_at",
      key: "applied_at",
      render: (date) => new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      sorter: (a, b) => new Date(a.created_at) - new Date(b.created_at),
    },
    {
      title: "Actions",
      key: "actions",
      align: "center",
      render: (_, record) => (
        <Space size="small">
          {/* View Details */}
          <Button
            type="link"
            icon={<EyeOutlined />}
            size="small"
            onClick={() => {
              setSelectedApp(record);
              setModalVisible(true);
            }}
            title="View Details"
          >
            View
          </Button>

          {/* Download Resume */}
          <Button
            type="link"
            icon={<DownloadOutlined />}
            size="small"
            onClick={() => handleResumeDownload(record.id, record.full_name)}
            title="Download Resume"
          >
            Resume
          </Button>

          {/* Delete with Popconfirm */}
          <Popconfirm
            title="Delete this application?"
            description="This action cannot be undone. The resume file will also be deleted."
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(record.id)}
          >
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              size="small"
              title="Delete Application"
            >
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24, background: "#fff", minHeight: "100%" }}>
      <Title level={2}>Job Applications ({pagination.total})</Title>

      <div
        style={{
          marginBottom: 16,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
        className="filter-section"
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Search
            placeholder="Search by name or email..."
            allowClear
            enterButton="Search"
            size="large"
            onSearch={(value) => {
              setSearch(value);
            }}
            style={{ width: 320, maxWidth: "100%" }}
          />

          <Select
            placeholder="Filter by role"
            allowClear
            size="large"
            style={{ width: 280, maxWidth: "100%" }}
            onChange={(value) => setRoleFilter(value || "")}
          >
            <Option value="Marketing & Community Growth Manager">
              Marketing Manager
            </Option>
            <Option value="Office Manager">Office Manager</Option>
            <Option value="Other">Other</Option>
          </Select>
        </div>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        pagination={{
          ...pagination,
          showSizeChanger: false,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} applications`,
        }}
        loading={loading}
        onChange={handleTableChange}
        scroll={{ x: 800 }}
        bordered
      />

      {/* Application Details Modal */}
      <Modal
        title="Application Details"
        open={modalVisible}
        footer={null}
        onCancel={() => setModalVisible(false)}
        width={800}
        centered
        destroyOnClose
      >
        {selectedApp && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Full Name">
              {selectedApp.full_name}
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              <a href={`mailto:${selectedApp.email}`}>{selectedApp.email}</a>
            </Descriptions.Item>
            <Descriptions.Item label="Phone">
              {selectedApp.phone || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Location">
              {selectedApp.location || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Role">
              <Tag color="blue">{selectedApp.role}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Availability">
              {selectedApp.availability || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="LinkedIn">
              {selectedApp.linkedin ? (
                <a href={selectedApp.linkedin} target="_blank" rel="noopener noreferrer">
                  View Profile
                </a>
              ) : (
                "-"
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Cover Letter">
              <div style={{ whiteSpace: "pre-wrap", maxHeight: 300, overflow: "auto" }}>
                {selectedApp.cover_letter || "Not provided"}
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="Applied On">
              {new Date(selectedApp.created_at).toLocaleString()}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* Mobile-friendly styles */}
      <style jsx>{`
        @media (max-width: 768px) {
          .filter-section > div {
            flex-direction: column;
            align-items: stretch;
          }
          .ant-table {
            font-size: 13px;
          }
          .ant-btn-link {
            padding: 4px 8px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default JobApplications;