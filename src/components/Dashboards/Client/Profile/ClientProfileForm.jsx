import React, { useMemo, useState } from 'react';
import { Modal, Form, Input, Button, Upload, Select, Space, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { getData } from 'country-list';
import axios from 'axios';

const { TextArea } = Input;
const { Option } = Select;

// Custom Flag component
const CustomFlag = ({ country }) => {
  if (!country) return null;
  return (
    <img
      src={`https://flagcdn.com/w20/${country.toLowerCase()}.png`}
      width="20"
      alt={country}
      style={{ marginRight: 4 }}
    />
  );
};

const ClientProfileForm = ({ open, initialValues = {}, userData = {}, userId, onOk, onCancel }) => {
  const [form] = Form.useForm();
  const [uploading, setUploading] = useState(false);
  const countriesData = useMemo(() => getData(), []);

  const normFile = (e) => (Array.isArray(e) ? e : e?.fileList);

  const handleSubmit = async (values) => {
    try {
      setUploading(true);

      const formData = new FormData();

      // Upload files (correct key: no [])
      values.license_documents?.forEach((file) => {
        formData.append('license_documents', file.originFileObj);
      });

      // Flat fields
      formData.append('phone_number', values.phone_number || '');
      formData.append('about', values.about || '');
      formData.append('country', values.country || 'Ethiopia');
      formData.append('region', values.region || '');
      formData.append('city', values.city || '');
      formData.append('payment_method', values.payment_method || 'Telebirr');
      formData.append('descriptions', values.descriptions || '');
      formData.append('name', userData?.name || initialValues?.name || '');
      formData.append('email', userData?.email || initialValues?.email || '');

      // Nested location (Laravel auto-parses)
      formData.append('location[country]', values.country || 'Ethiopia');
      formData.append('location[region]', values.region || '');
      formData.append('location[city]', values.city || '');

      const resolvedUserId = userId || userData?.id || initialValues?.user_id;
      if (!resolvedUserId) {
        message.error('User ID missing — cannot save profile.');
        setUploading(false);
        return;
      }

      const response = await axios.post(
        `/api/client-profile/${resolvedUserId}`,
        formData,
        {
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      message.success('Profile updated successfully!');
      onOk(response.data);
    } catch (error) {
      console.error('Error updating profile:', error);

      if (error.response?.status === 422) {
        const errors = error.response.data.errors || {};
        const fieldErrors = Object.keys(errors).map((key) => ({
          name: key.replace(/\./g, '_'), // handle location.country
          errors: errors[key],
        }));
        form.setFields(fieldErrors);
        message.error('Please fix the errors below');
      } else {
        message.error(error.response?.data?.message || 'Failed to update profile.');
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal
      title="Edit Client Profile"
      open={open}
      footer={null}
      onCancel={onCancel}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          name: userData?.name || initialValues?.name || '',
          email: userData?.email || initialValues?.email || '',
          phone_number: initialValues?.phone_number || '',
          about: initialValues?.about || '',
          license_documents: initialValues?.license_documents || [],
          country: initialValues?.country || initialValues?.location?.country || 'Ethiopia',
          region: initialValues?.region || initialValues?.location?.region || '',
          city: initialValues?.city || initialValues?.location?.city || '',
          payment_method: initialValues?.payment_method || 'Telebirr',
          descriptions: initialValues?.descriptions || '',
        }}
        onFinish={handleSubmit}
      >
        <Form.Item name="name" label="Full Name or Company Name" rules={[{ required: true }]}>
          <Input readOnly />
        </Form.Item>

        <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
          <Input readOnly />
        </Form.Item>

        <Form.Item
          name="phone_number"
          label="Phone Number"
          rules={[
            { required: true, message: 'Please enter your phone number' },
            {
              validator: (_, value) =>
                value && isValidPhoneNumber(value)
                  ? Promise.resolve()
                  : Promise.reject('Invalid phone number'),
            },
          ]}
        >
          <PhoneInput
            international
            defaultCountry="ET"
            placeholder="Enter phone number"
            className="ant-input"
            flagComponent={CustomFlag}
          />
        </Form.Item>

        <Form.Item name="about" label="About">
          <TextArea rows={4} />
        </Form.Item>

        <Form.Item
          name="license_documents"
          label="License Documents (up to 3, PDF/PNG/JPEG)"
          valuePropName="fileList"
          getValueFromEvent={normFile}
        >
          <Upload accept=".pdf,.png,.jpeg,.jpg" multiple beforeUpload={() => false} maxCount={3}>
            <Button icon={<UploadOutlined />}>Upload</Button>
          </Upload>
        </Form.Item>

        <Form.Item name="country" label="Country" rules={[{ required: true }]}>
          <Select showSearch placeholder="Select country">
            {countriesData.map((country) => (
              <Option key={country.code} value={country.name}>
                <Space>
                  <img
                    src={`https://flagcdn.com/w20/${country.code.toLowerCase()}.png`}
                    width="20"
                    alt={country.name}
                    style={{ marginRight: 8 }}
                  />
                  {country.name}
                </Space>
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item name="region" label="Region" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="city" label="City" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item name="payment_method" label="Payment Method" rules={[{ required: true }]}>
          <Select>
            <Option value="Telebirr">Telebirr</Option>
          </Select>
        </Form.Item>

        <Form.Item name="descriptions" label="Descriptions">
          <TextArea rows={4} />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={uploading}>
              Save
            </Button>
            <Button onClick={onCancel}>Cancel</Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ClientProfileForm;