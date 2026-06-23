/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, InputNumber, Space, Switch, Upload, message, Select, Skeleton } from 'antd';
import { MinusCircleOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { saveFreelancerProfile, fetchSkills, fetchSkillVerifications, fetchPaymentMethods } from '../../../../services/api';
import FreelancerSkillVerifyForm from './FreelancerSkillVerifyForm';

const { Option } = Select;

const FreelancerProfileForm = ({ visible, onOk, onCancel, initialValues }) => {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [nationalIdFileList, setNationalIdFileList] = useState([]);
  const [portfolioFileLists, setPortfolioFileLists] = useState({});
  const [skillsOptions, setSkillsOptions] = useState([]);
  const [paymentOptions, setPaymentOptions] = useState([]);
  const [verifyModalVisible, setVerifyModalVisible] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [skillVerifications, setSkillVerifications] = useState([]);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [loadingVerifications, setLoadingVerifications] = useState(false);
  const [loadingPaymentMethods, setLoadingPaymentMethods] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    let timeout;
    const loadSkills = async () => {
      setLoadingSkills(true);
      try {
        const response = await fetchSkills();
        const skills = Array.isArray(response.data)
          ? response.data.map(skill => ({ value: skill.name, label: skill.name }))
          : [];
        setSkillsOptions(skills);
      } catch (error) {
        console.error('Error fetching skills:', error);
        messageApi.error('Failed to load skills.');
      } finally {
        setLoadingSkills(false);
      }
    };

    const loadSkillVerifications = async () => {
      if (!initialValues?.id) {
        setLoadingVerifications(false);
        return;
      }
      setLoadingVerifications(true);
      try {
        const verifications = await fetchSkillVerifications(initialValues.id);
        setSkillVerifications(Array.isArray(verifications) ? verifications : []);
      } catch (error) {
        console.error('Error fetching skill verifications:', error);
        messageApi.error('Failed to load skill verifications.');
      } finally {
        setLoadingVerifications(false);
      }
    };

    const loadPaymentMethods = async () => {
      setLoadingPaymentMethods(true);
      try {
        const response = await fetchPaymentMethods();
        const paymentMethods = Array.isArray(response.data)
          ? response.data
              .filter(method => method.status === 'active')
              .map(method => ({
                value: method.name,
                label: method.name,
              }))
          : [];
        setPaymentOptions(paymentMethods);
      } catch (error) {
        console.error('Error fetching payment methods:', error);
        messageApi.error('Failed to load payment methods.');
      } finally {
        setLoadingPaymentMethods(false);
      }
    };

    const loadData = async () => {
      try {
        await Promise.all([loadSkills(), loadSkillVerifications(), loadPaymentMethods()]);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    if (visible) {
      loadData();
      timeout = setTimeout(() => {
        if (loadingSkills || loadingVerifications || loadingPaymentMethods) {
          setLoadingTimeout(true);
          messageApi.error('Loading timed out.');
        }
      }, 10000);
    }

    return () => clearTimeout(timeout);
  }, [visible, initialValues?.id, messageApi]);

  useEffect(() => {
    if (visible && initialValues) {
      try {
        const safeInitialValues = {
          ...initialValues,
          payment_methods: Array.isArray(initialValues.paymentMethods) ? initialValues.paymentMethods : [],
          portfolio: Array.isArray(initialValues.portfolio) ? initialValues.portfolio : [],
          skills: Array.isArray(initialValues.skills) ? initialValues.skills : [],
          experiences: Array.isArray(initialValues.experience) ? initialValues.experience : [],
        };

        if (safeInitialValues.avatarUrl) {
          setFileList([{ uid: '-1', name: 'avatar', status: 'done', url: safeInitialValues.avatarUrl }]);
        } else {
          setFileList([]);
        }

        if (safeInitialValues.nationalIdImageUrl) {
          setNationalIdFileList([{ uid: '-2', name: 'national_id', status: 'done', url: safeInitialValues.nationalIdImageUrl }]);
        } else {
          setNationalIdFileList([]);
        }

        if (safeInitialValues.portfolio.length > 0) {
          const initialPortfolioFiles = safeInitialValues.portfolio.reduce((acc, item, index) => {
            if (item.imageUrl) {
              acc[index] = [{ uid: `-${item.id || index}`, name: item.title || 'portfolio', status: 'done', url: item.imageUrl }];
            }
            return acc;
          }, {});
          setPortfolioFileLists(initialPortfolioFiles);
        } else {
          setPortfolioFileLists({});
        }

        form.resetFields();
        form.setFieldsValue({
          ...safeInitialValues,
          hourly_rate: safeInitialValues.hourlyRate != null ? Number(safeInitialValues.hourlyRate) : undefined,
          phone_number: safeInitialValues.phone_number,
          payment_methods: safeInitialValues.payment_methods,
          experiences: safeInitialValues.experiences,
        });
      } catch (error) {
        console.error('Error setting initial form values:', error);
        messageApi.error('Failed to load initial form values.');
      }
    } else {
      form.resetFields();
      setFileList([]);
      setNationalIdFileList([]);
      setPortfolioFileLists({});
    }
  }, [visible, initialValues, form, skillVerifications, messageApi]);

  const validateUniquePaymentMethods = (_, value) => {
    const paymentMethods = form.getFieldValue('payment_methods') || [];
    const valueCount = paymentMethods.filter(pm => pm && pm.name === value).length;
    if (valueCount > 1) {
      return Promise.reject('This payment method is already selected.');
    }
    return Promise.resolve();
  };

  const handlePaymentMethodChange = (value, index) => {
    if (value === 'Telebirr') {
      const phoneNumber = form.getFieldValue('phone_number');
      if (!phoneNumber) {
        messageApi.warning('Please enter a phone number for Telebirr payments.');
      }
      form.setFieldsValue({
        payment_methods: form.getFieldValue('payment_methods').map((pm, i) =>
          i === index ? { ...pm, bank_account_number: null, bank_account_holder_name: null } : pm
        ),
      });
    }
  };

  const handleFinish = async values => {
    setSubmitting(true);
    try {
      const data = {
        ...values,
        hourly_rate: values.hourly_rate != null ? Number(values.hourly_rate) : null,
        avatar_file: fileList[0]?.originFileObj,
        national_id_image: nationalIdFileList[0]?.originFileObj,
        portfolio: values.portfolio?.map((item, index) => ({
          ...item,
          image_file: portfolioFileLists[index]?.[0]?.originFileObj,
          id: item.id || undefined,
        })) || [],
        skills: values.skills?.map((skill, index) => ({
          id: initialValues?.skills?.[index]?.id || undefined,
          name: skill.name,
          verified: initialValues?.skills?.[index]?.verified || false,
          verification_status: skillVerifications.find(v => v.skill_id === initialValues?.skills?.[index]?.id)?.status || undefined,
        })) || [],
        payment_methods: values.payment_methods?.map(pm => ({
          name: pm.name,
          bank_account_number: pm.name !== 'Telebirr' ? pm.bank_account_number : null,
          bank_account_holder_name: pm.name !== 'Telebirr' ? pm.bank_account_holder_name : null,
        })) || [],
        experiences: values.experiences || [],
      };
      await saveFreelancerProfile(data);
      form.resetFields();
      setFileList([]);
      setNationalIdFileList([]);
      setPortfolioFileLists({});
      onOk();
    } catch (error) {
      console.error('Error saving profile:', error);
      messageApi.error('Failed to save profile.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAvatarChange = ({ fileList: newFileList }) => {
    if (newFileList[0]?.size > 2 * 1024 * 1024) {
      messageApi.error('Profile picture must be smaller than 2MB.');
      return;
    }
    setFileList(newFileList.slice(-1));
  };

  const handleNationalIdImageChange = ({ fileList: newFileList }) => {
    if (newFileList[0]?.size > 2 * 1024 * 1024) {
      messageApi.error('National ID image must be smaller than 2MB.');
      return;
    }
    setNationalIdFileList(newFileList.slice(-1));
  };

  const handlePortfolioImageChange = index => ({ fileList: newFileList }) => {
    if (newFileList[0]?.size > 2 * 1024 * 1024) {
      messageApi.error('Portfolio image must be smaller than 2MB.');
      return;
    }
    setPortfolioFileLists(prev => ({
      ...prev,
      [index]: newFileList.slice(-1),
    }));
  };

  const handleVerifyClick = (skill, index) => {
    if (!initialValues?.skills?.[index]?.id) {
      messageApi.error('Skill ID not available. Please save the profile first.');
      return;
    }
    setSelectedSkill({ id: initialValues.skills[index].id, name: skill.name });
    setVerifyModalVisible(true);
  };

  const handleVerifyModalOk = async () => {
    setVerifyModalVisible(false);
    setSelectedSkill(null);
    try {
      const verifications = await fetchSkillVerifications(initialValues?.id);
      setSkillVerifications(Array.isArray(verifications) ? verifications : []);
      onOk();
    } catch (error) {
      console.error('Error refreshing skill verifications:', error);
      messageApi.error('Failed to refresh skill verifications.');
    }
  };

  const handleVerifyModalCancel = () => {
    setVerifyModalVisible(false);
    setSelectedSkill(null);
  };

  const handleRemoveSkill = (name, index, remove) => {
    const skills = form.getFieldValue('skills') || [];
    if (!skills[name]) return;
    if (initialValues?.skills?.[index]?.verified) {
      Modal.confirm({
        title: 'Remove Verified Skill',
        content: 'This skill is verified. Are you sure you want to remove it?',
        onOk: () => remove(name),
      });
    } else {
      remove(name);
    }
  };

  const isLoading = (loadingSkills || loadingVerifications || loadingPaymentMethods) && !loadingTimeout;

  return (
    <>
      {contextHolder}
      <Modal
        title="Edit Profile"
        open={visible}
        onOk={() => form.submit()}
        onCancel={onCancel}
        width={800}
        okText="Save"
        cancelText="Cancel"
        okButtonProps={{ loading: submitting }}
        cancelButtonProps={{ disabled: submitting }}
      >
        {isLoading ? (
          <Skeleton active paragraph={{ rows: 10 }} />
        ) : (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleFinish}
          >
            <Form.Item
              name="title"
              label="Title"
              rules={[{ max: 255, message: 'Title cannot exceed 255 characters' }]}
            >
              <Input placeholder="Enter your title" disabled={submitting} />
            </Form.Item>
            <Form.Item
              name="location"
              label="Location"
              rules={[{ max: 255, message: 'Location cannot exceed 255 characters' }]}
            >
              <Input placeholder="Enter your location" disabled={submitting} />
            </Form.Item>
            <Form.Item
              name="phone_number"
              label="Phone Number"
              rules={[
                { max: 20, message: 'Phone number cannot exceed 20 characters' },
                { pattern: /^\+?[1-9]\d{1,18}$/, message: 'Invalid phone number format' },
              ]}
            >
              <Input
                placeholder="Enter phone number"
                disabled={submitting}
                onChange={() => {
                  const paymentMethods = form.getFieldValue('payment_methods') || [];
                  if (paymentMethods.some(pm => pm && pm.name === 'Telebirr')) {
                    const phoneNumber = form.getFieldValue('phone_number');
                    if (phoneNumber) {
                      messageApi.info(`Your Telebirr payment number is ${phoneNumber}.`);
                    }
                  }
                }}
              />
            </Form.Item>
            <Form.Item
              name="hourly_rate"
              label="Hourly Rate ($)"
              rules={[
                {
                  validator: async (_, value) => {
                    if (value == null) return Promise.resolve();
                    if (typeof value !== 'number' || isNaN(value) || value < 0) {
                      return Promise.reject(new Error('Hourly rate must be a non-negative number'));
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <InputNumber min={0} step={0.01} precision={2} style={{ width: '100%' }} disabled={submitting} />
            </Form.Item>
            <Form.Item
              name="availability"
              label="Availability"
              rules={[{ required: true, message: 'Please select availability' }]}
            >
              <Select placeholder="Select availability" disabled={submitting}>
                <Option value="Open to work">Open to work</Option>
                <Option value="Hired">Hired</Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="avatar_file"
              label="Profile Picture"
              valuePropName="fileList"
              getValueFromEvent={e => (Array.isArray(e) ? e : e?.fileList)}
            >
              <Upload
                listType="picture"
                maxCount={1}
                accept="image/jpeg,image/png,image/gif"
                beforeUpload={() => false}
                onChange={handleAvatarChange}
                fileList={fileList}
                disabled={submitting}
              >
                <Button icon={<UploadOutlined />} disabled={submitting}>Upload Profile Picture</Button>
              </Upload>
            </Form.Item>
            <Form.Item
              name="national_id_image"
              label="Digital ID Image"
              valuePropName="fileList"
              getValueFromEvent={e => (Array.isArray(e) ? e : e?.fileList)}
            >
              <Upload
                listType="picture"
                maxCount={1}
                accept="image/jpeg,image/png,image/gif"
                beforeUpload={() => false}
                onChange={handleNationalIdImageChange}
                fileList={nationalIdFileList}
                disabled={submitting}
              >
                <Button icon={<UploadOutlined />} disabled={submitting}>Upload Digital ID Image</Button>
              </Upload>
            </Form.Item>
            <Form.Item
              name="about"
              label="About"
              rules={[{ max: 1000, message: 'About cannot exceed 1000 characters' }]}
            >
              <Input.TextArea rows={4} placeholder="Describe yourself" disabled={submitting} />
            </Form.Item>
            <Form.Item label="Skills">
              <Form.List name="skills">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }, index) => (
                      <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                        <Form.Item
                          {...restField}
                          name={[name, 'name']}
                          rules={[{ required: true, message: 'Skill name is required' }, { max: 100, message: 'Skill name cannot exceed 100 characters' }]}
                        >
                          <Select
                            placeholder="Select a skill"
                            options={skillsOptions}
                            style={{ width: 200 }}
                            showSearch
                            optionFilterProp="label"
                            notFoundContent={skillsOptions.length === 0 ? 'No skills available' : null}
                            disabled={submitting}
                          />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          name={[name, 'verified']}
                          valuePropName="checked"
                        >
                          <Switch checkedChildren="Verified" unCheckedChildren="Unverified" disabled />
                        </Form.Item>
                        <Form.Item {...restField} name={[name, 'id']} hidden>
                          <Input type="hidden" />
                        </Form.Item>
                        <Form.Item {...restField} name={[name, 'verification_status']} hidden>
                          <Input type="hidden" />
                        </Form.Item>
                        {initialValues?.skills?.[index]?.verified ? (
                          <span style={{ marginLeft: 8, color: 'green' }}>(Verified)</span>
                        ) : skillVerifications.find(v => v.skill_id === initialValues?.skills?.[index]?.id)?.status === 'pending' ? (
                          <span style={{ marginLeft: 8, color: 'orange' }}>(Verification under progress)</span>
                        ) : (
                          <a onClick={() => handleVerifyClick(form.getFieldValue(['skills', name]), index)} disabled={submitting}>
                            Want to verify it?
                          </a>
                        )}
                        <MinusCircleOutlined onClick={() => handleRemoveSkill(name, index, remove)} disabled={submitting} />
                      </Space>
                    ))}
                    <Form.Item>
                      <Button type="dashed" onClick={() => add({ verified: false })} block icon={<PlusOutlined />} disabled={submitting}>
                        Add Skill
                      </Button>
                    </Form.Item>
                  </>
                )}
              </Form.List>
            </Form.Item>
            <Form.Item label="Portfolio Items">
              <Form.List name="portfolio">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }) => (
                      <Space key={key} style={{ display: 'flex', marginBottom: 8, flexWrap: 'wrap' }} align="baseline">
                        <Form.Item
                          {...restField}
                          name={[name, 'title']}
                          rules={[{ required: true, message: 'Title is required' }, { max: 255, message: 'Title cannot exceed 255 characters' }]}
                        >
                          <Input placeholder="Portfolio title" style={{ width: 200 }} disabled={submitting} />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          name={[name, 'description']}
                          rules={[{ max: 1000, message: 'Description cannot exceed 1000 characters' }]}
                        >
                          <Input.TextArea rows={2} placeholder="Description" style={{ width: 300 }} disabled={submitting} />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          name={[name, 'image_file']}
                          valuePropName="fileList"
                          getValueFromEvent={e => (Array.isArray(e) ? e : e?.fileList)}
                        >
                          <Upload
                            listType="picture"
                            maxCount={1}
                            accept="image/jpeg,image/png,image/gif"
                            beforeUpload={() => false}
                            onChange={handlePortfolioImageChange(name)}
                            fileList={portfolioFileLists[name] || []}
                            disabled={submitting}
                          >
                            <Button icon={<UploadOutlined />} disabled={submitting}>Upload Image</Button>
                          </Upload>
                        </Form.Item>
                        <Form.Item {...restField} name={[name, 'id']} hidden>
                          <Input type="hidden" />
                        </Form.Item>
                        <MinusCircleOutlined onClick={() => remove(name)} disabled={submitting} />
                      </Space>
                    ))}
                    <Form.Item>
                      <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />} disabled={submitting}>
                        Add Portfolio Item
                      </Button>
                    </Form.Item>
                  </>
                )}
              </Form.List>
            </Form.Item>
            <Form.Item label="Work Experience">
              <Form.List name="experiences">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }) => (
                      <Space key={key} style={{ display: 'flex', marginBottom: 8, flexWrap: 'wrap' }} align="baseline">
                        <Form.Item
                          {...restField}
                          name={[name, 'role']}
                          rules={[{ required: true, message: 'Role is required' }, { max: 255, message: 'Role cannot exceed 255 characters' }]}
                        >
                          <Input placeholder="Role" style={{ width: 200 }} disabled={submitting} />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          name={[name, 'company']}
                          rules={[{ required: true, message: 'Company is required' }, { max: 255, message: 'Company cannot exceed 255 characters' }]}
                        >
                          <Input placeholder="Company" style={{ width: 200 }} disabled={submitting} />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          name={[name, 'period']}
                          rules={[{ required: true, message: 'Period is required' }, { max: 255, message: 'Period cannot exceed 255 characters' }]}
                        >
                          <Input placeholder="Period (e.g., 2021 - Present)" style={{ width: 200 }} disabled={submitting} />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          name={[name, 'description']}
                          rules={[{ max: 1000, message: 'Description cannot exceed 1000 characters' }]}
                        >
                          <Input.TextArea rows={2} placeholder="Description" style={{ width: 300 }} disabled={submitting} />
                        </Form.Item>
                        <MinusCircleOutlined onClick={() => remove(name)} disabled={submitting} />
                      </Space>
                    ))}
                    <Form.Item>
                      <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />} disabled={submitting}>
                        Add Experience
                      </Button>
                    </Form.Item>
                  </>
                )}
              </Form.List>
            </Form.Item>
            <Form.Item label="Payment Methods">
              <Form.List name="payment_methods">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }) => (
                      <Space key={key} style={{ display: 'flex', marginBottom: 8, flexWrap: 'wrap' }} align="baseline">
                        <Form.Item
                          {...restField}
                          name={[name, 'name']}
                          rules={[
                            { required: true, message: 'Payment method is required' },
                            { validator: validateUniquePaymentMethods },
                          ]}
                        >
                          <Select
                            placeholder="Select payment method"
                            options={paymentOptions}
                            style={{ width: 200 }}
                            onChange={value => handlePaymentMethodChange(value, name)}
                            disabled={submitting || loadingPaymentMethods}
                            loading={loadingPaymentMethods}
                            notFoundContent={paymentOptions.length === 0 ? 'No payment methods available' : null}
                          />
                        </Form.Item>
                        {form.getFieldValue(['payment_methods', name, 'name']) !== 'Telebirr' && (
                          <>
                            <Form.Item
                              {...restField}
                              name={[name, 'bank_account_number']}
                              rules={[{ required: true, message: 'Account number is required' }, { max: 50, message: 'Account number cannot exceed 50 characters' }]}
                            >
                              <Input placeholder="Bank Account Number" style={{ width: 200 }} disabled={submitting} />
                            </Form.Item>
                            <Form.Item
                              {...restField}
                              name={[name, 'bank_account_holder_name']}
                              rules={[{ required: true, message: 'Account holder name is required' }, { max: 255, message: 'Holder name cannot exceed 255 characters' }]}
                            >
                              <Input placeholder="Account Holder Name" style={{ width: 200 }} disabled={submitting} />
                            </Form.Item>
                          </>
                        )}
                        <MinusCircleOutlined onClick={() => remove(name)} disabled={submitting} />
                      </Space>
                    ))}
                    <Form.Item>
                      <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />} disabled={submitting || loadingPaymentMethods}>
                        Add Payment Method
                      </Button>
                    </Form.Item>
                  </>
                )}
              </Form.List>
            </Form.Item>
          </Form>
        )}
      </Modal>
      <FreelancerSkillVerifyForm
        visible={verifyModalVisible}
        onOk={handleVerifyModalOk}
        onCancel={handleVerifyModalCancel}
        skill={selectedSkill}
        freelancerId={initialValues?.user_id}
        freelancerProfileId={initialValues?.id}
      />
    </>
  );
};

export default FreelancerProfileForm;