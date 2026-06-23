import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Form, Input, Button, Select, Upload, Steps, Divider, Typography, Space,
  Collapse, InputNumber, Tooltip, Row, Col, Grid, Cascader, message, notification, Modal, Tabs
} from 'antd';
import {
  PlusOutlined, DeleteOutlined, LockOutlined, LinkOutlined,
  BoldOutlined, ItalicOutlined, UnderlineOutlined, AlignLeftOutlined,
  AlignCenterOutlined, AlignRightOutlined, UnorderedListOutlined, OrderedListOutlined,
  FontSizeOutlined, FontColorsOutlined, HighlightOutlined
} from '@ant-design/icons';
import debounce from 'lodash.debounce';
import axios from "../../../../api/axiosConfig.js";
import { fetchCsrfToken } from '../../../../services/api';
import { beforeUpload, normFile } from '../../../../utils/fileUpload';
import Placeholder from '@tiptap/extension-placeholder';

// Tiptap Imports
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import FontFamily from '@tiptap/extension-font-family';
import { Extension } from '@tiptap/core';
import './GigCreateEditModal.css';

// === DRAFT KEY FOR CREATE MODE ONLY ===
const DRAFT_KEY_NEW = 'gig-draft-new';

// Custom FontSize Extension
const FontSize = Extension.create({
  name: 'fontSize',
  addOptions() {
    return {
      types: ['textStyle'],
      fontSizes: ['12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px'],
    };
  },
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: element => element.style.fontSize || null,
            renderHTML: attributes => {
              if (!attributes.fontSize) return {};
              return { style: `font-size: ${attributes.fontSize}` };
            },
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setFontSize: fontSize => ({ chain }) => chain().setMark('textStyle', { fontSize }).run(),
      unsetFontSize: () => ({ chain }) => chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run(),
    };
  },
});

