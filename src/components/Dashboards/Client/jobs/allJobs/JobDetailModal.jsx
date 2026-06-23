// JobDetailModal.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
Modal,
Row,
Col,
Typography,
Space,
Tag,
Button,
Avatar,
Rate,
Card,
Statistic,
Tooltip,
Dropdown,
Menu,
} from 'antd';
import {
DollarCircleOutlined,
BarChartOutlined,
SafetyCertificateOutlined,
GlobalOutlined,
UserOutlined,
EyeOutlined,
FileTextOutlined,
RocketOutlined,
ClockCircleOutlined,
HourglassOutlined,
LoadingOutlined,
QuestionCircleOutlined,
ShareAltOutlined,
LinkOutlined,
CheckCircleFilled,
CloseCircleOutlined,
FacebookOutlined,
LinkedinOutlined,
SendOutlined,
} from '@ant-design/icons';
import moment from 'moment';
import { Link } from 'react-router-dom';

// Tiptap
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';

const { Title, Text } = Typography;

/**

Helper function to create a basic URL slug from a title.

Used as a fallback if job.slug is not available.
*/
const createSlug = (title) => {
if (!title) return '';
return title
.toLowerCase()
.trim()
.replace(/[^\w\s-]/g, '') // Remove all non-word chars except hyphen/space
.replace(/[\s_-]+/g, '-') // Replace spaces/underscores/multiple hyphens with a single hyphen
.replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
};

/**

JobDetailModal (refactored, responsive, standardized UI)

Props: same as your original component
*/
const JobDetailModal = ({
visible,
onCancel,
job,
client,
onApplyNow,
onShowFundingInfo,
onOpenJobClick,
user,
coins,
hasApplied,
messageApi,
userLoading,
identityVerified,
fetchProposals,
proposalsLoading,
}) => {
if (!job) return null;

// THEME VARIABLE (Aezop primary)
const PRIMARY = '#007bff';

// --- State ---
const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
const [isApplicationClosed, setIsApplicationClosed] = useState(false);
const [copied, setCopied] = useState(false);

// Tiptap editor (read-only)
const editor = useEditor({
extensions: [
StarterKit,
Underline,
TextAlign.configure({ types: ['heading', 'paragraph'] }),
],
content: job?.description || '',
editable: false,
});

// Keep editor content in sync
useEffect(() => {
if (editor && job?.description && editor.getHTML() !== job.description) {
editor.commands.setContent(job.description);
}
}, [job?.description, editor]);

// Fetch proposals when modal visible opens
useEffect(() => {
if (visible && job?.id && fetchProposals) {
fetchProposals(job.id);
}
}, [visible, job?.id, fetchProposals]);

// Countdown - updated to show days/hours/mins/secs
useEffect(() => {
if (!job?.deadline || !moment(job.deadline).isValid()) {
setIsApplicationClosed(false);
return;
}

const calculateTimeLeft = () => {
const now = moment();
const deadline = moment(job.deadline);
const ms = deadline.diff(now);

if (ms <= 0) {
setIsApplicationClosed(true);
return { days: 0, hours: 0, minutes: 0, seconds: 0 };
}

setIsApplicationClosed(false);
const duration = moment.duration(ms);
return {
days: Math.floor(duration.asDays()),
hours: duration.hours(),
minutes: duration.minutes(),
seconds: duration.seconds(),
};
};

setTimeLeft(calculateTimeLeft());

const timer = setInterval(() => {
const remaining = moment(job.deadline).diff(moment());
if (remaining <= 0) {
setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
setIsApplicationClosed(true);
clearInterval(timer);
} else {
setTimeLeft(calculateTimeLeft());
}
}, 1000);

return () => clearInterval(timer);

}, [job?.deadline]);

// Share / Copy link
// MODIFICATION: Use job title slug instead of job ID for the URL and append '?modal=true'
const jobSlug = job?.slug || createSlug(job?.title);

// Construct the URL using the slug (or fallback to ID) and append ?modal=true
const jobUrl = jobSlug
? `${window.location.origin}/jobs/${jobSlug}?modal=true`
: `${window.location.origin}/jobs/${job.id}?modal=true`; // Fallback to ID

const handleCopyLink = useCallback(() => {
if (!jobUrl) return messageApi.error('No job URL available.');
navigator.clipboard.writeText(jobUrl).then(() => {
setCopied(true);
messageApi.success('Job link copied to clipboard!');
setTimeout(() => setCopied(false), 2000);
}, () => {
messageApi.error('Failed to copy link.');
});
}, [jobUrl, messageApi]);

const handleShareSocial = (platform) => {
const text = encodeURIComponent(`Check out this job on Aezop: ${job.title}`);
const url = encodeURIComponent(jobUrl);

switch (platform) {
case 'copy':
handleCopyLink();
return;
case 'facebook':
window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'width=600,height=400');
return;
case 'linkedin':
window.open(`https://www.linkedin.com/shareArticle?mini=true&url=${url}&title=${text}`, '_blank', 'width=600,height=400');
return;
case 'telegram':
window.open(`https://t.me/share/url?url=${url}&text=${text}`, '_blank', 'width=600,height=400');
return;
default:
if (navigator.share) {
navigator.share({ title: job.title, text: text, url: jobUrl }).catch(() => {
messageApi.info('Share cancelled or not supported.');
});
} else {
messageApi.info('Web Share not supported. Use "Copy Link".');
}
}

};

