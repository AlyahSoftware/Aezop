// src/components/your/path/FundingInfoModal.jsx
import React from 'react';
import { Modal, Button, Typography } from 'antd';

const { Paragraph } = Typography;

const FundingInfoModal = ({ visible, onCancel, budget }) => {
  return (
    <Modal
      title="About The Budget"
      open={visible}
      onCancel={onCancel}
      footer={[
        <Button key="close" type="primary" onClick={onCancel}>
          Got it
        </Button>,
      ]}
    >
      <Paragraph style={{ fontFamily: 'cursive' }}>
        The client aims to spend ETB{budget || 'N/A'}. The client has funded ETB{budget || 'N/A'} in the Aezop Escrow wallet. Feel free to bid with your proposal.
      </Paragraph>
    </Modal>
  );
};

export default FundingInfoModal;