// Tiptap Toolbar
const TiptapToolbar = ({ editor }) => {
  if (!editor) return null;

  return (
    <div className="tiptap-toolbar" style={{
      marginBottom: '8px',
      padding: '12px',
      border: '1px solid #d9d9d9',
      borderRadius: '6px 6px 0 0',
      backgroundColor: '#fafafa',
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px',
      alignItems: 'center'
    }}>
      <Select
        value={editor.getAttributes('textStyle').fontFamily || 'Inter'}
        onChange={(value) => editor.chain().focus().setFontFamily(value).run()}
        style={{ width: 140 }}
        size="small"
        options={[
          { value: 'Inter', label: 'Inter' },
          { value: 'Arial', label: 'Arial' },
          { value: 'Georgia', label: 'Georgia' },
          { value: 'Times New Roman', label: 'Times New Roman' },
          { value: 'Courier New', label: 'Courier New' },
          { value: 'Verdana', label: 'Verdana' },
        ]}
      />

      <Select
        value={editor.getAttributes('textStyle').fontSize || '14px'}
        onChange={(value) => editor.chain().focus().setFontSize(value).run()}
        style={{ width: 80 }}
        size="small"
        options={[
          { value: '12px', label: '12px' },
          { value: '14px', label: '14px' },
          { value: '16px', label: '16px' },
          { value: '18px', label: '18px' },
          { value: '20px', label: '20px' },
          { value: '24px', label: '24px' },
          { value: '28px', label: '28px' },
          { value: '32px', label: '32px' },
        ]}
        suffixIcon={<FontSizeOutlined />}
      />

      <Select
        value={editor.isActive('heading', { level: 1 }) ? 'h1' :
                editor.isActive('heading', { level: 2 }) ? 'h2' :
                editor.isActive('heading', { level: 3 }) ? 'h3' :
                editor.isActive('heading', { level: 4 }) ? 'h4' :
                editor.isActive('heading', { level: 5 }) ? 'h5' :
                editor.isActive('heading', { level: 6 }) ? 'h6' : 'paragraph'}
        onChange={(value) => {
          if (value === 'paragraph') {
            editor.chain().focus().setParagraph().run();
          } else {
            const level = parseInt(value.replace('h', ''));
            editor.chain().focus().toggleHeading({ level }).run();
          }
        }}
        style={{ width: 110 }}
        size="small"
        options={[
          { value: 'paragraph', label: 'Paragraph' },
          { value: 'h1', label: 'Heading 1' },
          { value: 'h2', label: 'Heading 2' },
          { value: 'h3', label: 'Heading 3' },
          { value: 'h4', label: 'Heading 4' },
          { value: 'h5', label: 'Heading 5' },
          { value: 'h6', label: 'Heading 6' },
        ]}
      />

      <Button.Group>
        <Button type={editor.isActive('bold') ? 'primary' : 'default'} onClick={() => editor.chain().focus().toggleBold().run()} icon={<BoldOutlined />} size="small" />
        <Button type={editor.isActive('italic') ? 'primary' : 'default'} onClick={() => editor.chain().focus().toggleItalic().run()} icon={<ItalicOutlined />} size="small" />
        <Button type={editor.isActive('underline') ? 'primary' : 'default'} onClick={() => editor.chain().focus().toggleUnderline().run()} icon={<UnderlineOutlined />} size="small" />
        <Button type={editor.isActive('highlight') ? 'primary' : 'default'} onClick={() => editor.chain().focus().toggleHighlight().run()} icon={<HighlightOutlined />} size="small" />
      </Button.Group>

      <Button.Group>
        <Button type={editor.isActive({ textAlign: 'left' }) ? 'primary' : 'default'} onClick={() => editor.chain().focus().setTextAlign('left').run()} icon={<AlignLeftOutlined />} size="small" />
        <Button type={editor.isActive({ textAlign: 'center' }) ? 'primary' : 'default'} onClick={() => editor.chain().focus().setTextAlign('center').run()} icon={<AlignCenterOutlined />} size="small" />
        <Button type={editor.isActive({ textAlign: 'right' }) ? 'primary' : 'default'} onClick={() => editor.chain().focus().setTextAlign('right').run()} icon={<AlignRightOutlined />} size="small" />
      </Button.Group>

      <Button.Group>
        <Button type={editor.isActive('bulletList') ? 'primary' : 'default'} onClick={() => editor.chain().focus().toggleBulletList().run()} icon={<UnorderedListOutlined />} size="small" />
        <Button type={editor.isActive('orderedList') ? 'primary' : 'default'} onClick={() => editor.chain().focus().toggleOrderedList().run()} icon={<OrderedListOutlined />} size="small" />
      </Button.Group>

      <div style={{ display: 'flex', alignItems: 'center' }}>
        <FontColorsOutlined style={{ marginRight: '4px' }} />
        <input
          type="color"
          onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
          value={editor.getAttributes('textStyle').color || '#000000'}
          style={{ width: '30px', height: '26px', cursor: 'pointer' }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center' }}>
        <HighlightOutlined style={{ marginRight: '4px' }} />
        <input
          type="color"
          onChange={(e) => editor.chain().focus().setHighlight({ color: e.target.value }).run()}
          value={editor.getAttributes('highlight').color || '#fffbeb'}
          style={{ width: '30px', height: '26px', cursor: 'pointer' }}
        />
      </div>
    </div>
  );
};

// FIXED TiptapEditor Component
const TiptapEditor = ({ value, onChange, placeholder, disabled }) => {
  const isPropUpdate = useRef(false);
  const debouncedOnChange = useMemo(
    () => debounce((html) => onChange(html), 300),
    [onChange]
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3, 4, 5, 6] } }),
      Underline,
      TextStyle,
      FontSize,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      FontFamily.configure({ types: ['textStyle'] }),
      Placeholder.configure({ placeholder: placeholder || 'Write something...' }),
    ],
    content: value || '',
    editable: !disabled,
    onUpdate: ({ editor }) => {
      if (isPropUpdate.current) return;
      debouncedOnChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;

    const currentHTML = editor.getHTML();
    const shouldUpdate = value !== currentHTML;

    if (shouldUpdate && (!editor.isFocused || !currentHTML)) {
      isPropUpdate.current = true;
      editor.commands.setContent(value || '', false);
      editor.commands.focus('end');
      isPropUpdate.current = false;
    }
  }, [value, editor]);

  useEffect(() => {
    return () => debouncedOnChange.cancel();
  }, [debouncedOnChange]);

  useEffect(() => {
    if (editor) editor.setEditable(!disabled);
  }, [disabled, editor]);

  return (
    <div className="tiptap-editor-container" style={{ border: '1px solid #d9d9d9', borderRadius: '6px' }}>
      <TiptapToolbar editor={editor} />
      <div style={{
        padding: '16px',
        minHeight: '250px',
        maxHeight: '400px',
        overflowY: 'auto',
        borderTop: '1px solid #d9d9d9',
        borderRadius: '0 0 6px 6px',
        fontSize: '14px',
        lineHeight: '1.6'
      }}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
};

