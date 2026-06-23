import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Modal, Avatar, Input, Button, Typography, Space, Badge, message, Upload } from 'antd';
import { SendOutlined, PaperClipOutlined, SmileOutlined, CustomerServiceOutlined, CloseOutlined, DeleteOutlined } from '@ant-design/icons';
import { format } from 'date-fns';
import Picker from 'emoji-picker-react';
import './ChatBox.css';
import logo from '../../assets/logo.png';

import { createSupportChat, sendSupportMessage, getSupportMessages } from '../../services/api';

const { Text, Paragraph } = Typography;

const ChatBox = ({ initialSupportId = null, currentUser = null, jobId = null }) => {
  const [open, setOpen] = useState(false);
  const toggle = () => setOpen((v) => !v);

  const [supportId, setSupportId] = useState(initialSupportId);
  const [allMessages, setAllMessages] = useState([]);
  const [input, setInput] = useState('');
  const [files, setFiles] = useState([]);
  const [showEmoji, setShowEmoji] = useState(false);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [allMessages]);

  // Fetch messages
  const fetchChatMessages = useCallback(async (id) => {
    if (!id) return;
    try {
      const { messages } = await getSupportMessages(id);
      const formatted = messages.map((msg) => ({
        id: msg.id,
        sender: msg.sender_name,
        text: msg.content || '',
        timestamp: new Date(msg.created_at),
        status: msg.read ? 'read' : 'delivered',
        files: msg.attachment ? [{ name: msg.attachment.split('/').pop(), size: 'N/A', url: msg.attachment }] : [],
        sender_id: msg.sender_id,
      }));
      setAllMessages(formatted);
    } catch (error) {
      console.error('Fetch failed:', error);
      message.error('Failed to load messages');
    }
  }, []);

  useEffect(() => {
    if (open && supportId) fetchChatMessages(supportId);
  }, [open, supportId, fetchChatMessages]);

  // Real-time listener
  useEffect(() => {
    if (!supportId || typeof window.Echo === 'undefined') return;

    const channel = window.Echo.private(`support.chat.${supportId}`)
      .listen('SupportSent', (e) => {
        const incoming = e.message;
        if (allMessages.some(m => m.id === incoming.id)) return;

        const newMsg = {
          id: incoming.id,
          sender: incoming.sender_name,
          text: incoming.content || '',
          timestamp: new Date(incoming.created_at),
          status: incoming.read ? 'read' : 'delivered',
          files: incoming.attachment ? [{
            name: incoming.attachment.split('/').pop(),
            size: 'N/A',
            url: incoming.attachment,
          }] : [],
          sender_id: incoming.sender_id,
        };
        setAllMessages(prev => [...prev, newMsg]);
      })
      .error((error) => {
        console.error('Echo channel error:', error);
      });

    return () => {
      window.Echo.leave(`support.chat.${supportId}`);
    };
  }, [supportId, allMessages]);

  // Send message
  const send = async () => {
    if (!input.trim() && files.length === 0) return;

    let currentSupportId = supportId;
    if (!currentSupportId) {
      try {
        message.loading({ content: 'Creating chat...', key: 'chat_key', duration: 0 });
        const createData = { ...(jobId && { job_id: jobId }) };
        const response = await createSupportChat(createData);
        currentSupportId = response.chat.id;
        setSupportId(currentSupportId);
        message.success({ content: 'Chat created!', key: 'chat_key', duration: 2 });
      } catch (error) {
        const msg = error.response?.data?.message || 'Failed to create chat';
        message.error({ content: msg, key: 'chat_key' });
        return;
      }
    }

    const formData = new FormData();
    if (input.trim()) formData.append('content', input.trim());
    if (files[0]) formData.append('attachment', files[0]);

    try {
      const { messages: apiMsgs } = await sendSupportMessage(currentSupportId, formData);
      const newMsgs = apiMsgs
        .filter(msg => !allMessages.some(m => m.id === msg.id))
        .map(msg => ({
          id: msg.id,
          sender: msg.sender_name,
          text: msg.content || '',
          timestamp: new Date(msg.created_at),
          status: msg.read ? 'read' : 'delivered',
          files: msg.attachment ? [{
            name: msg.attachment.split('/').pop(),
            size: 'N/A',
            url: msg.attachment,
          }] : [],
          sender_id: msg.sender_id,
        }));

      setAllMessages(prev => [...prev, ...newMsgs]);
      setInput('');
      setFiles([]);
      setShowEmoji(false);
    } catch (error) {
      console.error('Send failed:', error);
      message.error('Failed to send message');
    }
  };

  // File & Emoji Handlers
  const fileProps = {
    multiple: false,
    beforeUpload: (file) => {
      setFiles([file]);
      return false;
    },
    showUploadList: false,
  };

  const removeFile = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx));

  const onEmojiClick = (event, emojiObject) => {
    const emoji = emojiObject.emoji;
    const ref = inputRef.current?.input;
    if (!ref) return;
    const start = ref.selectionStart;
    const end = ref.selectionEnd;
    const newValue = input.substring(0, start) + emoji + input.substring(end);
    setInput(newValue);
    setTimeout(() => {
      ref.focus();
      ref.setSelectionRange(start + emoji.length, start + emoji.length);
    }, 0);
  };

  return (
    <>
      {/* Floating Action Button */}
      {!open && (
        <div className="chat-fab">
          <Badge dot offset={[-6, 6]} color="#52c41a">
            <Button
              type="primary"
              shape="circle"
              size="large"
              icon={<CustomerServiceOutlined />}
              onClick={toggle}
              className="fab-button"
            />
          </Badge>
        </div>
      )}

      {/* Chat Modal (Right Edge, No Blur) */}
      {open && (
        <div className="chat-modal-container">
          <div className="chat-modal-wrapper" onClick={(e) => e.stopPropagation()}>
            <Modal
  open={open}
  onCancel={toggle}
  footer={null}
  closeIcon={<CloseOutlined style={{ fontSize: 18, color: '#999' }} />}
  width={380}
  bodyStyle={{
    padding: 0,
    height: 560,
    display: 'flex',
    flexDirection: 'column',
  }}
  mask={false}
  getContainer={false}
  centered={false}          // ✅ disable center positioning
  style={{ top: 'auto', right: 0, bottom: 100, position: 'fixed' }} // ✅ position fix
  className="aezop-chat-modal"
>

              {/* Header */}
              <div className="chat-header">
                <Space align="center" size={12}>
                  <Avatar size={38} style={{ backgroundColor: '#fff', padding: 3 }}>
                    <img src={logo} alt="Aezop" className="header-logo" />
                  </Avatar>
                  <div>
                    <Text strong style={{ fontSize: 16 }}>Aezop Live Support</Text>
                    <br />
                    <Text type="success" style={{ fontSize: 12 }}>Online</Text>
                  </div>
                </Space>
              </div>

              {/* Body */}
              <div className="chat-body">
                {allMessages.map((msg, i) => {
                  const isOwn = msg.sender_id === (currentUser?.id || 0);
                  const prevSender = i > 0 ? allMessages[i - 1].sender : null;
                  const showAvatar = !isOwn && (i === 0 || msg.sender !== prevSender);
                  const hasContent = msg.text.trim() || msg.files?.length > 0;

                  if (!hasContent) return null;

                  return (
                    <div
                      key={msg.id}
                      className={`message-wrapper ${isOwn ? 'own' : 'other'}`}
                    >
                      <div className="message-content">
                        {showAvatar && (
                          <Avatar size={32} className="agent-avatar">
                            <img src={logo} alt="Agent" />
                          </Avatar>
                        )}
                        <div className="bubble-container">
                          {!isOwn && showAvatar && (
                            <Text type="secondary" className="sender-name">
                              {msg.sender}
                            </Text>
                          )}
                          <div className={`chat-bubble ${isOwn ? 'own' : 'other'}`}>
                            {msg.text.trim() && (
                              <Paragraph className="bubble-text">
                                {msg.text}
                              </Paragraph>
                            )}
                            {msg.files?.length > 0 && (
                              <div className="attachment-list">
                                {msg.files.map((f, fi) => (
                                  <div key={fi} className="attachment-item">
                                    <PaperClipOutlined />
                                    <a href={f.url} target="_blank" rel="noopener noreferrer">
                                      {f.name}
                                    </a>
                                  </div>
                                ))}
                              </div>
                            )}
                            <div className="message-meta">
                              {format(msg.timestamp, 'HH:mm')}
                              {isOwn && (
                                <span className="status">
                                  {msg.status === 'read' ? 'Read' : 'Sent'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={scrollRef} />
              </div>

              {/* Footer */}
              <div className="chat-footer">
                {files.length > 0 && (
                  <div className="file-preview">
                    {files.map((f, idx) => (
                      <Badge
                        key={idx}
                        count={<DeleteOutlined onClick={() => removeFile(idx)} className="delete-icon" />}
                        offset={[-4, 4]}
                      >
                        <span className="file-tag">{f.name}</span>
                      </Badge>
                    ))}
                  </div>
                )}
                <Space.Compact style={{ width: '100%', position: 'relative' }}>
                  <Upload {...fileProps}>
                    <Button icon={<PaperClipOutlined />} className="action-btn" />
                  </Upload>
                  <Button
                    icon={<SmileOutlined />}
                    onClick={() => setShowEmoji(v => !v)}
                    className="action-btn"
                  />
                  {showEmoji && (
                    <div className="emoji-picker-wrapper">
                      <Picker onEmojiClick={onEmojiClick} />
                    </div>
                  )}
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onPressEnter={send}
                    placeholder="Type your message..."
                    className="message-input"
                  />
                  <Button
                    type="primary"
                    icon={<SendOutlined />}
                    onClick={send}
                    disabled={!input.trim() && files.length === 0}
                    className="send-btn"
                  />
                </Space.Compact>
              </div>
            </Modal>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBox;