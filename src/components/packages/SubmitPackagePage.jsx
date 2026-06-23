import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  Form,
  Input,
  InputNumber,
  Button,
  Select,
  Card,
  Space,
  message,
  Typography,
  Divider,
  Table,
  Modal,
  Popconfirm,
  Tag,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { fetchCsrfToken } from "../../services/api";

const { Title } = Typography;
const { Option } = Select;

const defaultFeature = { key: "", value: "" };

const SubmitPackagePage = () => {
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();

  const [features, setFeatures] = useState([defaultFeature]);
  const [packages, setPackages] = useState([]);

  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);

  /** Convert features array to object form for API */
  const featuresToObject = useCallback((arr) => {
    return arr
      .filter((f) => f.key.trim() && f.value.trim())
      .map((f) => ({
        [f.key.trim()]: isNaN(f.value)
          ? f.value.trim()
          : Number(f.value),
      }));
  }, []);

  /** Reset feature inputs */
  const resetFeatures = useCallback(() => {
    setFeatures([defaultFeature]);
  }, []);

  /** Fetch packages from API */
  const fetchPackages = useCallback(async () => {
    setTableLoading(true);
    try {
      await fetchCsrfToken();
      const res = await axios.get("/api/packages", {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
      });
      setPackages(res.data || []);
    } catch (error) {
      message.error(
        "Failed to fetch packages: " +
          (error.response?.data?.message || error.message)
      );
    } finally {
      setTableLoading(false);
    }
  }, []);

  /** Add feature input */
  const addFeature = () => {
    setFeatures((prev) => [...prev, { ...defaultFeature }]);
  };

  /** Remove a feature */
  const removeFeature = (index) => {
    setFeatures((prev) => prev.filter((_, i) => i !== index));
  };

  /** Update feature key/value */
  const updateFeature = (index, field, value) => {
    setFeatures((prev) =>
      prev.map((feat, i) =>
        i === index ? { ...feat, [field]: value } : feat
      )
    );
  };

  /** Submit new package */
  const onFinish = async (values) => {
    if (!features.length || features.some((f) => !f.key || !f.value)) {
      return message.error("Please fill all features or add at least one.");
    }

    setLoading(true);
    try {
      await fetchCsrfToken();
      const payload = { ...values, features: featuresToObject(features) };

      const res = await axios.post("/api/packages", payload, {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
      });

      message.success(res.data.message || "Package submitted!");
      form.resetFields();
      resetFeatures();
      fetchPackages();
    } catch (error) {
      message.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  /** Open edit modal */
  const handleEdit = (record) => {
    setEditingPackage(record);
    editForm.setFieldsValue({
      name: record.name,
      type: record.type,
      price: Number(record.price),
      duration_days: record.duration_days,
    });

    setFeatures(
      Array.isArray(record.features) && record.features.length
        ? record.features.map((f) => {
            const [k, v] = Object.entries(f)[0];
            return { key: k, value: String(v) };
          })
        : [defaultFeature]
    );
    setEditModalVisible(true);
  };

  /** Update package */
  const handleUpdate = async (values) => {
    if (!features.length || features.some((f) => !f.key || !f.value)) {
      return message.error("Please fill all features.");
    }

    setLoading(true);
    try {
      await fetchCsrfToken();
      const payload = { ...values, features: featuresToObject(features) };

      await axios.put(`/api/packages/${editingPackage.id}`, payload, {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
      });

      message.success("Package updated successfully!");
      closeEditModal();
      fetchPackages();
    } catch (error) {
      message.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  /** Delete package */
  const handleDelete = async (id) => {
    setTableLoading(true);
    try {
      await fetchCsrfToken();
      await axios.delete(`/api/packages/${id}`, {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
      });
      message.success("Package deleted!");
      fetchPackages();
    } catch (error) {
      message.error(error.response?.data?.message || error.message);
    } finally {
      setTableLoading(false);
    }
  };

  /** Close edit modal */
  const closeEditModal = () => {
    setEditModalVisible(false);
    editForm.resetFields();
    resetFeatures();
  };

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  /** Table columns */
  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "Type",
      dataIndex: "type",
      render: (type) => (
        <Tag color={type === "freelancer" ? "blue" : "green"}>
          {type.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: "Price (USD)",
      dataIndex: "price",
      render: (price) => `$${Number(price).toFixed(2)}`,
    },
    { title: "Duration (Days)", dataIndex: "duration_days" },
    {
      title: "Features",
      dataIndex: "features",
      render: (features) =>
        Array.isArray(features) ? (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {features.map((feat, idx) => {
              const [k, v] = Object.entries(feat)[0];
              return <li key={idx}>{`${k}: ${v}`}</li>;
            })}
          </ul>
        ) : (
          "N/A"
        ),
    },
    {
      title: "Action",
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete this package?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  /** Render feature inputs */
  const renderFeaturesInputs = () =>
    features.map((f, i) => (
      <Space key={i} style={{ display: "flex", marginBottom: 8 }} align="baseline">
        <Input
          placeholder="Feature key"
          value={f.key}
          onChange={(e) => updateFeature(i, "key", e.target.value)}
        />
        <Input
          placeholder="Feature value"
          value={f.value}
          onChange={(e) => updateFeature(i, "value", e.target.value)}
        />
        {features.length > 1 && (
          <Button type="link" danger onClick={() => removeFeature(i)}>
            Remove
          </Button>
        )}
      </Space>
    ));

  return (
    <div className="flex justify-center px-4 py-10 bg-gray-50 min-h-screen">
      <Card className="w-full max-w-4xl shadow-lg border rounded-xl">
        <Title level={3} className="text-center mb-6">
          Submit a New Package
        </Title>

        {/* Add Package Form */}
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ type: "freelancer", duration_days: 30 }}
        >
          <Form.Item
            label="Package Name"
            name="name"
            rules={[{ required: true, message: "Enter the package name" }]}
          >
            <Input placeholder="Starter, Professional, Business" />
          </Form.Item>

          <Form.Item
            label="Type"
            name="type"
            rules={[{ required: true, message: "Select type" }]}
          >
            <Select>
              <Option value="freelancer">Freelancer</Option>
              <Option value="client">Client</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Price (USD)"
            name="price"
            rules={[{ required: true, message: "Enter price" }]}
          >
            <InputNumber min={0} className="w-full" />
          </Form.Item>

          <Form.Item
            label="Duration (Days)"
            name="duration_days"
            rules={[{ required: true, message: "Enter duration" }]}
          >
            <InputNumber min={1} className="w-full" />
          </Form.Item>

          <Divider orientation="left">Features</Divider>
          {renderFeaturesInputs()}

          <Button
            type="dashed"
            onClick={addFeature}
            block
            icon={<PlusOutlined />}
          >
            Add Feature
          </Button>

          <Form.Item className="mt-6">
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              size="large"
            >
              Submit Package
            </Button>
          </Form.Item>
        </Form>

        {/* Packages Table */}
        <Divider orientation="left">Packages</Divider>
        <Table
          columns={columns}
          dataSource={packages}
          rowKey="id"
          loading={tableLoading}
          pagination={{ pageSize: 5 }}
        />

        {/* Edit Modal */}
        <Modal
          title="Edit Package"
          open={editModalVisible}
          onCancel={closeEditModal}
          footer={null}
          destroyOnClose
        >
          <Form
            form={editForm}
            layout="vertical"
            onFinish={handleUpdate}
            initialValues={{ type: "freelancer", duration_days: 30 }}
          >
            <Form.Item
              label="Package Name"
              name="name"
              rules={[{ required: true, message: "Enter package name" }]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              label="Type"
              name="type"
              rules={[{ required: true, message: "Select type" }]}
            >
              <Select>
                <Option value="freelancer">Freelancer</Option>
                <Option value="client">Client</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="Price (USD)"
              name="price"
              rules={[{ required: true, message: "Enter price" }]}
            >
              <InputNumber min={0} className="w-full" />
            </Form.Item>

            <Form.Item
              label="Duration (Days)"
              name="duration_days"
              rules={[{ required: true, message: "Enter duration" }]}
            >
              <InputNumber min={1} className="w-full" />
            </Form.Item>

            <Divider orientation="left">Features</Divider>
            {renderFeaturesInputs()}

            <Button
              type="dashed"
              onClick={addFeature}
              block
              icon={<PlusOutlined />}
            >
              Add Feature
            </Button>

            <Form.Item className="mt-6">
              <Space>
                <Button type="primary" htmlType="submit" loading={loading}>
                  Update Package
                </Button>
                <Button onClick={closeEditModal}>Cancel</Button>
              </Space>
            </Form.Item>
          </Form>
        </Modal>
      </Card>
    </div>
  );
};

export default SubmitPackagePage;
