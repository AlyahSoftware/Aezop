/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useCallback } from 'react';
import { Button, message } from 'antd';
import { MessageOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { createChat, getChats } from '../../../../services/api';

const FreelancerMessage = ({
  proposal,
  chats,
  setChatModalVisible,
  setSelectedProposalForChat,
  setChatParticipants,
  setConfirmChatModalVisible,
  messageApi,
  isMobile,
}) => {
  const navigate = useNavigate();

  const handleChatInitiate = useCallback((proposal) => {
    if (!proposal.job?.client_id) {
      messageApi.error('No client assigned to this job.');
      console.log('No client_id for job:', proposal.job_id);
      return;
    }
    if (proposal.acceptance_status !== 'accepted') {
      messageApi.error('Please ensure the proposal is accepted before starting a chat.');
      console.log('Proposal not accepted:', { proposal_id: proposal.id, status: proposal.acceptance_status });
      return;
    }
    setSelectedProposalForChat(proposal);
    setChatModalVisible(true);
    console.log('Initiating chat for proposal:', proposal.id, 'Job:', proposal.job_id, 'Client:', proposal.job.client_id);
  }, [messageApi, setSelectedProposalForChat, setChatModalVisible]);

  const handleChatNavigate = useCallback(async (jobId) => {
    try {
      const response = await getChats();
      const chatMap = Object.fromEntries(response.chats.map(chat => [chat.job_id, chat]));
      const groupChat = Object.values(chatMap).find(c => 
        c.job_id === jobId && 
        c.client_id && 
        c.freelancer_id
      );
      if (groupChat) {
        console.log('Navigating to existing chat:', groupChat);
        navigate(`/aezop-freelancer/messages?chat_id=${groupChat.id}`);
        messageApi.info('A chat already exists for this job. Navigating to existing chat.');
        return;
      }
      console.log('No chat found for job_id:', jobId);
      handleChatInitiate(proposal);
    } catch (error) {
      console.error('Error checking chats for navigation:', error);
      messageApi.error('Failed to check existing chats. Please try again.');
    }
  }, [proposal, chats, navigate, messageApi, handleChatInitiate]);

  const handleCreateChat = useCallback(async () => {
    if (!proposal) {
      messageApi.error('Please select a proposal.');
      console.log('No proposal selected for chat creation');
      return;
    }
    if (!proposal.job?.client_id) {
      messageApi.error('No client assigned to this job.');
      console.log('No client_id for job:', proposal.job_id);
      return;
    }
    if (proposal.acceptance_status !== 'accepted') {
      messageApi.error('Proposal must be accepted to start a chat.');
      console.log('Proposal not accepted:', { proposal_id: proposal.id, status: proposal.acceptance_status });
      return;
    }
    const chatKey = proposal.job_id;
    try {
      const response = await getChats();
      const chatMap = Object.fromEntries(response.chats.map(chat => [chat.job_id, chat]));
      const groupChat = Object.values(chatMap).find(c => 
        c.job_id === chatKey && 
        c.client_id && 
        c.freelancer_id
      );
      if (groupChat) {
        console.log('Existing chat found:', groupChat);
        navigate(`/aezop-freelancer/messages?chat_id=${groupChat.id}`);
        messageApi.info('A chat already exists for this job. Navigating to existing chat.');
        setChatModalVisible(false);
        setSelectedProposalForChat(null);
        return;
      }
      const chatData = {
        job_id: proposal.job_id,
        freelancer_id: parseInt(localStorage.getItem('user_id')),
        client_id: proposal.job.client_id,
      };
      console.log('Creating chat with data:', chatData);
      const createChatResponse = await createChat(chatData);
      console.log('Chat creation response:', createChatResponse);
      const { chat, participants } = createChatResponse;
      setChatParticipants({
        client_name: participants.client_name || 'N/A',
        admin_name: participants.admin_name || 'N/A',
      });
      setConfirmChatModalVisible(true);
      const updatedChats = await getChats();
      const newChat = updatedChats.chats.find(c => 
        c.job_id === proposal.job_id && 
        c.freelancer_id === parseInt(localStorage.getItem('user_id'))
      );
      if (newChat) {
        console.log('Navigating to new chat:', newChat);
        navigate(`/aezop-freelancer/messages?chat_id=${newChat.id}`);
        setChatModalVisible(false);
        setConfirmChatModalVisible(false);
        setSelectedProposalForChat(null);
        messageApi.success('Chat created successfully.');
      } else {
        console.error('New chat not found in updated chats:', updatedChats);
        messageApi.error('Failed to navigate to new chat. Chat was created but could not be found.');
      }
    } catch (error) {
      console.error('Error creating chat:', error, 'Response:', error.response?.data);
      const errorMessage = error.response?.data?.message;
      if (errorMessage?.includes('chat already exists')) {
        const response = await getChats();
        const chatMap = Object.fromEntries(response.chats.map(chat => [chat.job_id, chat]));
        const groupChat = Object.fromEntries(chatMap).find(c => 
          c.job_id === chatKey && 
          c.client_id && 
          c.freelancer_id
        );
        if (groupChat) {
          console.log('Existing chat found after creation attempt:', groupChat);
          navigate(`/aezop-freelancer/messages?chat_id=${groupChat.id}`);
          messageApi.info('A chat already exists for this job. Navigating to existing chat.');
        } else {
          messageApi.error('A chat already exists but could not be found. Please try again.');
        }
      } else {
        messageApi.error(errorMessage || 'Failed to create chat.');
      }
      setChatModalVisible(false);
      setConfirmChatModalVisible(false);
      setSelectedProposalForChat(null);
    }
  }, [proposal, navigate, messageApi, setChatModalVisible, setSelectedProposalForChat, setChatParticipants, setConfirmChatModalVisible]);

  return (
    proposal.acceptance_status === 'accepted' && (
      <Button
        icon={<MessageOutlined />}
        onClick={() => handleChatNavigate(proposal.job_id)}
        size="small"
        aria-label={chats[proposal.job_id] ? 'Message' : 'Start chat'}
      >
        {isMobile ? '' : chats[proposal.job_id] ? 'Message' : 'Start Chat'}
      </Button>
    )
  );
};

export default FreelancerMessage;