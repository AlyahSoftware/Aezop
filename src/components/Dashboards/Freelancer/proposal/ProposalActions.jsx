/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { Button, Space, Modal, Upload, Input, message, Progress } from 'antd';
import { EyeOutlined, UploadOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import PropTypes from 'prop-types';
import FreelancerMessage from './FreelancerMessage';
import DisputeForm from '../../../pages/DisputeForm';
import { uploadHiredJobFiles } from '../../../../services/api';

const ProposalActions = ({
  proposal,
  hiredJobs,
  startJob,
  finishJob,
  chats,
  handleViewDetails,
  setChatModalVisible,
  setSelectedProposalForChat,
  setChatParticipants,
  setConfirmChatModalVisible,
  messageApi,
  isMobile,
}) => {
  const hiredJob = hiredJobs[proposal.job_id];
  const canUploadOrFinish = ['working', 'revision'].includes(hiredJob?.status);
  const hasFiles = hiredJob?.files?.length > 0;

  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [disputeModalVisible, setDisputeModalVisible] = useState(false);
  const [files, setFiles] = useState([]);
  const [link, setLink] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleUploadFiles = async () => {
    if (files.length === 0) {
      message.error('Please select at least one file to upload');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Wrap your existing uploadHiredJobFiles to support progress
      await uploadHiredJobFiles(proposal.job_id, { files, link }, (progressEvent) => {
        if (progressEvent.lengthComputable) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        }
      });

      messageApi.success('Files uploaded successfully');
      setUploadModalVisible(false);
      setFiles([]);
      setLink('');
      setUploadProgress(0);
    } catch (error) {
      messageApi.error(error.response?.data?.message || 'Failed to upload files');
    } finally {
      setUploading(false);
    }
  };

  const renderJobStatusButton = (job) => {
    if (!job) return null;
    const state = job.status;
    const statusMap = {
      working: { text: 'Working', type: 'primary' },
      delivered: { text: 'Delivered', type: 'default' },
      client_accepted: { text: 'Client Accepted', type: 'default' },
      revision: { text: 'Revision Requested', type: 'default' },
      cancelled: { text: 'Cancelled', type: 'default' },
    };
    const config = statusMap[state];
    return config ? <Button disabled type={config.type} size="small">{config.text}</Button> : null;
  };

  return (
    <>
      <Space size="small" style={{ justifyContent: 'flex-end', width: '100%' }}>
        <Button
          icon={<EyeOutlined />}
          onClick={() => handleViewDetails(proposal)}
          size="small"
          aria-label="View proposal details"
        >
          {isMobile ? '' : 'View'}
        </Button>

        {hiredJob ? (
          <>
            {renderJobStatusButton(hiredJob)}
            {canUploadOrFinish && (
              <>
                <Button
                  type="default"
                  icon={<UploadOutlined />}
                  onClick={() => setUploadModalVisible(true)}
                  size="small"
                  aria-label="Upload files"
                >
                  {isMobile ? '' : 'Upload Files'}
                </Button>
                <Button
                  type="primary"
                  onClick={() => finishJob(proposal.job_id)}
                  size="small"
                  aria-label="Mark job as finished"
                  disabled={!hasFiles}
                >
                  Finish
                </Button>
              </>
            )}
            {['working', 'delivered', 'revision'].includes(hiredJob.status) && (
              <Button
                type="default"
                icon={<ExclamationCircleOutlined />}
                onClick={() => setDisputeModalVisible(true)}
                size="small"
                aria-label="Raise dispute"
              >
                {isMobile ? '' : 'Dispute'}
              </Button>
            )}
          </>
        ) : (
          <Button
            type="primary"
            disabled={proposal.job?.status !== 'hired'}
            onClick={() => startJob(proposal.job_id)}
            size="small"
            aria-label="Start job"
          >
            Start
          </Button>
        )}

        <FreelancerMessage
          proposal={proposal}
          chats={chats}
          setChatModalVisible={setChatModalVisible}
          setSelectedProposalForChat={setSelectedProposalForChat}
          setChatParticipants={setChatParticipants}
          setConfirmChatModalVisible={setConfirmChatModalVisible}
          messageApi={messageApi}
          isMobile={isMobile}
        />
      </Space>

      {/* Upload Modal with Progress Bar */}
      <Modal
        title="Upload Files for Job"
        open={uploadModalVisible}
        onOk={handleUploadFiles}
        onCancel={() => {
          if (!uploading) {
            setUploadModalVisible(false);
            setFiles([]);
            setLink('');
            setUploadProgress(0);
          }
        }}
        okText={uploading ? `Uploading... ${uploadProgress}%` : 'Upload'}
        cancelText="Cancel"
        okButtonProps={{ disabled: files.length === 0 || uploading }}
        cancelButtonProps={{ disabled: uploading }}
        closable={!uploading}
        maskClosable={!uploading}
      >
        <Upload
          multiple
          accept=".pdf,.zip,.mp4,.avi,.mov,.jpg,.jpeg,.png,.xlsx,.csv"
          beforeUpload={(file) => {
            setFiles((prev) => [...prev, file]);
            return false;
          }}
          onRemove={(file) => {
            setFiles((prev) => prev.filter((f) => f.uid !== file.uid));
          }}
          fileList={files}
          disabled={uploading}
        >
          <Button icon={<UploadOutlined />} disabled={uploading}>
            Select Files
          </Button>
        </Upload>

        {/* Progress Bar - Only shown during upload */}
        {uploading && (
          <div style={{ margin: '20px 0' }}>
            <Progress
              percent={uploadProgress}
              status={uploadProgress === 100 ? 'success' : 'active'}
              strokeColor={{
                '0%': '#108ee9',
                '100%': '#87d068',
              }}
            />
            <div style={{ textAlign: 'center', marginTop: 8, color: '#666', fontSize: 13 }}>
              Uploading your files... {uploadProgress}%
            </div>
          </div>
        )}

        <Input
          placeholder="Optional URL (e.g., https://example.com)"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          style={{ marginTop: 16 }}
          disabled={uploading}
        />
      </Modal>

      <DisputeForm
        visible={disputeModalVisible}
        onCancel={() => setDisputeModalVisible(false)}
        jobId={proposal.job_id}
        messageApi={messageApi}
      />
    </>
  );
};

ProposalActions.propTypes = {
  proposal: PropTypes.object.isRequired,
  hiredJobs: PropTypes.object.isRequired,
  startJob: PropTypes.func.isRequired,
  finishJob: PropTypes.func.isRequired,
  chats: PropTypes.object.isRequired,
  handleViewDetails: PropTypes.func.isRequired,
  setChatModalVisible: PropTypes.func.isRequired,
  setSelectedProposalForChat: PropTypes.func.isRequired,
  setChatParticipants: PropTypes.func.isRequired,
  setConfirmChatModalVisible: PropTypes.func.isRequired,
  messageApi: PropTypes.object.isRequired,
  isMobile: PropTypes.bool.isRequired,
};

export default ProposalActions;