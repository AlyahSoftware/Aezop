import React, { useEffect, useState, useRef } from 'react';
import { Modal, Form, Input, Select, Upload, Button, message, Switch } from 'antd';
import { UploadOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';

const { Option } = Select;

const flattenCategoriesForSelect = (cats) => {
    let flat = [];
    cats.forEach((cat) => {
        flat.push({ id: cat.id, name: cat.name });
        if (cat.children) {
            flat = [...flat, ...flattenCategoriesForSelect(cat.children)];
        }
    });
    return flat;
};

const isDescendant = (potentialAncestor, categoryToCheck, allCategories) => {
    if (!potentialAncestor || !categoryToCheck) return false;

    const findInSubtree = (nodes) => {
        for (const node of nodes) {
            if (String(node.id) === String(categoryToCheck.id)) {
                return true;
            }
            if (node.children && node.children.length > 0) {
                if (findInSubtree(node.children)) {
                    return true;
                }
            }
        }
        return false;
    };

    const findNodeById = (id, nodes) => {
        for (const node of nodes) {
            if (String(node.id) === String(id)) {
                return node;
            }
            if (node.children && node.children.length > 0) {
                const found = findNodeById(id, node.children);
                if (found) return found;
            }
        }
        return null;
    };

    const ancestorNode = findNodeById(potentialAncestor.id, allCategories);
    if (ancestorNode && ancestorNode.children && ancestorNode.children.length > 0) {
        return findInSubtree(ancestorNode.children);
    }
    return false;
};

const CategoryFormModal = ({
  visible,
  onCancel,
  onSave,
  editingCategory,
  categories,
  loading,
  mode,
  initialParentId,
  generateSlug
}) => {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const isSlugManuallyEdited = useRef(false);

  useEffect(() => {
    if (visible) {
      isSlugManuallyEdited.current = false;
      if (editingCategory) {
        form.setFieldsValue({
          name: editingCategory.name,
          slug: editingCategory.slug,
          parent_id: editingCategory.parent_id,
          is_featured: editingCategory.is_featured,
        });
        setFileList(
          editingCategory.icon_url
            ? [{
                uid: '-1',
                name: 'category-icon',
                status: 'done',
                url: editingCategory.icon_url,
              }]
            : []
        );
      } else {
        form.resetFields();
        setFileList([]);
        if (mode === 'add_sub') {
          form.setFieldsValue({ parent_id: initialParentId, is_featured: false });
        } else {
          form.setFieldsValue({ parent_id: null, is_featured: false });
        }
        form.setFieldsValue({ slug: '' });
      }
    }
  }, [visible, editingCategory, form, mode, initialParentId]);

  const beforeUpload = (file) => {
    const isImage = file.type.startsWith('image/') || file.type === 'image/svg+xml';
    if (!isImage) {
      message.error('You can only upload image files (PNG, JPG, SVG)!');
      return Upload.LIST_IGNORE;
    }

    const isLt2MB = file.size / 1024 / 1024 < 2;
    if (!isLt2MB) {
      message.error('Image must be smaller than 2MB!');
      return Upload.LIST_IGNORE;
    }

    return false;
  };

  const handleUploadChange = ({ fileList: newFileList }) => {
    setFileList(newFileList.slice(-1));
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('slug', values.slug);
      formData.append('is_featured', values.is_featured ? '1' : '0');

      if (values.parent_id !== undefined && values.parent_id !== null && values.parent_id !== '') {
        formData.append('parent_id', values.parent_id);
      }

      if (fileList.length > 0 && fileList[0].originFileObj) {
        formData.append('icon', fileList[0].originFileObj);
      } else if (editingCategory && fileList.length === 0 && editingCategory.icon_url) {
        formData.append('clear_icon', 'true');
      }

      onSave(formData, editingCategory?.id);
    } catch (errorInfo) {
      console.log('Failed:', errorInfo);
    }
  };

  const handleFieldsChange = (changedFields) => {
    const nameField = changedFields.find(field => field.name[0] === 'name');
    const slugField = changedFields.find(field => field.name[0] === 'slug');

    if (slugField && slugField.name[0] === 'slug' && form.isFieldTouched('slug')) {
      isSlugManuallyEdited.current = true;
    }

    if (nameField && nameField.name[0] === 'name' && generateSlug) {
      const currentSlugValue = form.getFieldValue('slug');
      const generatedSlug = generateSlug(nameField.value || '');

      if (!isSlugManuallyEdited.current || currentSlugValue === '') {
        form.setFieldsValue({ slug: generatedSlug });
        if (currentSlugValue === '') {
          isSlugManuallyEdited.current = false;
        }
      }
    }
  };

  const getModalTitle = () => {
    if (editingCategory) {
      return editingCategory.parent_id ? 'Edit Sub-Category' : 'Edit Category';
    }
    if (mode === 'add_root') {
      return 'Add New Root Category';
    }
    if (mode === 'add_sub') {
      return 'Add New Sub-Category';
    }
    return 'Manage Category';
  };

  const showParentCategoryField = () => {
    if (mode === 'add_sub') return true;
    if (mode === 'edit' && editingCategory?.parent_id) return true;
    return false;
  };

  return (
    <Modal
      title={getModalTitle()}
      open={visible}
      onOk={handleOk}
      onCancel={onCancel}
      confirmLoading={loading}
      destroyOnClose
      width={800}
    >
      <Form
        form={form}
        layout="vertical"
        name="categoryForm"
        initialValues={{ parent_id: null, is_featured: false }}
        onFieldsChange={handleFieldsChange}
      >
        <Form.Item
          name="name"
          label={editingCategory?.parent_id ? 'Sub-Category Name' : 'Category Name'}
          rules={[{ required: true, message: 'Please enter name' }]}
        >
          <Input placeholder={editingCategory?.parent_id ? 'e.g., Frontend Frameworks' : 'e.g., Web Development'} />
        </Form.Item>

        <Form.Item
          name="slug"
          label="Slug"
          rules={[
            { required: true, message: 'Please enter slug' },
            { pattern: /^[a-z0-9-]+$/, message: 'Slug can only contain lowercase letters, numbers, and hyphens.' },
          ]}
        >
          <Input placeholder={editingCategory?.parent_id ? 'e.g., frontend-frameworks' : 'e.g., web-development'} />
        </Form.Item>

        {showParentCategoryField() && (
          <Form.Item
            name="parent_id"
            label="Parent Category"
            rules={mode === 'add_sub' ? [{ required: true, message: 'Please select a parent category' }] : []}
          >
            <Select 
              placeholder="Select a parent category" 
              allowClear={mode === 'edit'}
              disabled={mode === 'add_sub'}
            >
              {flattenCategoriesForSelect(categories)
                .filter(
                  (cat) =>
                    !editingCategory ||
                    (String(cat.id) !== String(editingCategory.id) && !isDescendant(editingCategory, cat, categories))
                )
                .map((category) => (
                  <Option key={category.id} value={category.id}>
                    {category.name}
                  </Option>
                ))}
            </Select>
          </Form.Item>
        )}

        <Form.Item label={editingCategory?.parent_id ? 'Sub-Category Icon' : 'Category Icon'} extra="Supports PNG, JPG, SVG (max 2MB)">
          <Upload
            listType="picture-card"
            fileList={fileList}
            beforeUpload={beforeUpload}
            onChange={handleUploadChange}
            onRemove={() => setFileList([])}
            maxCount={1}
            accept="image/*"
            showUploadList={{
              showPreviewIcon: true,
              showRemoveIcon: true,
              showDownloadIcon: false
            }}
          >
            {fileList.length < 1 && (
              <div>
                <UploadOutlined />
                <div style={{ marginTop: 8 }}>Upload</div>
              </div>
            )}
          </Upload>
        </Form.Item>

        <Form.Item name="is_featured" label="Featured Category" valuePropName="checked">
          <Switch 
            checkedChildren={<CheckOutlined />} 
            unCheckedChildren={<CloseOutlined />}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default CategoryFormModal;