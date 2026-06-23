/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import Pusher from 'pusher-js';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Input,
    Button,
    Typography,
    Badge,
    List,
    Upload,
    Avatar,
    Tooltip,
    Layout,
    Space,
    Card,
    Flex,
    theme,
    Spin
} from 'antd';
import {
    SendOutlined,
    PaperClipOutlined,
    ArrowLeftOutlined,
    SearchOutlined,
    CloseOutlined,
    MessageOutlined,
    UserOutlined
} from '@ant-design/icons';
import InfiniteScroll from 'react-infinite-scroll-component';
import { fetchCsrfToken } from '../services/api';

const { Title, Text, Paragraph } = Typography;
const { Sider, Content } = Layout;
const { useToken } = theme;

// Enhanced avatar helper with better color scheme
const getAvatarProps = (chat, userId, message = null) => {
    const isSender = message && message.sender_id === userId;
    if (isSender) {
        return { letter: 'F', color: '#52c41a', bgColor: '#f6ffed' };
    }
    if (chat.freelancer_id && chat.freelancer_id === userId) {
        return { letter: 'F', color: '#52c41a', bgColor: '#f6ffed' };
    }
    if (chat.client_id && chat.client_id === userId) {
        return { letter: 'C', color: '#1890ff', bgColor: '#e6f7ff' };
    }
    if (chat.admin_id && chat.admin_id === userId) {
        return { letter: 'A', color: '#f5222d', bgColor: '#fff2f0' };
    }
    if (message) {
        if (chat.freelancer_id === message.sender_id) return { letter: 'F', color: '#52c41a', bgColor: '#f6ffed' };
        if (chat.client_id === message.sender_id) return { letter: 'C', color: '#1890ff', bgColor: '#e6f7ff' };
        if (chat.admin_id === message.sender_id) return { letter: 'A', color: '#f5222d', bgColor: '#fff2f0' };
    }
    return { letter: 'A', color: '#666', bgColor: '#f5f5f5' };
};

