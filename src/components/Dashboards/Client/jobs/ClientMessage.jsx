/* eslint-disable no-unused-vars */

import React, { useState, useEffect, useCallback } from 'react';
import { Button, Modal, message, Typography, Tooltip } from 'antd';
import { MessageOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getChats, createChat } from '../../../../services/api';

const { Text, Paragraph } = Typography;

/**
 * ClientMessage Component
 * 
 * Handles chat functionality for clients, including initiating chats with freelancers
 * and navigating to existing chat conversations.
 * 
 * @param {Object} props - Component props
 * @param {Object} props.job - Job object containing job details
 * @param {Object} props.freelancersMap - Map of freelancer IDs to freelancer objects
 * @param {string} props.userId - Current user's ID
 * @param {Object} props.messageApi - Ant Design message API for notifications
 * @param {boolean} props.isMobile - Whether the device is mobile
 * @returns {JSX.Element} Rendered component
 */
const ClientMessage = ({ job, freelancersMap, userId, messageApi, isMobile }) => {
  // State management
  const [chats, setChats] = useState({});
  const [chatModalVisible, setChatModalVisible] = useState(false);
  const [confirmChatModalVisible, setConfirmChatModalVisible] = useState(false);
  const [selectedJobForChat, setSelectedJobForChat] = useState(null);
  const [selectedFreelancerId, setSelectedFreelancerId] = useState(null);
  const [chatParticipants, setChatParticipants] = useState({ 
    freelancer_name: 'N/A', 
    client_name: 'N/A', 
    admin_name: 'N/A' 
  });

  const navigate = useNavigate();

  /**
   * Loads all chats for the current user
   * Fetches chat data from API and stores in state
   */
  const loadChats = useCallback(async () => {
    try {
      const response = await getChats();
      const chatMap = Object.fromEntries(
        response.chats.map(chat => [chat.job_id, chat])
      );
      setChats(chatMap);
      console.log('Chats loaded:', chatMap);
    } catch (error) {
      console.error('Error loading chats:', error, 'Response:', error.response?.data);
      messageApi.error('Failed to load chats.');
    }
  }, [messageApi]);

  /**
   * Initiates chat creation process
   * Validates that a freelancer is selected before allowing chat creation
   * 
   * @param {Object} job - Job object to create chat for
   */
  const handleChatInitiate = useCallback((job) => {
    // Validate that a freelancer has been accepted
    if (!job.acceptedFreelancerId) {
      messageApi.error('Please accept a proposal to select a freelancer before starting a chat.');
      console.log(`No freelancer selected for job ${job.id}: acceptedFreelancerId is null`);
      return;
    }

    // Validate that the selected freelancer is valid
    if (!freelancersMap[job.acceptedFreelancerId] && job.acceptedFreelancer === 'No proposal accepted') {
      messageApi.error('Selected freelancer is invalid or not found. Please ensure a valid freelancer is selected.');
      console.log(`Invalid freelancer for job ${job.id}:`, { 
        acceptedFreelancerId: job.acceptedFreelancerId, 
        freelancersMap 
      });
      return;
    }

    // Set selected job and freelancer, then show modal
    setSelectedJobForChat(job);
    setSelectedFreelancerId(job.acceptedFreelancerId);
    setChatModalVisible(true);
    console.log('Initiating chat for job:', job.id, 'with freelancer:', job.acceptedFreelancerId, 'Name:', job.acceptedFreelancer);
  }, [messageApi, freelancersMap]);

  /**
   * Navigates to existing chat or initiates new chat creation
   * Checks if a group chat already exists for the job
   */
  const handleChatNavigate = useCallback(() => {
    // Find existing group chat for this job
    const groupChat = Object.values(chats).find(c => 
      c.job_id === job.id && 
      c.client_id === userId && 
      c.freelancer_id && 
      c.admin_id
    );

    if (groupChat) {
      console.log('Navigating to group chat:', groupChat);
      navigate(`/aezop-client/messages?chat_id=${groupChat.id}`);
    } else {
      console.log('No group chat found for job_id:', job.id);
      handleChatInitiate(job);
    }
  }, [chats, userId, navigate, job, handleChatInitiate]);

  /**
   * Creates a new chat conversation
   * Handles validation, API calls, and navigation to the new chat
   */
  const handleCreateChat = useCallback(async () => {
    // Validate job selection
    if (!selectedJobForChat) {
      messageApi.error('Please select a job.');
      console.log('No job selected for chat creation');
      return;
    }

    // Validate freelancer selection
    if (!selectedFreelancerId) {
      messageApi.error('Please select a valid freelancer to start a chat.');
      console.log('No freelancer selected for chat creation');
      return;
    }

    // Validate freelancer validity
    if (!freelancersMap[selectedFreelancerId] && selectedJobForChat.acceptedFreelancer === 'No proposal accepted') {
      messageApi.error('Invalid freelancer selected. Please ensure a valid freelancer is chosen.');
      console.log('Invalid freelancer_id:', selectedFreelancerId, 'Freelancers map:', freelancersMap);
      return;
    }

    const chatKey = selectedJobForChat.id;
    
    // Check if group chat already exists
    const groupChat = Object.values(chats).find(c => 
      c.job_id === chatKey && 
      c.client_id === userId && 
      c.freelancer_id === selectedFreelancerId && 
      c.admin_id
    );

    if (groupChat) {
      console.log('Group chat already exists:', groupChat);
      navigate(`/aezop-client/messages?chat_id=${groupChat.id}`);
      setChatModalVisible(false);
      setConfirmChatModalVisible(false);
      setSelectedJobForChat(null);
      setSelectedFreelancerId(null);
      return;
    }

    try {
      // Prepare chat data for API call
      const chatData = {
        job_id: selectedJobForChat.id,
        client_id: userId,
        freelancer_id: selectedFreelancerId,
      };

      console.log('Creating chat with data:', chatData);
      const response = await createChat(chatData);
      console.log('Chat creation response:', response);

      const { chat, participants } = response;

      // Set chat participants for confirmation modal
      setChatParticipants({
        freelancer_name: participants.freelancer_name || selectedJobForChat.acceptedFreelancer || 'N/A',
        client_name: participants.client_name || 'You',
        admin_name: participants.admin_name || 'N/A',
      });

      setConfirmChatModalVisible(true);
      await loadChats();

      // Find the newly created chat and navigate to it
      const updatedChats = await getChats();
      const newChat = updatedChats.chats.find(c => 
        c.job_id === selectedJobForChat.id && 
        c.client_id === userId && 
        c.freelancer_id === selectedFreelancerId
      );

      if (newChat) {
        console.log('Navigating to new chat:', newChat);
        setTimeout(() => {
          navigate(`/aezop-client/messages?chat_id=${newChat.id}`);
          setChatModalVisible(false);
          setConfirmChatModalVisible(false);
          setSelectedJobForChat(null);
          setSelectedFreelancerId(null);
        }, 1500);
      } else {
        console.error('New chat not found in updated chats:', updatedChats);
       // messageApi.error('Failed to navigate to new chat.');
      }

      messageApi.success('Chat created successfully.');
    } catch (error) {
      console.error('Error creating chat:', error, 'Response:', error.response?.data);
      messageApi.error(error.response?.data?.message || 'Failed to create chat.');
      setChatModalVisible(false);
      setConfirmChatModalVisible(false);
      setSelectedJobForChat(null);
      setSelectedFreelancerId(null);
    }
  }, [selectedJobForChat, selectedFreelancerId, chats, userId, navigate, messageApi, loadChats, freelancersMap]);

  // Load chats on component mount
  useEffect(() => {
    loadChats();
  }, [loadChats]);

  return (
    <>
      {/* Chat Button with Tooltip */}
      <Tooltip 
        title={
          job.acceptedFreelancerId && job.acceptedFreelancer !== 'No proposal accepted' 
            ? 'Start Chat' 
            : 'Accept a proposal to start chat'
        }
      >
        <Button
          icon={<MessageOutlined />}
          onClick={handleChatNavigate}
          size="small"
          disabled={!job.acceptedFreelancerId || job.acceptedFreelancer === 'No proposal accepted'}
          aria-label="Start Chat"
        />
      </Tooltip>

      {/* Chat Initiation Modal */}
      <Modal
        title="Start Chat"
        open={chatModalVisible}
        onOk={() => {
          setChatModalVisible(false);
          handleCreateChat();
        }}
        onCancel={() => {
          setChatModalVisible(false);
          setSelectedJobForChat(null);
          setSelectedFreelancerId(null);
        }}
        okText="Start Chat"
        cancelText="Cancel"
        okButtonProps={{ 
          disabled: !selectedFreelancerId || selectedJobForChat?.acceptedFreelancer === 'No proposal accepted' 
        }}
        width={isMobile ? '95vw' : 400}
      >
        <Text>Start a chat for job: {selectedJobForChat?.title || 'N/A'}</Text>
        
        {selectedFreelancerId && selectedJobForChat?.acceptedFreelancer !== 'No proposal accepted' ? (
          <Paragraph>
            Chat will include:
            <ul>
              <li>Freelancer: {selectedJobForChat?.acceptedFreelancer || 'N/A'}</li>
              <li>Client: You</li>
              <li>Admin: (Selected by system)</li>
            </ul>
          </Paragraph>
        ) : (
          <Paragraph type="secondary">
            Please select a valid freelancer by accepting a proposal before starting a chat.
          </Paragraph>
        )}
      </Modal>

      {/* Chat Confirmation Modal */}
      <Modal
        title="Confirm Chat Creation"
        open={confirmChatModalVisible}
        onOk={() => {
          setConfirmChatModalVisible(false);
        }}
        onCancel={() => {
          setConfirmChatModalVisible(false);
          setSelectedJobForChat(null);
          setSelectedFreelancerId(null);
        }}
        okText="OK"
        cancelText="Cancel"
        width={isMobile ? '95vw' : 400}
      >
        <Text>Chat created for job: {selectedJobForChat?.title || 'N/A'}</Text>
        <Paragraph>
          Participants:
          <ul>
            <li>Freelancer: {chatParticipants.freelancer_name}</li>
            <li>Client: {chatParticipants.client_name}</li>
            <li>Admin: {chatParticipants.admin_name}</li>
          </ul>
        </Paragraph>
      </Modal>
    </>
  );
};

export default ClientMessage;