/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, Upload, message, Spin } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { requestSkillVerification, updateSkillVerification, fetchSkillId } from '../../../services/api';

const SkillVerificationForm = ({ visible, onCancel, onOk, mode = 'add', initialValues, freelancerProfileId }) => {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const isEditMode = mode === 'edit';
  const skill = isEditMode ? { id: initialValues?.skill_id, name: initialValues?.skill_name } : initialValues;

  useEffect(() => {
    if (visible) {
      setLoading(true);
      // In edit mode, the initialValues from the admin table are sufficient.
      if (isEditMode) {
        form.setFieldsValue({
          description: initialValues.description,
        });
        if (initialValues.document_url) {
          setFileList([{ uid: '-1', name: 'Existing Document', status: 'done', url: initialValues.document_url }]);
        } else {
          setFileList([]);
        }
        setLoading(false);
      } else {
        // In add mode, fetch the skill ID as before.
        const loadSkillId = async () => {
          if (!freelancerProfileId || !skill?.name) {
            setLoading(false);
            return;
          }
          try {
            const skillData = await fetchSkillId(freelancerProfileId, skill.name);
            form.setFieldsValue({ skill_id: skillData.id, freelancer_profile_id: freelancerProfileId });
          } catch (error) {
            messageApi.error(error.response?.data?.message || 'Failed to initialize skill. Please save your profile first.');
          } finally {
            setLoading(false);
          }
        };
        loadSkillId();
      }
    } else {
      form.resetFields();
      setFileList([]);
    }
  }, [visible, isEditMode, initialValues, freelancerProfileId, form, messageApi, skill?.name]);

  const handleFinish = async (values) => {
    setLoading(true);
    const formData = new FormData();

    // Append common data
    formData.append('description', values.description);

    // Append new file if it exists
    if (fileList.length > 0 && fileList[0].originFileObj) {
      formData.append('document', fileList[0].originFileObj);
    } else if (isEditMode && fileList.length === 0) {
        // Do not append document if in edit mode and no new file is selected
    }
     else {
      messageApi.error('A document file is required.');
      setLoading(false);
      return;
    }

    try {
      if (isEditMode) {
        // For Laravel to handle FormData with PUT/PATCH, we use POST and add a _method field.
        formData.append('_method', 'POST'); 
        await updateSkillVerification(initialValues.id, formData);
        messageApi.success('Verification updated successfully!');
      } else {
        formData.append('freelancer_profile_id', form.getFieldValue('freelancer_profile_id'));
        formData.append('skill_id', form.getFieldValue('skill_id'));
        await requestSkillVerification(formData);
        messageApi.success('Verification request submitted successfully!');
      }
      onOk(); // Callback to refresh data in the parent
    } catch (error) {
      // Error is handled by the API service, but we can add specific logic here if needed
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = ({ fileList: newFileList }) => {
    setFileList(newFileList.slice(-1));
  };

  const title = isEditMode
    ? `Edit Verification for ${skill?.name || 'Skill'}`
    : `Request Verification for ${skill?.name || 'Skill'}`;

  return (
    <>
      {contextHolder}
      <Modal
        title={title}
        open={visible}
        onCancel={onCancel}
        footer={[
          <Button key="back" onClick={onCancel}>Cancel</Button>,
          <Button key="submit" type="primary" loading={loading} onClick={() => form.submit()}>
            {isEditMode ? 'Save Changes' : 'Submit Request'}
          </Button>,
        ]}
      >
        <Spin spinning={loading} tip="Loading data...">
          <Form form={form} layout="vertical" onFinish={handleFinish}>
            {!isEditMode && (
              <>
                <Form.Item name="freelancer_profile_id" label="Profile ID" hidden>
                  <Input />
                </Form.Item>
                <Form.Item name="skill_id" label="Skill ID" hidden>
                  <Input />
                </Form.Item>
              </>
            )}
            <Form.Item
              name="description"
              label="Description"
              rules={[
                { required: true, message: 'Description is required' },
                { max: 1000, message: 'Description cannot exceed 1000 characters' },
              ]}
            >
              <Input.TextArea
                rows={4}
                placeholder="Describe qualifications or evidence for this skill (e.g., certifications, past work)..."
              />
            </Form.Item>
            <Form.Item
              name="document"
              label={`Document ${isEditMode ? '(Upload to replace existing)' : ''}`}
              valuePropName="fileList"
              getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
              rules={[{ required: !isEditMode, message: 'Please upload a document.' }]}
            >
              <Upload
                listType="picture"
                maxCount={1}
                accept="image/jpeg,image/png,application/pdf"
                beforeUpload={() => false}
                onChange={handleFileChange}
                fileList={fileList}
              >
                <Button icon={<UploadOutlined />}>Upload Document</Button>
              </Upload>
            </Form.Item>
          </Form>
        </Spin>
      </Modal>
    </>
  );
};

export default SkillVerificationForm;