// Dropdown menu (AntD Menu) for sharing
const shareMenu = (
<Menu selectable={false}>
<Menu.Item key="copy" icon={<LinkOutlined />} onClick={() => handleShareSocial('copy')}>
{copied ? 'Copied!' : 'Copy Link'}
</Menu.Item>
<Menu.Item key="facebook" icon={<FacebookOutlined />} onClick={() => handleShareSocial('facebook')}>
Share to Facebook
</Menu.Item>
<Menu.Item key="linkedin" icon={<LinkedinOutlined />} onClick={() => handleShareSocial('linkedin')}>
Share to LinkedIn
</Menu.Item>
<Menu.Item key="telegram" icon={<SendOutlined />} onClick={() => handleShareSocial('telegram')}>
Share to Telegram
</Menu.Item>
</Menu>
);


// Apply click logic (kept and cleaned)
const handleApplyClick = () => {
if (isApplicationClosed) {
messageApi.error('Application deadline has passed. This job is no longer accepting applications.');
return;
}
if (userLoading) {
messageApi.info('Checking authentication status...');
return;
}
if (!user) {
onApplyNow(job.id);
return;
}
if (user.role?.name !== 'aezop-freelance') {
messageApi.error('Please login as Freelancer to apply for jobs.');
return;
}
if (!identityVerified) {
messageApi.error(
<>
Identity verification required to apply for jobs.{' '}
<Link to="/aezop-freelancer/profile" style={{ color: PRIMARY }}>
Verify now
</Link>
</>
);
return;
}
if (hasApplied) {
messageApi.info('Application already submitted for this position.');
return;
}
onApplyNow(job.id);
};


const deadlineDate = job.deadline && moment(job.deadline).isValid()
? moment(job.deadline).format('MMM D, YYYY')
: 'Flexible';

const experienceLevel = job.freelancer_level
? job.freelancer_level.charAt(0).toUpperCase() + job.freelancer_level.slice(1)
: 'Intermediate';