// ChatSidebar Component (now returns a div for reusability)
const ChatSidebar = React.memo(({ chats, selectedChat, onSelectChat, fetchMoreChats, hasMore }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const userId = parseInt(localStorage.getItem('user_id'));
    const { token } = useToken();

    const filteredChats = chats.filter(chat =>
        (chat.job_title || 'Group Chat').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const sidebarStyle = {
        background: token.colorBgContainer,
        borderRight: `1px solid ${token.colorBorderSecondary}`,
        height: '100%', // Changed to 100% to fill container
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
    };

    const headerStyle = {
        padding: token.paddingLG,
        borderBottom: `1px solid ${token.colorBorderSecondary}`,
        background: token.colorBgElevated
    };

    const searchStyle = {
        marginTop: token.marginSM
    };

    const listStyle = {
        flex: 1,
        overflow: 'auto',
        padding: token.paddingXS
    };

    const listItemStyle = (isSelected) => ({
        margin: `${token.marginXS} 0`,
        padding: token.paddingSM,
        borderRadius: token.borderRadiusLG,
        cursor: 'pointer',
        transition: 'all 0.2s',
        background: isSelected ? token.colorPrimaryBg : 'transparent',
        border: isSelected ? `1px solid ${token.colorPrimaryBorder}` : 'transparent',
        '&:hover': {
            background: isSelected ? token.colorPrimaryBg : token.colorBgTextHover
        }
    });

    return (
        <div style={sidebarStyle}>
            <div style={headerStyle}>
                <Flex align="center" gap="small">
                    <MessageOutlined style={{ fontSize: 20, color: token.colorPrimary }} />
                    <Title level={4} style={{ margin: 0, color: token.colorTextHeading }}>
                        Messages
                    </Title>
                </Flex>
                <Input
                    placeholder="Search conversations..."
                    prefix={<SearchOutlined style={{ color: token.colorTextSecondary }} />}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={searchStyle}
                    size="large"
                />
            </div>

            <div id="chat-sidebar" style={listStyle}>
                <InfiniteScroll
                    dataLength={filteredChats.length}
                    next={fetchMoreChats}
                    hasMore={hasMore}
                    loader={
                        <div style={{ textAlign: 'center', padding: token.paddingMD }}>
                            <Text type="secondary">Loading more conversations...</Text>
                        </div>
                    }
                    scrollableTarget="chat-sidebar"
                    endMessage={
                        <div style={{ textAlign: 'center', padding: token.paddingMD }}>
                            <Text type="secondary">No more conversations to load</Text>
                        </div>
                    }
                >
                    <List
                        dataSource={filteredChats}
                        renderItem={(chat) => {
                            const { letter, color, bgColor } = getAvatarProps(chat, userId);
                            const isSelected = selectedChat?.id === chat.id;

                            return (
                                <Card
                                    size="small"
                                    style={listItemStyle(isSelected)}
                                    onClick={() => onSelectChat(chat)}
                                    hoverable
                                >
                                    <Flex align="center" gap="middle">
                                        <Avatar
                                            size={48}
                                            style={{ backgroundColor: bgColor, color: color, fontSize: 18, fontWeight: 600 }}
                                        >
                                            {letter}
                                        </Avatar>
                                        <Flex vertical style={{ flex: 1, minWidth: 0 }}>
                                            <Text strong ellipsis style={{ fontSize: 14 }}>
                                                {chat.job_title || (chat.client_id && chat.freelancer_id ? 'Group Chat' : 'Chat')}
                                            </Text>
                                            <Text type="secondary" style={{ fontSize: 12 }}>Job ID: {chat.job_id}</Text>
                                            <Text type="secondary" style={{ fontSize: 11 }}>
                                                {new Date(chat.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </Text>
                                        </Flex>
                                        {chat.unread_count > 0 && (
                                            <Badge count={chat.unread_count} style={{ backgroundColor: token.colorPrimary, fontSize: 10 }} />
                                        )}
                                    </Flex>
                                </Card>
                            );
                        }}
                    />
                </InfiniteScroll>
            </div>
        </div>
    );
});

// MessageArea Component (now returns a div for reusability)
const MessageArea = React.memo(({
    chat, messages, onSendMessage, onBack, isMobile,
    newMessage, setNewMessage, attachment, setAttachment,
    messagesEndRef
}) => {
    const { token } = useToken();
    const userId = parseInt(localStorage.getItem('user_id'));

    const handleFormSubmit = (e) => {
        e.preventDefault();
        onSendMessage();
    };

    if (!chat) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', background: token.colorBgLayout }}>
                <Card style={{ textAlign: 'center', maxWidth: 400, border: 'none', boxShadow: 'none', background: 'transparent' }}>
                    <Space direction="vertical" size="large">
                        <MessageOutlined style={{ fontSize: 64, color: token.colorTextSecondary }} />
                        <div>
                            <Title level={3} style={{ color: token.colorTextHeading }}>Welcome to Messages</Title>
                            <Text type="secondary">Select a conversation from the sidebar to start messaging</Text>
                        </div>
                    </Space>
                </Card>
            </div>
        );
    }
    
    const participants = [chat.freelancer_name, chat.client_name, chat.admin_name].filter(name => name && name !== 'N/A').join(', ') || 'No participants';

    const headerStyle = {
        padding: token.paddingLG,
        borderBottom: `1px solid ${token.colorBorderSecondary}`,
        background: token.colorBgElevated,
        position: 'sticky',
        top: 0,
        zIndex: 10
    };
    
    const messageAreaStyle = {
        display: 'flex',
        flexDirection: 'column',
        height: '100%', // Changed to 100% to fill container
        background: token.colorBgContainer
    };

    const messagesStyle = {
        flex: 1,
        overflow: 'auto',
        padding: token.paddingLG,
    };

    const inputStyle = {
        padding: token.paddingLG,
        borderTop: `1px solid ${token.colorBorderSecondary}`,
        background: token.colorBgElevated
    };

    const messageStyle = (isSent) => ({
        marginBottom: token.marginMD,
        display: 'flex',
        justifyContent: isSent ? 'flex-end' : 'flex-start',
        gap: token.marginSM
    });

    const bubbleStyle = (isSent) => ({
        maxWidth: '70%',
        padding: `${token.paddingSM}px ${token.paddingMD}px`,
        borderRadius: token.borderRadiusLG,
        background: isSent ? token.colorPrimary : token.colorBgElevated,
        border: `1px solid ${isSent ? token.colorPrimaryBorder : token.colorBorderSecondary}`,
        position: 'relative'
    });

    return (
        <div style={messageAreaStyle}>
            <header style={headerStyle}>
                <Flex align="center" gap="middle">
                    {isMobile && <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBack} size="large" />}
                    <Avatar size={48} style={{ backgroundColor: getAvatarProps(chat, userId).bgColor, color: getAvatarProps(chat, userId).color, fontSize: 18, fontWeight: 600 }}>
                        {getAvatarProps(chat, userId).letter}
                    </Avatar>
                    <Flex vertical style={{ flex: 1 }}>
                        <Title level={4} style={{ margin: 0 }}>{chat.job_title || (chat.client_id && chat.freelancer_id ? 'Group Chat' : 'Chat')}</Title>
                        <Text type="secondary" style={{ fontSize: 12 }}>Participants: {participants}</Text>
                    </Flex>
                </Flex>
            </header>

            <main style={messagesStyle}>
                {messages.map((message) => {
                    const { letter, color, bgColor } = getAvatarProps(chat, userId, message);
                    const isSent = message.sender_id === userId;

                    return (
                        <div key={message.id} style={messageStyle(isSent)}>
                            {!isSent && (
                                <Tooltip title={message.sender_name || 'Unknown'} placement="right">
                                    <Avatar size={32} style={{ backgroundColor: bgColor, color: color, fontSize: 14, fontWeight: 600 }}>
                                        {letter}
                                    </Avatar>
                                </Tooltip>
                            )}
                            <div style={bubbleStyle(isSent)}>
                                <Paragraph style={{ margin: 0, color: isSent ? '#fff' : token.colorText, fontSize: 14, lineHeight: 1.5 }}>
                                    {message.content || ''}
                                </Paragraph>
                                {message.attachment && (
                                    <div style={{ marginTop: token.marginXS }}>
                                        <Button type="link" icon={<PaperClipOutlined />} style={{ color: isSent ? '#fff' : token.colorPrimary, padding: 0, height: 'auto' }} onClick={() => window.open(message.attachment, '_blank')}>
                                            View Attachment
                                        </Button>
                                    </div>
                                )}
                                <Text style={{ fontSize: 11, color: isSent ? 'rgba(255,255,255,0.7)' : token.colorTextSecondary, display: 'block', marginTop: token.marginXS }}>
                                    {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </Text>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </main>

            <footer style={inputStyle}>
                {attachment && (
                    <Card size="small" style={{ marginBottom: token.marginSM, background: token.colorInfoBg, border: `1px solid ${token.colorInfoBorder}` }}>
                        <Flex align="center" gap="small">
                            <PaperClipOutlined style={{ color: token.colorInfo }} />
                            <Text ellipsis style={{ flex: 1, fontSize: 12 }}>{attachment.name}</Text>
                            <Button type="text" size="small" icon={<CloseOutlined />} onClick={() => setAttachment(null)} style={{ color: token.colorTextSecondary }} />
                        </Flex>
                    </Card>
                )}
                <form onSubmit={handleFormSubmit}>
                    <Flex gap="small" align="center">
                        <Input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type your message..." size="large" style={{ flex: 1 }} autoComplete="off" />
                        <Upload showUploadList={false} beforeUpload={file => { setAttachment(file); return false; }}>
                            <Button icon={<PaperClipOutlined />} size="large" style={{ borderColor: token.colorBorder, color: token.colorTextSecondary }} />
                        </Upload>
                        <Button type="primary" htmlType="submit" icon={<SendOutlined />} disabled={!newMessage.trim() && !attachment} size="large" />
                    </Flex>
                </form>
            </footer>
        </div>
    );
});

// Main Messages Component with restored desktop layout and improved mobile layout
const Messages = () => {
    const { token } = useToken();
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [attachment, setAttachment] = useState(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

    const selectedChatIdRef = useRef(null);
    useEffect(() => {
        selectedChatIdRef.current = selectedChat?.id;
    }, [selectedChat]);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const fetchChats = useCallback(async (pageNum = 1, append = false) => {
        if (pageNum === 1) setLoading(true);
        try {
            const { data } = await axios.get(`/api/chats?page=${pageNum}&per_page=10`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
            const sortedChats = data.chats.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
            setChats(prev => append ? [...prev, ...sortedChats] : sortedChats);
            setHasMore(data.chats.length === 10);
            const chatId = new URLSearchParams(location.search).get('chat_id');
            if (chatId && !selectedChat) {
                const chat = sortedChats.find(c => c.id === parseInt(chatId));
                if (chat) setSelectedChat(chat);
            }
        } catch (error) {
            console.error('Failed to fetch chats:', error);
        } finally {
            if (pageNum === 1) setLoading(false);
        }
    }, [location.search, selectedChat]);

    useEffect(() => {
        fetchChats(1);
    }, [fetchChats]);

    const fetchMoreChats = useCallback(() => {
        if (hasMore) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchChats(nextPage, true);
        }
    }, [page, hasMore, fetchChats]);

    useEffect(() => {
        if (selectedChat) {
            axios.get(`/api/chats/${selectedChat.id}/messages`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
                .then(response => setMessages(response.data.messages))
                .catch(error => console.error('Failed to fetch messages:', error));
        }
    }, [selectedChat]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        const userId = parseInt(localStorage.getItem('user_id'));
        if (!userId) return;

        const pusher = new Pusher('9bcd266cfceb29b393f1', {
            cluster: 'ap2',
            forceTLS: true,
            authorizer: (channel, options) => ({
                authorize: (socketId, callback) => {
                    fetchCsrfToken().then(() => {
                        axios.post('/api/pusher/auth', { socket_id: socketId, channel_name: channel.name }, { withCredentials: true, headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
                            .then(response => callback(null, response.data))
                            .catch(error => {
                                console.error("Pusher authentication failed:", error);
                                callback(new Error(`Pusher auth failed`), { auth: "" });
                            });
                    });
                }
            })
        });

        const channel = pusher.subscribe(`presence-chat.${userId}`);
        const messageHandler = (data) => {
            if (selectedChatIdRef.current === data.chat_id) {
                setMessages(prev => [...prev, data]);
            }
            setChats(prevChats => {
                const updatedChats = prevChats.map(chat =>
                    chat.id === data.chat_id ? { ...chat, unread_count: chat.id === selectedChatIdRef.current ? 0 : (chat.unread_count || 0) + 1, updated_at: new Date().toISOString() } : chat
                );
                return updatedChats.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
            });
        };
        channel.bind('MessageSent', messageHandler);

        return () => {
            pusher.unsubscribe(`presence-chat.${userId}`);
            channel.unbind('MessageSent', messageHandler);
        };
    }, []);

    const handleSelectChat = useCallback((chat) => {
        setSelectedChat({ ...chat, unread_count: 0 });
        setMessages([]);
        navigate(`?chat_id=${chat.id}`);
        setChats(prev => prev.map(c => c.id === chat.id ? { ...c, unread_count: 0 } : c));
    }, [navigate]);

    const handleSendMessage = useCallback(async () => {
        if ((!newMessage.trim() && !attachment) || !selectedChat) return;

        const formData = new FormData();
        formData.append('content', newMessage);
        if (attachment) formData.append('attachment', attachment);

        const tempId = Date.now();
        const optimisticMessage = {
            id: tempId,
            chat_id: selectedChat.id,
            sender_id: parseInt(localStorage.getItem('user_id')),
            sender_name: 'You',
            content: newMessage,
            attachment: attachment ? URL.createObjectURL(attachment) : null,
            created_at: new Date().toISOString()
        };

        setMessages(prev => [...prev, optimisticMessage]);
        setNewMessage('');
        setAttachment(null);

        try {
            await axios.post(`/api/chats/${selectedChat.id}/messages`, formData, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'multipart/form-data' } });
        } catch (error) {
            console.error('Failed to send message:', error);
            setMessages(prev => prev.filter(m => m.id !== tempId));
        }
    }, [newMessage, attachment, selectedChat]);
    
    if (loading) {
        return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><Spin size="large" /></div>;
    }

    const commonMessageAreaProps = {
        messages, onSendMessage: handleSendMessage, onBack: () => setSelectedChat(null), isMobile,
        newMessage, setNewMessage, attachment, setAttachment, messagesEndRef
    };

    const commonSidebarProps = {
        chats, selectedChat, onSelectChat: handleSelectChat, fetchMoreChats, hasMore
    };

    if (isMobile) {
        return selectedChat ? (
            <MessageArea chat={selectedChat} {...commonMessageAreaProps} />
        ) : (
            <div>
                <ChatSidebar {...commonSidebarProps} />
                <MessageArea chat={null} {...commonMessageAreaProps} />
            </div>
        );
    }
    
    return (
        <Layout style={{ height: '100vh' }}>
            <Sider theme="light" width={350}>
                <ChatSidebar {...commonSidebarProps} />
            </Sider>
            <Content>
                <MessageArea chat={selectedChat} {...commonMessageAreaProps} />
            </Content>
        </Layout>
    );
};

export default Messages;