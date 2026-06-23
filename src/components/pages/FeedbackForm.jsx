import React, { useState, useRef, useEffect } from 'react';
import { Form, Input, Button, Modal, Tooltip, notification, Result } from 'antd';
import { CommentOutlined, CloseOutlined, SmileOutlined } from '@ant-design/icons';
import { submitFeedback } from '../../services/api';

const { TextArea } = Input;

const formItemLayout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 },
};

// Config
const BUTTON_SIZE = 56;
const PADDING = 20;
const SNAP_THRESHOLD = 80; // Pixels from edge to trigger snap
const STORAGE_KEY = 'feedbackButtonPosition';

const FeedbackForm = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmittedSuccessfully, setIsSubmittedSuccessfully] = useState(false); // NEW STATE
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const dragOffset = useRef({ x: 0, y: 0 });
  const buttonRef = useRef(null);

  // Load saved position or default
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const saved = localStorage.getItem(STORAGE_KEY);
    let x, y;

    if (saved) {
      try {
        const pos = JSON.parse(saved);
        x = pos.x;
        y = pos.y;
      } catch {
        x = window.innerWidth - PADDING - BUTTON_SIZE;
        y = window.innerHeight - PADDING - BUTTON_SIZE;
      }
    } else {
      // Default: bottom-right
      x = window.innerWidth - PADDING - BUTTON_SIZE;
      y = window.innerHeight - PADDING - BUTTON_SIZE;
    }

    setPosition({ x, y });
    setIsInitialized(true);
  }, []);

  // Save position on change (with snap logic)
  const savePosition = (x, y) => {
    const maxX = window.innerWidth - BUTTON_SIZE - PADDING;
    const maxY = window.innerHeight - BUTTON_SIZE - PADDING;

    let finalX = Math.min(Math.max(x, PADDING), maxX);
    let finalY = Math.min(Math.max(y, PADDING), maxY);

    // Auto-snap to nearest edge (like floating widgets)
    if (finalX <= PADDING + SNAP_THRESHOLD) finalX = PADDING;
    else if (finalX >= maxX - SNAP_THRESHOLD) finalX = maxX;

    if (finalY <= PADDING + SNAP_THRESHOLD) finalY = PADDING;
    else if (finalY >= maxY - SNAP_THRESHOLD) finalY = maxY;

    setPosition({ x: finalX, y: finalY });
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ x: finalX, y: finalY }));
  };

  // Mouse/Touch Start
  const startDrag = (e) => {
    if (isModalOpen) return;

    let clientX, clientY;

    if (e.type === 'touchstart') {
      e.preventDefault();
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      if (e.button !== 0) return; // Left click only
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const rect = buttonRef.current.getBoundingClientRect();
    dragOffset.current = {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };

    setIsDragging(true);
  };

  // Mouse/Touch Move
  const onMove = (e) => {
    if (!isDragging) return;

    let clientX, clientY;
    if (e.type === 'touchmove') {
      e.preventDefault();
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const newX = clientX - dragOffset.current.x;
    const newY = clientY - dragOffset.current.y;

    setPosition({ x: newX, y: newY }); // Real-time follow
  };

  // Mouse/Touch End
  const endDrag = (e) => {
    if (!isDragging) return;

    let clientX, clientY;
    if (e.type === 'touchend') {
      clientX = e.changedTouches[0]?.clientX || position.x;
      clientY = e.changedTouches[0]?.clientY || position.y;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const deltaX = Math.abs(clientX - (position.x + dragOffset.current.x));
    const deltaY = Math.abs(clientY - (position.y + dragOffset.current.y));

    // If barely moved → treat as click
    if (deltaX < 10 && deltaY < 10) {
      setIsModalOpen(true);
    } else {
      savePosition(position.x, position.y); // Snap + save
    }

    setIsDragging(false);
  };

  // Global listeners
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', endDrag);
      window.addEventListener('touchmove', onMove, { passive: false });
      window.addEventListener('touchend', endDrag);
    }

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', endDrag);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', endDrag);
    };
  }, [isDragging, position]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      savePosition(position.x, position.y);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [position]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await submitFeedback(values);
      // Removed global notification for in-modal message
      setIsSubmittedSuccessfully(true); // <--- Set success state instead of closing
    } catch (err) {
      notification.error({ message: 'Failed to send feedback', description: 'Please check your connection and try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    // Reset state and form when closing the modal
    setTimeout(() => {
      setIsSubmittedSuccessfully(false);
      form.resetFields();
    }, 300); // Small delay to allow Antd's modal closing animation to finish
  };

  // Content to display inside the modal (Form or Success message)
  const modalContent = isSubmittedSuccessfully ? (
    <Result
      icon={<SmileOutlined />}
      title="Feedback Sent Successfully!"
      subTitle="Thank you for taking the time to provide your input. We truly appreciate it."
      extra={
        <Button type="primary" onClick={handleCancel}>
          Close
        </Button>
      }
    />
  ) : (
    <Form {...formItemLayout} form={form} onFinish={onFinish} layout="vertical">
      <p style={{ color: '#666' }}>We’d love to hear from you! Bug report, idea, or just ask Aezop?</p>

      <Form.Item name="subject" label="Subject" rules={[{ required: true, message: 'Please enter a subject' }]}>
        <Input placeholder="e.g., Love the new design!" />
      </Form.Item>

      <Form.Item name="message" label="Message" rules={[{ required: true, message: 'Please enter your message' }]}>
        <TextArea rows={5} placeholder="Tell us everything..." />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} block>
          Send Feedback
        </Button>
      </Form.Item>
    </Form>
  );

  return (
    <>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-8px) scale(1.05); }
        }
        .feedback-float {
          animation: float 6s infinite ease-in-out;
        }
        .feedback-button {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }
        .feedback-button.dragging {
          transform: rotate(15deg) scale(1.1) !important;
          box-shadow: 0 10px 25px rgba(0,0,0,0.3) !important;
        }
      `}</style>

      <Tooltip title="Drag to move • Click to send feedback" placement="left">
        <Button
          ref={buttonRef}
          type="primary"
          shape="circle"
          size="large"
          icon={<CommentOutlined style={{ fontSize: 22 }} />}
          className={`feedback-button ${!isDragging && !isModalOpen ? 'feedback-float' : ''} ${isDragging ? 'dragging' : ''}`}
          style={{
            position: 'fixed',
            left: position.x,
            top: position.y,
            width: BUTTON_SIZE,
            height: BUTTON_SIZE,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            visibility: isInitialized ? 'visible' : 'hidden',
            zIndex: 9999,
            boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
            cursor: isDragging ? 'grabbing' : 'grab',
            border: '4px solid rgba(255,255,255,0.3)',
            backdropFilter: 'blur(10px)',
          }}
          onMouseDown={startDrag}
          onTouchStart={startDrag}
        />
      </Tooltip>

      <Modal
        title={isSubmittedSuccessfully ? "Thank You" : "Send Feedback"} // Dynamic title
        open={isModalOpen}
        onCancel={handleCancel}
        footer={isSubmittedSuccessfully ? null : false} // Hide footer when showing success message (Result component has its own button)
        closeIcon={<CloseOutlined />}
        destroyOnClose={true} // Ensure form is reset completely for a fresh start
      >
        {modalContent}
      </Modal>
    </>
  );
};

export default FeedbackForm;