// Render Countdown UI (cleaner)
const renderCountdown = () => {
if (!job.deadline || !moment(job.deadline).isValid()) {
return (
<Text className="text-sm" style={{ color: 'green', fontWeight: 600 }}>
Flexible Deadline
</Text>
);
}

if (isApplicationClosed) {
return (
<Tag color="red" className="text-base font-semibold">
Application Closed
</Tag>
);
}

const { days, hours, minutes, seconds } = timeLeft;
const countdownText = `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;

return (
  <div style={{ textAlign: 'center' }}>
    <Text strong className="block" style={{ display: 'block', fontSize: 12, color: PRIMARY }}>
      <HourglassOutlined style={{ marginRight: 6 }} />
      Time Remaining
    </Text>
    <Text strong style={{ display: 'block', fontSize: 16, color: PRIMARY }}>
      {countdownText}
    </Text>
    <Text type="secondary" style={{ display: 'block', fontSize: 12, marginTop: 6 }}>
      Closes: {deadlineDate}
    </Text>
  </div>
);
};

const isPaymentVerified = client?.payment_status === 'verified';
const isIdentityVerified = client?.identity_status === 'verified';

return (
<Modal
open={visible}
onCancel={onCancel}
footer={null}
width={1100}
style={{ top: 20 }}
bodyStyle={{ height: 'calc(100vh - 120px)', padding: 0, overflow: 'hidden' }}
destroyOnClose
className="job-detail-modal"
title={
<div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
<div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
<RocketOutlined style={{ color: PRIMARY, fontSize: 18 }} />
<Title level={4} style={{ margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
{job.title}
</Title>
</div>


{/* Share icon aligned to far right */}
<Dropdown overlay={shareMenu} placement="bottomRight" trigger={['click']}>
<Button
aria-label="Share job"
icon={<ShareAltOutlined />}
type="text"
style={{ fontSize: 18, color: '#555' }}
/>
</Dropdown>
</div>
}
>
  {/* MODIFICATION: Added className="modal-content-scroll" */}
  <div className="modal-content-scroll" style={{ height: '100%', overflowY: 'auto', padding: 16 }}> 
    <Row gutter={[24, 24]}>
      {/* Left - Main */}
      <Col xs={24} lg={16}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Overview Card */}
          <Card size="small" bodyStyle={{ padding: 16 }} style={{ borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
            <Row align="middle" gutter={[16, 12]}>
              <Col xs={24} sm={8}>
                <Statistic
                  title="Budget"
                  value={job.budget || 'TBD'}
                  prefix={<Text style={{ color: PRIMARY, fontWeight: 700 }}>ETB</Text>}
                  valueStyle={{ color: PRIMARY, fontSize: 20 }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                  <SafetyCertificateOutlined style={{ color: '#28a745' }} />
                  <Text type="secondary" style={{ fontSize: 13, cursor: 'pointer' }} onClick={onShowFundingInfo}>
                    Funded
                  </Text>
                  <Tooltip title="This job has secured funding">
                    <QuestionCircleOutlined style={{ color: '#999' }} />
                  </Tooltip>
                </div>
              </Col>

          <Col xs={24} sm={8} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            {renderCountdown()}
          </Col>

          <Col xs={24} sm={8}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BarChartOutlined />
                <Text strong>Experience</Text>
              </div>
              <Tag style={{ backgroundColor: '#f0f7ff', color: PRIMARY, fontWeight: 600 }}>
                {experienceLevel}
              </Tag>
            </div>
          </Col>
        </Row>
      </Card>

      {/* Description */}
      <Card title={<Title level={5} style={{ margin: 0 }}>Project Description</Title>} bodyStyle={{ padding: 16 }} style={{ borderRadius: 8 }}>
        <div className="tiptap-article">
          {editor && <EditorContent editor={editor} />}
        </div>
      </Card>

      {/* Skills */}
      <Card title={<Title level={5} style={{ margin: 0 }}>Required Skills & Expertise</Title>} bodyStyle={{ padding: 16 }} style={{ borderRadius: 8 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(job.skills || []).map((skill, idx) => (
            <Tag key={skill} style={{
              background: idx % 3 === 0 ? '#e6f7ff' : idx % 3 === 1 ? '#f6ffed' : '#fff7e6',
              color: idx % 3 === 0 ? PRIMARY : idx % 3 === 1 ? '#389e0d' : '#d46b08',
              padding: '6px 12px',
              fontWeight: 600,
              borderRadius: 999
            }}>
              {skill}
            </Tag>
          ))}
        </div>
      </Card>

      {/* Activity */}
      <Card title={<Title level={5} style={{ margin: 0 }}>Project Activity</Title>} bodyStyle={{ padding: 12 }} style={{ borderRadius: 8 }}>
        <Row gutter={[12, 12]}>
          <Col xs={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <FileTextOutlined />
                <Text strong style={{ fontSize: 13 }}>Proposals</Text>
              </div>
              <div style={{ marginTop: 8 }}>
                <Text style={{ fontSize: 18, fontWeight: 700 }}>
                  {/* MODIFICATION: Use job.proposals_count from Laravel withCount */}
                  {proposalsLoading ? <LoadingOutlined /> : job.proposals_count ?? '—'}
                </Text>
              </div>
            </div>
          </Col>

          <Col xs={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <EyeOutlined />
                <Text strong style={{ fontSize: 13 }}>Views</Text>
              </div>
              <div style={{ marginTop: 8 }}>
                {/* job.views is now correctly updated by the backend */}
                <Text style={{ fontSize: 18, fontWeight: 700 }}>{Number(job.views) || 0}</Text>
              </div>
            </div>
          </Col>

          <Col xs={8}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <HourglassOutlined />
                <Text strong style={{ fontSize: 13 }}>Posted</Text>
              </div>
              <div style={{ marginTop: 8 }}>
                <Text style={{ fontSize: 16, fontWeight: 600 }}>{job.created_at ? moment(job.created_at).fromNow() : 'Recently'}</Text>
              </div>
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  </Col>

  {/* Right - Sidebar */}
  <Col xs={24} lg={8}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Application card */}
      <Card bodyStyle={{ padding: 16 }} style={{ borderRadius: 8, borderLeft: `4px solid ${PRIMARY}`, boxShadow: '0 6px 18px rgba(0,0,0,0.03)' }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Button
            type={hasApplied ? 'default' : isApplicationClosed ? 'default' : 'primary'}
            size="large"
            block
            icon={<RocketOutlined />}
            onClick={handleApplyClick}
            disabled={hasApplied || isApplicationClosed}
            style={{
              background: hasApplied || isApplicationClosed ? undefined : PRIMARY,
              borderColor: hasApplied || isApplicationClosed ? undefined : PRIMARY,
              color: hasApplied || isApplicationClosed ? undefined : '#fff',
              fontWeight: 700
            }}
          >
            {hasApplied ? 'Application Submitted' : isApplicationClosed ? 'Application Closed' : 'Apply Now'}
          </Button>

          <Button size="large" block icon={<FileTextOutlined />} style={{ color: PRIMARY, borderColor: PRIMARY, fontWeight: 600 }}>
            Save Project
          </Button>

          <div style={{ background: '#fff8e6', border: '1px solid #ffecb5', borderRadius: 8, padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text strong style={{ color: '#855400' }}>Proposal Cost</Text>
              <Tag color="orange">15 Coins</Tag>
            </div>
            {user && (
              <Text style={{ color: '#855400', display: 'block', marginTop: 8 }}>
                Your balance: <span style={{ fontWeight: 700 }}>{coins} coins</span>
                <Link to="#" style={{ marginLeft: 8, color: '#855400' }}>
                  <QuestionCircleOutlined />
                </Link>
              </Text>
            )}
          </div>
        </Space>
      </Card>

      {/* Client info */}
      <Card title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <UserOutlined />
          <Title level={5} style={{ margin: 0 }}>About the Client</Title>
        </div>
      } bodyStyle={{ padding: 16 }} style={{ borderRadius: 8 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Avatar size={56} src={client?.profile_photo} icon={<UserOutlined />} />
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Text strong ellipsis style={{ display: 'block' }}>{client?.name || 'Private Client'}</Text>
                {/* KEEP only the green check icon (no "Verified" text) */}
                {(isPaymentVerified || isIdentityVerified) && (
                  <CheckCircleFilled style={{ color: '#28a745', fontSize: 14 }} />
                )}
              </div>
              <Text type="secondary" style={{ fontSize: 13 }}>
                {client?.member_since ? `Member since ${moment(client.member_since).format('YYYY')}` : 'Established Client'}
              </Text>
            </div>
          </div>

          {/* Verification rows */}
          <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {isPaymentVerified ? <CheckCircleFilled style={{ color: '#28a745' }} /> : <CloseCircleOutlined style={{ color: '#d9d9d9' }} />}
                <Text>Payment Method</Text>
              </div>
              <Text strong style={{ color: isPaymentVerified ? '#28a745' : undefined }}>{isPaymentVerified ? 'Verified' : 'Not Verified'}</Text>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {isIdentityVerified ? <CheckCircleFilled style={{ color: '#28a745' }} /> : <CloseCircleOutlined style={{ color: '#d9d9d9' }} />}
                <Text>Identity</Text>
              </div>
              <Text strong style={{ color: isIdentityVerified ? '#28a745' : undefined }}>{isIdentityVerified ? 'Verified' : 'Not Verified'}</Text>
            </div>
          </div>

          {/* Client stats */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text className="text-sm">Client Rating</Text>
              <div style={{ textAlign: 'right' }}>
                <Rate disabled allowHalf value={job.client?.rating || 4.3} />
                <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>({job.client?.reviews_count || 251} reviews)</Text>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text className="text-sm">Hire Rate</Text>
              <Text strong style={{ color: '#28a745' }}>{job.client?.hire_rate || '40%'}</Text>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text className="text-sm">Jobs Posted</Text>
              <Text strong>{client?.jobs_posted || 0}</Text>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text className="text-sm">Open Jobs</Text>
              <Text strong style={{ color: PRIMARY }}>{client?.open_jobs || 0}</Text>
            </div>
          </div>

          {/* Location */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderTop: '1px solid #f0f0f0', paddingTop: 12 }}>
            <GlobalOutlined />
            <Text type="secondary">{client?.location?.country || 'International'} • {client?.location?.city || 'Remote'}</Text>
          </div>

          {/* Other open jobs */}
          {client?.open_job_details?.length > 0 && (
            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 12 }}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>Other Open Projects</Text>
              <Space direction="vertical" style={{ width: '100%' }}>
                {client.open_job_details.slice(0, 3).map(openJob => (
                  // NOTE: This link still uses job.id as per the original component logic for internal navigation
                  <Link
                    key={openJob.id}
                    to={`/jobs/${openJob.id}`}
                    className="text-link"
                    onClick={() => onOpenJobClick(openJob.id)}
                  >
                    {openJob.title}
                  </Link>
                ))}
              </Space>
            </div>
          )}

        </Space>
      </Card>
    </div>
  </Col>
</Row>
  </div>


{/* Local styles for Tiptap and scrollbar */}

  <style jsx>{`
    :root {
      --aezop-primary: ${PRIMARY};
    }

    .job-detail-modal .ant-modal-header {
      padding-right: 12px;
    }

    .tiptap-article .ProseMirror,
    .tiptap-article .tiptap-content {
      line-height: 1.75;
      font-size: 15px;
      color: #222;
    }

    .tiptap-article p {
      margin: 0 0 12px 0;
    }

    /* custom scrollbar */
    .job-detail-modal .ant-modal-body::-webkit-scrollbar {
      width: 8px;
    }
    .job-detail-modal .ant-modal-body::-webkit-scrollbar-thumb {
      background: rgba(0,0,0,0.08);
      border-radius: 10px;
    }

    /* small screens: stack details */
    @media (max-width: 768px) {
      .job-detail-modal .ant-modal {
        padding: 8px;
      }
      /* MODIFICATION: Remove horizontal padding from the scrollable content container */
      .modal-content-scroll {
        padding: 16px 0 !important;
      }
    }
  `}</style>

</Modal>


);
};

export default JobDetailModal;