// Main Modal Component
const { Step } = Steps;
const { Title } = Typography;
const { Panel } = Collapse;
const { TextArea } = Input;
const { useBreakpoint } = Grid;

const GigCreateEditModal = ({ visible, onCancel, onSuccess, isEditMode, gigId, showAlert }) => {
  const screens = useBreakpoint();
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [tagsLoading, setTagsLoading] = useState(false);
  const [tags, setTags] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [activePackageTab, setActivePackageTab] = useState('basic');

  // -----------------------------------------------------------------
  // DRAFT AUTO-SAVE – ONLY FOR CREATE MODE
  // -----------------------------------------------------------------
  const debouncedSave = useCallback(
    debounce((values) => {
      if (isEditMode) return; // Never save edit data as create draft
      try {
        localStorage.setItem(DRAFT_KEY_NEW, JSON.stringify(values));
      } catch (e) {
        console.warn('Create-draft save failed', e);
      }
    }, 800),
    [isEditMode]
  );

  // -----------------------------------------------------------------
  // Load draft (create) or gig data (edit) when modal opens
  // -----------------------------------------------------------------
  useEffect(() => {
    if (!visible) return;

    const loadData = async () => {
      if (isEditMode && gigId) {
        // ----- EDIT MODE ------------------------------------------------
        setLoading(true);
        try {
          const response = await axios.get(`/gigs/${gigId}`);
          const gigData = response.data;

          const featuredImageForForm = gigData.featured_image
            ? [{ uid: '-1', name: 'featured_image.jpg', status: 'done', url: gigData.featured_image }]
            : [];
          const galleryImagesForForm = Array.isArray(gigData.gallery_images)
            ? gigData.gallery_images.map((url, i) => ({ uid: `gallery-${i}`, name: `image${i}.jpg`, status: 'done', url }))
            : [];

          form.setFieldsValue({
            ...gigData,
            category_ids: [gigData.category_id, gigData.subcategory_id].filter(Boolean),
            requirements: Array.isArray(gigData.requirements) ? gigData.requirements : [],
            faqs: Array.isArray(gigData.faqs) ? gigData.faqs : [],
            tags: Array.isArray(gigData.tags) ? gigData.tags.map(tag => tag.id) : [],
            featured_image: featuredImageForForm,
            gallery_images: galleryImagesForForm,
            basic_descriptions: gigData.basic_descriptions?.length ? gigData.basic_descriptions : [''],
            standard_descriptions: gigData.standard_descriptions || [],
            premium_descriptions: gigData.premium_descriptions || [],
            description: gigData.description || '',
          });
        } catch (error) {
          showAlert?.('Failed to load gig details for editing.', 'error');
          onCancel();
        } finally {
          setLoading(false);
        }
        return; // Do NOT load create draft in edit mode
      }

      // ----- CREATE MODE ------------------------------------------------
      const saved = localStorage.getItem(DRAFT_KEY_NEW);
      if (saved) {
        try {
          const draft = JSON.parse(saved);
          form.setFieldsValue(draft);
          const hasStandard = draft.standard_price;
          const hasPremium = draft.premium_price;
          setActivePackageTab(
            hasPremium ? 'premium' : hasStandard ? 'standard' : 'basic'
          );
        } catch (e) {
          console.warn('Failed to parse create-draft', e);
        }
      } else {
        // Fresh form
        form.resetFields();
        form.setFieldsValue({
          status: 'draft',
          basic_price: 5,
          basic_revisions: 1,
          basic_descriptions: [''],
          requirements: [],
          faqs: [],
          description: '',
        });
      }
    };

    loadData();
  }, [visible, isEditMode, gigId, form, onCancel, showAlert]);

  // -----------------------------------------------------------------
  // Clear draft on page refresh / unload
  // -----------------------------------------------------------------
  useEffect(() => {
    const clearOnUnload = () => localStorage.removeItem(DRAFT_KEY_NEW);
    window.addEventListener('beforeunload', clearOnUnload);
    return () => window.removeEventListener('beforeunload', clearOnUnload);
  }, []);

  const fetchRootCategories = useCallback(async () => {
    try {
      const response = await axios.get('/categories/root');
      const rootCategories = Array.isArray(response.data) ? response.data : [];
      setCategoryOptions(rootCategories.map(cat => ({
        value: cat.id,
        label: cat.name,
        isLeaf: false,
      })));
    } catch (error) {
      console.error('Failed to load categories:', error.response?.data || error.message);
    }
  }, []);

  const fetchSubcategories = async (categoryId) => {
    if (!categoryId) return [];
    try {
      const response = await axios.get(`/categories/sub?parent_id=${categoryId}`);
      const processed = Array.isArray(response.data)
        ? response.data.map(sub => ({ ...sub, parent_id: sub.parent_id ? parseInt(sub.parent_id) : null }))
        : [];
      const id = typeof categoryId === 'string' ? parseInt(categoryId) : categoryId;
      return processed.filter(sub => sub.parent_id === id);
    } catch (err) {
      console.error('Error fetching subcategories:', err);
      return [];
    }
  };

  const fetchTags = useCallback(async (search = '') => {
    setTagsLoading(true);
    try {
      const response = await axios.get('/tags', { params: { search, page: 1, pageSize: 100 } });
      setTags(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Failed to load tags:', error.response?.data || error.message);
    } finally {
      setTagsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      fetchRootCategories();
      fetchTags();
    }
  }, [visible, fetchRootCategories, fetchTags]);

  const handleFormSubmit = async () => {
    setLoading(true);
    try {
      await form.validateFields();
      const values = form.getFieldsValue(true);
      const formData = new FormData();
      await fetchCsrfToken();

      if (values.category_ids && values.category_ids.length === 2) {
        formData.append('category_id', values.category_ids[0]);
        formData.append('subcategory_id', values.category_ids[1]);
      }

      Object.entries(values).forEach(([key, value]) => {
        if (value === undefined || value === null || key === 'category_ids') return;
        if ((key === 'requirements' || key === 'faqs') && Array.isArray(value)) {
          value.forEach((item, index) => {
            if (item) Object.entries(item).forEach(([itemKey, itemValue]) => formData.append(`${key}[${index}][${itemKey}]`, itemValue ?? ''));
          });
        } else if (key.endsWith('_descriptions') && Array.isArray(value)) {
          value.forEach((desc, index) => {
            if (desc) formData.append(`${key}[${index}]`, desc);
          });
        } else if (key === 'tags' && Array.isArray(value)) {
          value.forEach(tagId => formData.append('tags[]', tagId));
        } else if (key === 'gallery_images' && Array.isArray(value)) {
          value.forEach(file => {
            if (file.originFileObj) formData.append('gallery_images[]', file.originFileObj);
          });
        } else if (key === 'featured_image' && Array.isArray(value) && value[0]?.originFileObj) {
          formData.append('featured_image', value[0].originFileObj);
        } else if (key !== 'featured_image' && key !== 'gallery_images') {
          formData.append(key, value);
        }
      });

      formData.append('status', values.status || 'draft');

      const url = isEditMode ? `/gigs/${gigId}` : '/gigs';
      if (isEditMode) formData.append('_method', 'PUT');
      await axios.post(url, formData, { headers: { 'Content-Type': 'multipart/form-data' } });

      // === CLEAR DRAFT ON SUCCESS (create mode only) ===
      localStorage.removeItem(DRAFT_KEY_NEW);
      onSuccess();
    } catch (error) {
      const errorMsg = error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} gig.`;
      const validationErrors = error.response?.data?.errors;
      let description = errorMsg;
      if (validationErrors) {
        description = (
          <div>
            {errorMsg}
            <ul style={{ textAlign: 'left', paddingLeft: 20 }}>
              {Object.values(validationErrors).map((err, i) => <li key={i}>{err[0]}</li>)}
            </ul>
          </div>
        );
      }
      notification.error({ message: 'Submission Failed', description });
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async () => {
    try {
      const stepFields = [
        ['title', 'category_ids', 'description', 'tags'],
        ['basic_price', 'basic_delivery_time', 'basic_revisions', 'basic_descriptions'],
        [],
        ['featured_image', 'status'],
      ];
      const values = form.getFieldsValue();
      if (values.standard_price) stepFields[1].push('standard_delivery_time', 'standard_revisions', 'standard_descriptions');
      if (values.premium_price) stepFields[1].push('premium_delivery_time', 'premium_revisions', 'premium_descriptions');

      await form.validateFields(stepFields[currentStep]);
      setCurrentStep(currentStep + 1);
    } catch (errorInfo) {
      if (errorInfo.errorFields?.length > 0) {
        form.scrollToField(errorInfo.errorFields[0].name, { behavior: 'smooth', block: 'center' });
        message.error('Please correct the highlighted errors to continue.');
      } else {
        message.error('Please complete all mandatory fields to continue.');
      }
    }
  };

  const loadCategoryData = async (selectedOptions) => {
    const targetOption = selectedOptions[selectedOptions.length - 1];
    targetOption.loading = true;
    const subcategories = await fetchSubcategories(targetOption.value);
    targetOption.loading = false;
    if (subcategories.length) {
      targetOption.children = subcategories.map(sub => ({
        value: sub.id,
        label: sub.name,
        isLeaf: true,
      }));
    } else {
      targetOption.isLeaf = true;
    }
    setCategoryOptions([...categoryOptions]);
  };

  // Render Steps
  const renderBasicInfoStep = () => (
    <>
      <Form.Item name="title" label="Gig Title" rules={[{ required: true, message: 'Please enter a gig title' }, { max: 80, message: 'Title cannot exceed 80 characters' }]}>
        <Input placeholder="e.g., I will design a professional logo for your business" maxLength={80} showCount disabled={loading} />
      </Form.Item>
      <Form.Item name="category_ids" label="Category" rules={[{ type: 'array', required: true, message: 'Please select a category and subcategory' }]}>
        <Cascader options={categoryOptions} loadData={loadCategoryData} changeOnSelect placeholder="Select a category..." disabled={loading} />
      </Form.Item>
      <Form.Item name="description" label="Description" rules={[{ required: true, message: 'Please enter a description' }]}>
        <TiptapEditor placeholder="Describe your gig in detail..." disabled={loading} />
      </Form.Item>
      <Form.Item name="tags" label="Tags (Max 5)" rules={[{ type: 'array', max: 5, message: 'You can select up to 5 tags' }]}>
        <Select mode="multiple" placeholder="Search and select tags" loading={tagsLoading} onSearch={debounce(fetchTags, 300)} onFocus={() => fetchTags('')} filterOption={false} allowClear disabled={loading}>
          {tags.map(tag => <Select.Option key={tag.id} value={tag.id}>{tag.name}</Select.Option>)}
        </Select>
      </Form.Item>
    </>
  );

  const renderPricingStep = () => {
    const renderPackageForm = (level) => {
      const isOptional = level !== 'basic';
      const packageTitle = `Aezop ${level.charAt(0).toUpperCase() + level.slice(1)}`;

      return (
        <div style={{ padding: '0 8px' }}>
          <Row gutter={24}>
            <Col xs={24} sm={12}>
              <Form.Item label="Delivery Time" name={`${level}_delivery_time`} rules={[{ required: !isOptional || form.getFieldValue(`${level}_price`), message: 'Delivery time is required' }]}>
                <Input placeholder="e.g., 3 days" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item label="Revisions" name={`${level}_revisions`} rules={[{ required: !isOptional || form.getFieldValue(`${level}_price`), message: 'Revisions are required' }]}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Divider orientation="left" plain>{`Add ${packageTitle} Features`}</Divider>
          <Form.List name={`${level}_descriptions`} rules={[{ validator: async (_, descriptions) => {
            if (!isOptional || form.getFieldValue(`${level}_price`)) {
              if (!descriptions || !descriptions.some(d => d?.trim())) {
                return Promise.reject(new Error('At least one feature is required.'));
              }
            }
          }}]}>
            {(fields, { add, remove }, { errors }) => (
              <>
                {fields.map((field) => (
                  <Space key={field.key} align="baseline" style={{ display: 'flex', marginBottom: 8 }}>
                    <Form.Item {...field} style={{ flexGrow: 1 }} rules={[{ required: !isOptional || form.getFieldValue(`${level}_price`), message: 'Feature cannot be empty' }]}>
                      <Input placeholder="e.g., Source File Included" />
                    </Form.Item>
                    <DeleteOutlined onClick={() => remove(field.name)} />
                  </Space>
                ))}
                <Button type="dashed" onClick={() => add('')} block icon={<PlusOutlined />}>Add Feature</Button>
                <div style={{ color: 'red', marginTop: '4px' }}>{errors.map(e => <div key={e}>{e}</div>)}</div>
              </>
            )}
          </Form.List>
          <Divider>Price</Divider>
          <Form.Item name={`${level}_price`} rules={[
            { required: !isOptional, message: 'Price is required' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value) return Promise.resolve();
                const basic = getFieldValue('basic_price');
                const standard = getFieldValue('standard_price');
                if (level === 'standard' && value <= basic) return Promise.reject(new Error('Must be > Basic price'));
                if (level === 'premium' && standard && value <= standard) return Promise.reject(new Error('Must be > Standard price'));
                return Promise.resolve();
              },
            }),
          ]}>
            <InputNumber
              placeholder={isOptional ? "Optional: Leave blank to disable" : "Required"}
              min={0}
              formatter={(v) => v ? `ETB ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
              parser={(v) => v.replace(/ETB\s?|(,*)/g, '')}
              style={{ width: '100%' }}
              onChange={() => isOptional && form.validateFields([`${level}_delivery_time`, `${level}_revisions`, `${level}_descriptions`])}
            />
          </Form.Item>
        </div>
      );
    };

    return (
      <Form.Item noStyle shouldUpdate>
        {({ getFieldValue }) => {
          const isBasicComplete = getFieldValue('basic_price') && getFieldValue('basic_delivery_time') && getFieldValue('basic_revisions') !== undefined && getFieldValue('basic_descriptions')?.some(d => d);
          const isStandardComplete = getFieldValue('standard_price') && getFieldValue('standard_delivery_time') && getFieldValue('standard_revisions') !== undefined && getFieldValue('standard_descriptions')?.some(d => d);

          const tabItems = [
            { key: 'basic', label: 'Aezop Basic', children: renderPackageForm('basic') },
            { key: 'standard', label: (<Tooltip title={!isBasicComplete ? 'Complete Basic to unlock' : ''}><Space>{!isBasicComplete && <LockOutlined />} Aezop Standard</Space></Tooltip>), children: renderPackageForm('standard'), disabled: !isBasicComplete },
            { key: 'premium', label: (<Tooltip title={!isStandardComplete ? 'Complete Standard to unlock' : ''}><Space>{!isStandardComplete && <LockOutlined />} Aezop Premium</Space></Tooltip>), children: renderPackageForm('premium'), disabled: !isStandardComplete },
          ];

          return <Tabs activeKey={activePackageTab} onChange={setActivePackageTab} items={tabItems} type="card" />;
        }}
      </Form.Item>
    );
  };

  const renderRequirementsStep = () => (
    <>
      <Title level={4}>Essential Guidelines</Title>
      <Form.List name="requirements">
        {(fields, { add, remove }) => (
          <>
            {fields.map(({ key, name, ...rest }) => (
              <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                <Form.Item {...rest} name={[name, 'question']} rules={[{ required: true, message: 'Missing question' }]} style={{ flexGrow: 1 }}>
                  <Input placeholder="What info do you need?" disabled={loading} />
                </Form.Item>
                <Form.Item {...rest} name={[name, 'type']} initialValue="text">
                  <Select style={{ width: 120 }} options={[{ value: 'text', label: 'Text' }, { value: 'file', label: 'File' }]} disabled={loading} />
                </Form.Item>
                <DeleteOutlined onClick={() => remove(name)} style={{ opacity: loading ? 0.5 : 1, pointerEvents: loading ? 'none' : 'auto' }} />
              </Space>
            ))}
            <Form.Item>
              <Button type="dashed" onClick={() => add({ question: '', type: 'text' })} block icon={<PlusOutlined />} disabled={loading}>Add Requirement</Button>
            </Form.Item>
          </>
        )}
      </Form.List>
      <Divider />
      <Title level={4}>Frequently Asked Questions</Title>
      <Form.List name="faqs">
        {(fields, { add, remove }) => (
          <>
            {fields.map(({ key, name, ...rest }) => (
              <Collapse key={key} style={{ marginBottom: 8 }}>
                <Panel header={<Form.Item {...rest} name={[name, 'question']} noStyle rules={[{ required: true }]}><Input placeholder="Question" bordered={false} disabled={loading} /></Form.Item>} extra={<DeleteOutlined onClick={() => remove(name)} style={{ opacity: loading ? 0.5 : 1, pointerEvents: loading ? 'none' : 'auto' }} />}>
                  <Form.Item {...rest} name={[name, 'answer']} noStyle rules={[{ required: true }]}><TextArea placeholder="Answer" rows={3} disabled={loading} /></Form.Item>
                </Panel>
              </Collapse>
            ))}
            <Form.Item>
              <Button type="dashed" onClick={() => add({ question: '', answer: '' })} block icon={<PlusOutlined />} disabled={loading}>Add FAQ</Button>
            </Form.Item>
          </>
        )}
      </Form.List>
    </>
  );

  const renderMediaStep = () => (
    <>
      <Title level={4}>Showcase Your Gig</Title>
      <Form.Item name="featured_image" label="Featured Image" valuePropName="fileList" getValueFromEvent={normFile} rules={[{ required: !isEditMode, message: 'Please upload a featured image' }]}>
        <Upload listType="picture-card" maxCount={1} beforeUpload={beforeUpload} customRequest={({ onSuccess }) => onSuccess("ok")} disabled={loading}>
          <PlusOutlined /><div style={{ marginTop: 8 }}>Upload</div>
        </Upload>
      </Form.Item>
      <Form.Item name="gallery_images" label="Gallery Images (Max 3)" valuePropName="fileList" getValueFromEvent={normFile}>
        <Upload listType="picture-card" maxCount={3} multiple beforeUpload={beforeUpload} customRequest={({ onSuccess }) => onSuccess("ok")} disabled={loading}>
          <PlusOutlined /><div style={{ marginTop: 8 }}>Upload</div>
        </Upload>
      </Form.Item>
      <Form.Item name="video_link" label="Video / External URL (Optional)">
        <Input placeholder="https://example.com/your-portfolio" prefix={<LinkOutlined />} disabled={loading} />
      </Form.Item>
      <Divider />
      <Title level={4}>Publish</Title>
      <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Please select a status' }]}>
        <Select placeholder="Set the final status for this gig" disabled={loading}>
          <Select.Option value="draft">Save as Draft</Select.Option>
          <Select.Option value="active">Publish Gig (Submit for review)</Select.Option>
        </Select>
      </Form.Item>
    </>
  );

  return (
    <Modal
      title={isEditMode ? 'Edit Gig' : 'Create New Gig'}
      open={visible}
      width={screens.md ? 1000 : '95vw'}
      style={{ top: 20 }}
      onCancel={onCancel}
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
          <Button disabled={currentStep === 0 || loading} onClick={() => setCurrentStep(currentStep - 1)}>Back</Button>
          {currentStep < 3 ? (
            <Button type="primary" onClick={handleNext} disabled={loading}>Next</Button>
          ) : (
            <Button type="primary" onClick={handleFormSubmit} loading={loading}>{isEditMode ? 'Update Gig' : 'Create Gig'}</Button>
          )}
        </div>
      }
      destroyOnClose
    >
      <Steps current={currentStep} style={{ marginBottom: 24 }} size="small">
        <Step title="Basic Info" />
        <Step title="Pricing & Scope" />
        <Step title="Requirements & FAQ" />
        <Step title="Media & Publish" />
      </Steps>
      <Form
        form={form}
        layout="vertical"
        name="gigForm"
        initialValues={{ status: 'draft', basic_price: 5, basic_revisions: 1, basic_descriptions: [''], requirements: [], faqs: [], description: '' }}
        onValuesChange={(_, allValues) => debouncedSave(allValues)}
      >
        <div style={{ display: currentStep === 0 ? 'block' : 'none' }}>{renderBasicInfoStep()}</div>
        <div style={{ display: currentStep === 1 ? 'block' : 'none' }}>{renderPricingStep()}</div>
        <div style={{ display: currentStep === 2 ? 'block' : 'none' }}>{renderRequirementsStep()}</div>
        <div style={{ display: currentStep === 3 ? 'block' : 'none' }}>{renderMediaStep()}</div>
      </Form>
    </Modal>
  );
};

export default GigCreateEditModal;