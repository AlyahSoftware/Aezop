/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState, useCallback } from 'react';
import {
  Modal, Form, Input, Select, DatePicker, Button, message,
  InputNumber, Row, Col, Typography, Divider, Space, Switch
} from 'antd';
import axios from '../../../../api/axiosConfig.js';
import moment from 'moment';

// Tiptap
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import MenuBar from './MenuBar';

const { Option } = Select;
const { Title, Text } = Typography;

const PostJobs = ({ open, initialValues, onOk, onCancel }) => {
  const [form] = Form.useForm();
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [subcategoriesList, setSubcategoriesList] = useState([]);
  const [draftValues, setDraftValues] = useState(null);
  const [loading, setLoading] = useState({
    skills: false,
    categories: false,
    tags: false,
    subcategories: false,
  });
  const [searchedData, setSearchedData] = useState([]);
  const [searchValue, setSearchValue] = useState('');

  // Tiptap Editor
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    content: '',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      form.setFieldsValue({
        description: html === '<p></p>' ? '' : html
      });
    },
  });

  // Set editor content when initialValues change
  useEffect(() => {
    if (editor && open && initialValues?.description) {
      editor.commands.setContent(initialValues.description);
    }
  }, [initialValues?.description, editor, open]);

  // Clear editor on close
  useEffect(() => {
    if (!open && editor) {
      editor.commands.clearContent();
    }
  }, [open, editor]);

  // Fetch subcategories
  const fetchAndSetSubcategories = useCallback(async (categoryName) => {
    const selectedCategory = categories.find(c => c.name === categoryName);
    if (!selectedCategory) {
      setSubcategoriesList([]);
      return;
    }

    const categoryId = selectedCategory.id;
    setLoading(prev => ({ ...prev, subcategories: true }));
    try {
      const response = await axios.get(`/categories/sub?parent_id=${categoryId}`);
      const processed = Array.isArray(response.data)
        ? response.data.map(sub => ({
            ...sub,
            parent_id: sub.parent_id ? parseInt(sub.parent_id) : null
          }))
        : [];

      const id = parseInt(categoryId);
      const filtered = processed.filter(sub => sub.parent_id === id);
      setSubcategoriesList(filtered);
    } catch (err) {
      console.error('Error fetching subcategories:', err);
      message.error('Failed to load subcategories.');
      setSubcategoriesList([]);
    } finally {
      setLoading(prev => ({ ...prev, subcategories: false }));
    }
  }, [categories]);

  // Load dropdown data
  useEffect(() => {
    if (!open) return;

    const fetchDropdownData = async () => {
      setLoading(prev => ({ ...prev, skills: true, categories: true, tags: true }));
      try {
        const [skillsRes, catsRes, tagsRes] = await Promise.all([
          axios.get('/admin/skills', { params: { per_page: 1000 } }),
          axios.get('/categories/root'),
          axios.get('/tags', { params: { pageSize: 1000 } }),
        ]);
        setSkills(skillsRes.data.data || []);
        setCategories(catsRes.data || []);
        setTags(tagsRes.data.data || []);
      } catch (error) {
        console.error("Failed to fetch form data:", error);
        message.error('Failed to load required data.');
      } finally {
        setLoading(prev => ({ ...prev, skills: false, categories: false, tags: false }));
      }
    };
    fetchDropdownData();
  }, [open]);

  // Set form values
  useEffect(() => {
    if (!open) return;

    if (initialValues) {
      const values = {
        ...initialValues,
        budget: Number(initialValues.budget) || undefined,
        deadline: initialValues.deadline ? moment(initialValues.deadline) : null,
        skills: initialValues.skills || [],
        categories: initialValues.categories?.[0] || undefined,
        subcategories: initialValues.subcategories || [],
        tags: initialValues.tags || [],
        project_type: initialValues.project_type || 'fixed_price',
        freelancer_level: initialValues.freelancer_level || undefined,
        visibility: initialValues.visibility || undefined,
        status: initialValues.status || 'draft',
        is_urgent: initialValues.is_urgent || false,
      };
      form.setFieldsValue(values);

      if (editor && initialValues.description) {
        setTimeout(() => editor.commands.setContent(initialValues.description), 100);
      }
    } else if (draftValues) {
      form.setFieldsValue(draftValues);
      if (editor && draftValues.description) {
        setTimeout(() => editor.commands.setContent(draftValues.description), 100);
      }
    } else {
      form.resetFields();
      form.setFieldsValue({ status: 'draft', project_type: 'fixed_price' });
      if (editor) editor.commands.clearContent();
    }
  }, [open, initialValues, draftValues, form, editor]);

  // Load subcategories on edit
  useEffect(() => {
    if (open && initialValues?.categories?.[0] && categories.length > 0) {
      fetchAndSetSubcategories(initialValues.categories[0]);
    }
  }, [open, initialValues, categories, fetchAndSetSubcategories]);

  // Category change
  const handleCategoryChange = (categoryName) => {
    form.setFieldsValue({ subcategories: [] });
    setSubcategoriesList([]);
    if (categoryName) fetchAndSetSubcategories(categoryName);
  };

  // Submit
  const handleFormSubmit = async (values) => {
    try {
      const payload = {
        ...values,
        budget: Number(values.budget) || 0,
        deadline: values.deadline ? values.deadline.format('YYYY-MM-DD') : null,
        skills: values.skills || [],
        categories: values.categories ? [values.categories] : [],
        subcategories: values.subcategories || [],
        tags: values.tags || [],
        project_type: values.project_type,
        freelancer_level: values.freelancer_level,
        visibility: values.visibility,
        status: values.status,
        is_urgent: !!values.is_urgent,
      };
      await onOk(payload);
      form.resetFields();
      editor?.commands.clearContent();
      setDraftValues(null);
      setSubcategoriesList([]);
      message.success(initialValues ? 'Job updated!' : 'Job created!');
    } catch (error) {
      message.error(error.response?.data?.message || 'Save failed.');
    }
  };

  // Cancel with draft save
  const handleModalCancel = () => {
    if (!initialValues) {
      const current = form.getFieldsValue(true);
      const hasData = Object.values(current).some(v =>
        v !== undefined && v !== null && v !== '' && (!Array.isArray(v) || v.length > 0)
      );
      if (hasData) {
        setDraftValues(current);
        message.info('Draft saved!');
      }
    }
    onCancel();
  };

  // Clear draft
  const handleClearForm = () => {
    setDraftValues(null);
    form.resetFields();
    form.setFieldsValue({ status: 'draft', project_type: 'fixed_price' });
    editor?.commands.clearContent();
    setSubcategoriesList([]);
    message.success('Form cleared.');
  };

  // Search
  const handleSearch = (value, type) => {
    setSearchValue(value);
    if (!value) {
      setSearchedData([]);
      return;
    }
    let data = [];
    if (type === 'skills') data = skills;
    else if (type === 'categories') data = categories;
    else if (type === 'tags') data = tags;

    const filtered = data.filter(item =>
      item.name.toLowerCase().includes(value.toLowerCase())
    );
    setSearchedData(filtered);
  };

  return (
    <Modal
      title={<Title level={4} style={{ margin: 0 }}>
        {initialValues ? 'Edit Job Posting' : 'Create a New Job Posting'}
      </Title>}
      open={open}
      onCancel={handleModalCancel}
      footer={null}
      width="65vw"
      style={{ top: 20 }}
      bodyStyle={{ paddingTop: '24px', maxHeight: '85vh', overflowY: 'auto' }}
      centered
    >
      <Form form={form} layout="vertical" onFinish={handleFormSubmit}>
        <Row gutter={[24, 8]}>
          <Col xs={24} lg={12}>
            <Form.Item
              name="title"
              label={<Text strong>Job Title</Text>}
              rules={[{ required: true, message: 'Enter a title' }, { max: 80 }]}
              extra="Keep it concise and descriptive."
            >
              <Input placeholder="e.g., Senior React Developer" />
            </Form.Item>
          </Col>

          <Col xs={24} lg={12}>
            <Form.Item
              name="budget"
              label={<Text strong>Budget (ETB)</Text>}
              rules={[{ required: true, message: 'Enter budget' }]}
            >
              <InputNumber
                min={0}
                style={{ width: '100%' }}
                precision={2}
                step="100"
                formatter={v => v ? `$ ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
                parser={v => v.replace(/\$\s?|(,*)/g, '')}
              />
            </Form.Item>
          </Col>

          <Col xs={24} lg={12}>
            <Form.Item
              name="is_urgent"
              valuePropName="checked"
              label={<Text strong>Urgent Job</Text>}
              extra="Prioritize for freelancers."
            >
              <Switch checkedChildren="Urgent" unCheckedChildren="Normal" />
            </Form.Item>
          </Col>

          <Col xs={24} lg={12}>
            <Form.Item
              name="deadline"
              label={<Text strong>Application Deadline</Text>}
              rules={[{ required: true, message: 'Select deadline' }]}
            >
              <DatePicker
                style={{ width: '100%' }}
                disabledDate={d => d && d < moment().endOf('day')}
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item
              name="description"
              label={<Text strong>Description</Text>}
              rules={[
                {
                  required: true,
                  validator: (_, value) =>
                    value && value !== '<p></p>' && value.trim()
                      ? Promise.resolve()
                      : Promise.reject('Enter description'),
                },
              ]}
            >
              <div>
                {editor && <MenuBar editor={editor} />}
                <div style={{
                  border: '1px solid #d9d9d9',
                  borderRadius: 6,
                  padding: 12,
                  minHeight: 200,
                  maxHeight: 400,
                  overflowY: 'auto'
                }}>
                  <EditorContent editor={editor} />
                </div>
              </div>
            </Form.Item>
          </Col>

          <Col xs={24} lg={6}>
            <Form.Item
              name="project_type"
              label={<Text strong>Project Type</Text>}
              rules={[{ required: true, message: 'Select project type' }]}
            >
              <Select placeholder="Select type">
                <Option value="fixed_price">Fixed Price Project</Option>
                <Option value="hourly">Hourly Contract</Option>
                <Option value="long_term">Ongoing / Long-Term Contract</Option>
                <Option value="milestone_based">Milestone-Based Project</Option>
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} lg={6}>
            <Form.Item
              name="freelancer_level"
              label={<Text strong>Freelancer Level</Text>}
              rules={[{ required: true }]}
            >
              <Select placeholder="Select level">
                <Option value="beginner">Beginner</Option>
                <Option value="intermediate">Intermediate</Option>
                <Option value="expert">Expert</Option>
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} lg={6}>
            <Form.Item
              name="visibility"
              label={<Text strong>Visibility</Text>}
              rules={[{ required: true }]}
            >
              <Select placeholder="Select visibility">
                <Option value="public">Public</Option>
                <Option value="invite-only">Invite Only</Option>
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} lg={6}>
            <Form.Item
              name="status"
              label={<Text strong>Status</Text>}
              rules={[{ required: true, message: 'Please select a status' }]}
            >
              <Select placeholder="Select status">
                <Option value="draft">Draft</Option>
                <Option value="active">Active</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="left"><Text strong>Job Classification</Text></Divider>

        <Row gutter={[24, 8]}>
          <Col xs={24} lg={12}>
            <Form.Item
              name="categories"
              label={<Text strong>Category</Text>}
              rules={[{ required: true }]}
            >
              <Select
                showSearch
                placeholder="Select category"
                onSearch={v => handleSearch(v, 'categories')}
                onChange={handleCategoryChange}
                loading={loading.categories}
                filterOption={false}
                allowClear
              >
                {(searchValue ? searchedData : categories).map(cat => (
                  <Option key={cat.id} value={cat.name}>{cat.name}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} lg={12}>
            <Form.Item
              name="subcategories"
              label={<Text strong>Subcategories</Text>}
              extra="Select after choosing a category."
            >
              <Select
                mode="multiple"
                allowClear
                placeholder={form.getFieldValue('categories') ? "Select subcategories" : "Choose category first"}
                loading={loading.subcategories}
                disabled={!form.getFieldValue('categories')}
              >
                {subcategoriesList.map(sub => (
                  <Option key={sub.id} value={sub.name}>{sub.name}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item
              name="skills"
              label={<Text strong>Required Skills</Text>}
              rules={[{ required: true, message: 'Select at least one skill' }]}
            >
              <Select
                mode="multiple"
                showSearch
                allowClear
                placeholder="e.g., React, Node.js"
                onSearch={v => handleSearch(v, 'skills')}
                loading={loading.skills}
                filterOption={false}
              >
                {(searchValue ? searchedData : skills).map(s => (
                  <Option key={s.id} value={s.name}>{s.name}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item
              name="tags"
              label={<Text strong>Tags</Text>}
              rules={[{ required: true, message: 'Select at least one tag' }]}
            >
              <Select
                mode="multiple"
                showSearch
                allowClear
                placeholder="e.g., Frontend, Remote"
                onSearch={v => handleSearch(v, 'tags')}
                loading={loading.tags}
                filterOption={false}
              >
                {(searchValue ? searchedData : tags).map(t => (
                  <Option key={t.id} value={t.name}>{t.name}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row justify="end" style={{ marginTop: 32 }}>
          <Space>
            {!initialValues && draftValues && (
              <Button danger onClick={handleClearForm} size="large">
                Start Over
              </Button>
            )}
            <Button onClick={handleModalCancel} size="large">Cancel</Button>
            <Button type="primary" htmlType="submit" size="large">
              {initialValues ? 'Update Job' : 'Create Job'}
            </Button>
          </Space>
        </Row>
      </Form>
    </Modal>
  );
};

export default PostJobs;