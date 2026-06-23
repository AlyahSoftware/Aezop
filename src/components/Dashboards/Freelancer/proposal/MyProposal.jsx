/* eslint-disable react-refresh/only-export-components */
/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Spin, Card, Grid, Empty, message } from 'antd';
import axios from 'axios';
import moment from 'moment';
import PropTypes from 'prop-types';
import { getChats, uploadHiredJobFiles } from '../../../../services/api';
import ProposalHeader from './ProposalHeader';
import ProposalTable from './ProposalTable';
import ProposalCard from './ProposalCard';
import MyProposalModal from './MyProposalModal';

const { useBreakpoint } = Grid;

const MyProposals = ({ messageApi }) => {
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const [proposals, setProposals] = useState([]);
  const [hiredJobs, setHiredJobs] = useState({});
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [loading, setLoading] = useState(false);
  const [viewModal, setViewModal] = useState({ open: false, proposal: null });
  const [notificationModal, setNotificationModal] = useState({ open: false, loading: false });
  const [notifications, setNotifications] = useState([]);
  const [chats, setChats] = useState({});
  const [chatModalVisible, setChatModalVisible] = useState(false);
  const [confirmChatModalVisible, setConfirmChatModalVisible] = useState(false);
  const [selectedProposalForChat, setSelectedProposalForChat] = useState(null);
  const [chatParticipants, setChatParticipants] = useState({ client_name: 'N/A', admin_name: 'N/A' });
  const [countdowns, setCountdowns] = useState({});

  const unreadCount = useMemo(
    () => notifications.filter(n => !n.read).length,
    [notifications]
  );

  // -------- Countdown Timer Logic --------
  const calculateCountdown = useCallback((startDate) => {
    if (!startDate) return null;
    const start = moment(startDate);
    const end = start.clone().add(30, 'days');
    const now = moment();
    const duration = moment.duration(end.diff(now));

    if (duration.asMilliseconds() <= 0) {
      return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    return {
      expired: false,
      days: Math.floor(duration.asDays()),
      hours: duration.hours(),
      minutes: duration.minutes(),
      seconds: duration.seconds(),
    };
  }, []);

  const updateCountdowns = useCallback(() => {
    setCountdowns((prev) => {
      const newCountdowns = {};
      Object.keys(hiredJobs).forEach((jobId) => {
        const startDate = hiredJobs[jobId]?.started_at;
        if (startDate) {
          newCountdowns[jobId] = calculateCountdown(startDate);
        }
      });
      return newCountdowns;
    });
  }, [hiredJobs, calculateCountdown ]);

  useEffect(() => {
    updateCountdowns();
    const interval = setInterval(updateCountdowns, 1000);
    return () => clearInterval(interval);
  }, [updateCountdowns]);

  // -------- Fetchers --------
  const fetchHiredJobs = useCallback(async () => {
    try {
      const response = await axios.get('/api/hired-jobs', {
        headers: { 'Accept': 'application/json' },
      });

      const hiredJobsMap = Object.fromEntries(
        (response.data?.data || []).map(hiredJob => [
          hiredJob.job_id,
          {
            ...hiredJob,
            started_at: hiredJob.started_at ? moment(hiredJob.started_at) : null,
          }
        ])
      );

      setHiredJobs(hiredJobsMap);
    } catch (error) {
      console.error('Error fetching hired jobs:', error, 'Response:', error.response?.data);
      messageApi.error(error.response?.data?.message || 'Failed to load hired jobs');
      setHiredJobs({});
    }
  }, [messageApi]);

  const fetchProposals = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/proposals/my-proposals?page=${page}`, {
        headers: { 'Accept': 'application/json' },
      });

      const {
        data = [],
        current_page = 1,
        per_page = 10,
        total = 0
      } = response.data || {};

      setProposals(data);
      setPagination({ current: current_page, pageSize: per_page, total });
    } catch (error) {
      console.error('Error fetching proposals:', error, 'Response:', error.response?.data);
      messageApi.error(error.response?.data?.message || 'Failed to load proposals');
      setProposals([]);
      setPagination({ current: 1, pageSize: 10, total: 0 });
    } finally {
      setLoading(false);
    }
  }, [messageApi]);

  const fetchNotifications = useCallback(async (showLoadingSpinner = false) => {
    if (showLoadingSpinner) {
      setNotificationModal(prev => ({ ...prev, loading: true }));
    }
    try {
      const response = await axios.get('/api/notifications', {
        headers: { 'Accept': 'application/json' },
      });
      setNotifications(response.data?.data || []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      messageApi.error(error.response?.data?.message || 'Failed to load notifications');
      setNotifications([]);
    } finally {
      if (showLoadingSpinner) {
        setNotificationModal(prev => ({ ...prev, loading: false }));
      }
    }
  }, [messageApi]);

  const loadChats = useCallback(async () => {
    try {
      const response = await getChats();
      const chatMap = Object.fromEntries((response?.chats || []).map(chat => [chat.job_id, chat]));
      setChats(chatMap);
    } catch (error) {
      console.error('Error loading chats:', error);
      messageApi.error('Failed to load chats.');
    }
  }, [messageApi]);

  // -------- Actions --------
  const markNotificationAsRead = useCallback(async (notificationId) => {
    const originalNotifications = [...notifications];
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
    try {
      await axios.patch(`/api/notifications/${notificationId}/read`, {}, {
        headers: { 'Accept': 'application/json' },
      });
    } catch (error) {
      console.error(`Error marking notification ${notificationId} as read:`, error);
      messageApi.error('Failed to mark notification as read');
      setNotifications(originalNotifications);
    }
  }, [notifications, messageApi]);

  const startJob = useCallback(async (jobId) => {
    try {
      await axios.post(`/api/hired-jobs/${jobId}/start`, {}, {
        headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      });
      messageApi.success('Job started successfully');
      await Promise.all([fetchProposals(pagination.current), fetchHiredJobs()]);
    } catch (error) {
      console.error('Error starting job:', error);
      messageApi.error(error.response?.data?.message || 'Failed to start job');
    }
  }, [pagination.current, messageApi]);

  const finishJob = useCallback(async (jobId) => {
    try {
      await axios.post(`/api/hired-jobs/${jobId}/finish`, {}, {
        headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      });
      messageApi.success('Job marked as delivered');
      await Promise.all([fetchProposals(pagination.current), fetchHiredJobs()]);
    } catch (error) {
      console.error('Error finishing job:', error);
      messageApi.error(error.response?.data?.message || 'Failed to mark job as delivered');
    }
  }, [pagination.current, messageApi]);

  const uploadFiles = useCallback(async (jobId, data) => {
    try {
      await uploadHiredJobFiles(jobId, data);
      await fetchHiredJobs();
      messageApi.success('Files uploaded successfully');
    } catch (error) {
      // Error handled in api.js
    }
  }, [messageApi]);

  const handleTableChange = useCallback(({ current }) => {
    fetchProposals(current);
  }, [fetchProposals]);

  const handleViewDetails = useCallback((proposal) => {
    setViewModal({ open: true, proposal });
  }, []);

  const handleViewModalCancel = useCallback(() => {
    setViewModal({ open: false, proposal: null });
  }, []);

  const handleNotificationModalOpen = useCallback(() => {
    setNotificationModal({ open: true, loading: true });
    fetchNotifications(true);
  }, [fetchNotifications]);

  const handleNotificationModalCancel = useCallback(() => {
    setNotificationModal(prev => ({ ...prev, open: false }));
  }, []);

  // -------- Effect: run ONCE on mount --------
  useEffect(() => {
    const loadInitialData = async () => {
      await Promise.all([
        fetchProposals(1),
        fetchHiredJobs(),
        fetchNotifications(),
        loadChats(),
      ]);
    };
    loadInitialData();

    const notificationInterval = setInterval(() => fetchNotifications(false), 30000);
    return () => clearInterval(notificationInterval);
  }, []);

  return (
    <div style={{ padding: isMobile ? 8 : 24, background: '#f0f2f5', minHeight: '100vh' }}>
      <style>
        {`
          @keyframes blink {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
          }
        `}
      </style>
      <ProposalHeader
        isMobile={isMobile}
        unreadCount={unreadCount}
        handleNotificationModalOpen={handleNotificationModalOpen}
        notificationModal={notificationModal}
        notifications={notifications}
        markNotificationAsRead={markNotificationAsRead}
        handleNotificationModalCancel={handleNotificationModalCancel}
      />
      <Spin spinning={loading} tip="Loading proposals...">
        {isMobile ? (
          proposals.length > 0 ? (
            proposals.map(proposal => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                hiredJobs={hiredJobs}
                countdowns={countdowns}
                isMobile={isMobile}
                handleViewDetails={handleViewDetails}
                startJob={startJob}
                finishJob={finishJob}
                uploadFiles={uploadFiles}
                chats={chats}
                setChatModalVisible={setChatModalVisible}
                setSelectedProposalForChat={setSelectedProposalForChat}
                setChatParticipants={setChatParticipants}
                setConfirmChatModalVisible={setConfirmChatModalVisible}
                messageApi={messageApi}
              />
            ))
          ) : (
            !loading && (
              <Card style={{ borderRadius: 8 }}>
                <Empty description="No proposals submitted yet." />
              </Card>
            )
          )
        ) : (
          <Card style={{ borderRadius: 8, overflow: 'hidden' }}>
            <ProposalTable
              proposals={proposals}
              hiredJobs={hiredJobs}
              countdowns={countdowns}
              pagination={pagination}
              handleTableChange={handleTableChange}
              handleViewDetails={handleViewDetails}
              startJob={startJob}
              finishJob={finishJob}
              uploadFiles={uploadFiles}
              chats={chats}
              setChatModalVisible={setChatModalVisible}
              setSelectedProposalForChat={setSelectedProposalForChat}
              setChatParticipants={setChatParticipants}
              setConfirmChatModalVisible={setConfirmChatModalVisible}
              messageApi={messageApi}
              isMobile={isMobile}
            />
          </Card>
        )}
      </Spin>
      <MyProposalModal
        viewModal={viewModal}
        handleViewModalCancel={handleViewModalCancel}
        chatModalVisible={chatModalVisible}
        setChatModalVisible={setChatModalVisible}
        confirmChatModalVisible={confirmChatModalVisible}
        setConfirmChatModalVisible={setConfirmChatModalVisible}
        selectedProposalForChat={selectedProposalForChat}
        setSelectedProposalForChat={setSelectedProposalForChat}
        chatParticipants={chatParticipants}
        setChatParticipants={setChatParticipants}
        messageApi={messageApi}
        isMobile={isMobile}
      />
    </div>
  );
};

MyProposals.propTypes = {
  messageApi: PropTypes.shape({
    error: PropTypes.func.isRequired,
    success: PropTypes.func.isRequired,
  }).isRequired,
};

export default (props) => {
  const [messageApi, contextHolder] = message.useMessage();
  return (
    <>
      {contextHolder}
      <MyProposals {...props} messageApi={messageApi} />
    </>
  );
};