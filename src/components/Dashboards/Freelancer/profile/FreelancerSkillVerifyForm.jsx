/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, Upload, message, Spin } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { requestSkillVerification, fetchSkillId } from '../../../../services/api';

const FreelancerSkillVerifyForm = ({ visible, onOk, onCancel, skill, freelancerId, freelancerProfileId }) => {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [skillId, setSkillId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  // Fetch skill ID if not provided
  useEffect(() => {
    const loadSkillId = async () => {
      if (!visible || !freelancerProfileId || !skill?.name) {
        return;
      }
      setLoading(true);
      try {
        if (skill?.id) {
          console.log('Using provided skill ID:', skill.id);
          setSkillId(skill.id);
        } else {
          console.log('Fetching skill ID for:', { freelancerProfileId, skillName: skill.name });
          const skillData = await fetchSkillId(freelancerProfileId, skill.name);
          console.log('Fetched skill ID:', skillData.id);
          setSkillId(skillData.id);
        }
      } catch (error) {
        console.error('Error fetching skill ID:', {
          error: error.message,
          status: error.response?.status,
          data: error.response?.data,
        });
        messageApi.error(error.response?.data?.message || 'Failed to fetch skill ID. Please ensure the skill is saved in your profile.');
        setSkillId(null);
      } finally {
        setLoading(false);
      }
    };
    loadSkillId();
  }, [visible, skill, freelancerProfileId, messageApi]);

  // Initialize form when data is available
  useEffect(() => {
    if (!freelancerProfileId) {
     // messageApi.error('Freelancer profile ID is missing. Please ensure you have a valid profile.');
      return;
    }
    if (freelancerProfileId && skillId && !loading) {
      console.log('Initializing form with:', { freelancerProfileId, skillId });
      form.setFieldsValue({
        freelancer_profile_id: freelancerProfileId,
        skill_id: skillId,
        description: '',
        document: [],
      });
    }
  }, [freelancerProfileId, skillId, loading, form, messageApi]);

  // Handle form submission
  const handleFinish = async (values) => {
    if (!freelancerProfileId || !skillId) {
      messageApi.error('Cannot submit: Missing freelancer profile ID or skill ID.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('freelancer_profile_id', values.freelancer_profile_id);
      formData.append('skill_id', values.skill_id);
      formData.append('description', values.description || '');
      if (fileList[0]?.originFileObj) {
        formData.append('document', fileList[0].originFileObj);
      } else {
        throw new Error('Please upload a document file.');
      }

      console.log('Submitting FormData:', [...formData.entries()]);
      const response = await requestSkillVerification(formData);
      console.log('Verification request response:', response);
      onOk();
      form.resetFields();
      setFileList([]);
      messageApi.success('Skill verification request submitted successfully');
    } catch (error) {
      console.error('Error submitting verification request:', {
        error: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      messageApi.error(error.response?.data?.message || 'Failed to submit skill verification request. Please try again.');
    }
  };

  // Handle file upload changes
  const handleFileChange = ({ fileList: newFileList }) => {
    setFileList(newFileList.slice(-1)); // Keep only the latest file
  };

  return (
    <>
      {contextHolder}
      <Modal
        title={`Request Verification for ${skill?.name || 'Skill'}`}
        visible={visible}
        onOk={() => form.submit()}
        onCancel={onCancel}
        okText="Submit"
        cancelText="Cancel"
        okButtonProps={{ disabled: loading || !freelancerProfileId || !skillId || fileList.length === 0 }}
      >
        {loading ? (
          <Spin tip="Loading skill data..." />
        ) : (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleFinish}
          >
            <Form.Item
              name="freelancer_profile_id"
              label="Freelancer Profile ID"
              rules={[{ required: true, message: 'Freelancer Profile ID is required' }]}
            >
              <Input disabled value={freelancerProfileId} />
            </Form.Item>

            <Form.Item
              name="skill_id"
              label="Skill ID"
              rules={[{ required: true, message: 'Skill ID is required' }]}
            >
              <Input disabled value={skillId} />
            </Form.Item>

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
                placeholder="Describe your qualifications or evidence for this skill (e.g., certifications, work experience)..."
              />
            </Form.Item>

            <Form.Item
              name="document"
              label="Document (Image or PDF)"
              valuePropName="fileList"
              getValueFromEvent={e => (Array.isArray(e) ? e : e && e.fileList)}
              rules={[{ required: true, message: 'Please upload a document (image or PDF)' }]}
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
        )}
      </Modal>
    </>
  );
};

export default FreelancerSkillVerifyForm;