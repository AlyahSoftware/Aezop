import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal, Button, Typography } from 'antd';

const { Paragraph } = Typography;

const LoginModal = ({ visible, onOk, onCancel }) => {
  const navigate = useNavigate();

  const handleLogin = () => {
    onOk();
    navigate('/');
  };

  return (
    <Modal
      title="Login Required"
      open={visible}
      onOk={handleLogin}
      onCancel={onCancel}
      footer={[
        <Button key="back" onClick={onCancel}>Cancel</Button>,
        <Button key="submit" type="primary" onClick={handleLogin}>Login to Apply</Button>
      ]}
    >
      <Paragraph>You need to be logged in to apply for this job. Please log in or create an account to continue.</Paragraph>
    </Modal>
  );
};

export default LoginModal;