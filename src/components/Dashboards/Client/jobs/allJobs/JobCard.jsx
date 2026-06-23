import React from 'react';
import { Card, Typography, Tag, Divider, Space, Rate, Button, Badge, List, Tooltip } from 'antd';
import { EyeOutlined, HeartOutlined, DislikeOutlined, CheckCircleFilled, CloseCircleOutlined, EnvironmentOutlined, FireFilled } from '@ant-design/icons';
import moment from 'moment';

const { Title, Text } = Typography;

/**
 * JobCard component to display a job in the list.
 * 
 * @param {object} props
 * @param {object} props.job - The job object.
 * @param {object} props.client - The client information.
 * @param {function} props.onShowDetails - Function to open the job detail modal.
 * @param {function} props.onIncrementViews - Function from the parent to call the backend view increment endpoint and update state.
 */
const JobCard = ({ job, client, onShowDetails, onIncrementViews }) => {
  const isPaymentVerified = client?.payment_status === 'verified';
  const isFeatured = (job.budget || 0) > 2000;

  // Function to strip HTML tags and get plain text for preview
  const stripHtml = (html) => {
    if (!html) return 'No description provided.';
    
    // Create a temporary div element
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    // Get text content and remove extra whitespace
    const text = tempDiv.textContent || tempDiv.innerText || '';
    return text.replace(/\s+/g, ' ').trim();
  };

  // Function to get plain text preview (first 150 characters)
  const getDescriptionPreview = (html) => {
    const plainText = stripHtml(html);
    if (plainText.length <= 150) return plainText;
    return plainText.substring(0, 150) + '...';
  };

  const handleCardClick = () => {
    // --- START Client-Side View Optimization ---
    const viewKey = `job_viewed_${job.id}_${job.client_id}`; // Unique key per job/device/client
    const lastViewTimestamp = localStorage.getItem(viewKey);
    const twentyFourHours = 24 * 60 * 60 * 1000;
    
    // Check if onIncrementViews is available AND if 24 hours have passed since the last local check
    const shouldAttemptIncrement = onIncrementViews && (!lastViewTimestamp || (Date.now() - Number(lastViewTimestamp)) > twentyFourHours);

    if (shouldAttemptIncrement) {
      // 1. Call the view increment API (the backend will perform the definitive IP check)
      // The promise resolves after the backend state has been updated (or rejected).
      onIncrementViews(job.id)
        .then(() => {
          // 2. Set/Reset the local storage flag only after the network call is made
          // This prevents another network call for 24h from this device/browser.
          localStorage.setItem(viewKey, Date.now());
          // 3. Open modal. The parent state update should have already caused a re-render with the new view count.
          onShowDetails(job); 
        })
        .catch((error) => {
           // On network error, log and still open the modal, do not set localStorage to allow retry.
           console.error("View increment API call failed, but opening modal.", error);
           onShowDetails(job);
        });
    } else {
      // View was recently counted (less than 24h ago on this browser) or no increment function is provided.
      onShowDetails(job); // Just show details
    }
    // --- END Client-Side View Optimization ---
  };

  const handleButtonClick = (e, action) => {
    e.stopPropagation();
    if (action === 'save') {
      console.log('Job Saved!');
      // Add your save job logic here
    } else if (action === 'dislike') {
      console.log('Action not implemented');
      // Add your dislike logic here
    }
  };

  const cardContent = (
    <Card
      hoverable
      className="w-full shadow-sm hover:shadow-lg transition-shadow duration-300 ease-in-out rounded-lg border border-gray-200 cursor-pointer"
      onClick={handleCardClick}
      bodyStyle={{ padding: '16px' }}
    >
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        {/* Header with date and action buttons */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start">
          <Text type="secondary" className="text-xs sm:text-sm mb-2 sm:mb-0">
            Posted {job.created_at ? moment(job.created_at).fromNow() : 'Recently'}
          </Text>
          <Space className='self-end sm:self-auto'>
            <Tooltip title="Not interested">
              <Button 
                shape="circle" 
                icon={<DislikeOutlined />} 
                onClick={(e) => handleButtonClick(e, 'dislike')}
                size="small"
              />
            </Tooltip>
            <Tooltip title="Save job">
              <Button 
                shape="circle" 
                icon={<HeartOutlined />} 
                onClick={(e) => handleButtonClick(e, 'save')}
                size="small"
              />
            </Tooltip>
          </Space>
        </div>

        {/* Job Title and Urgent Badge */}
        <div>
          <Title level={5} className="mb-0 text-green-600 hover:underline md:text-lg line-clamp-2">
            {job.title || 'Untitled Job'}
          </Title>
          {job.is_urgent && (
            <Tag color="red" className="mt-2 text-xs sm:text-sm">
              <FireFilled style={{ color: '#ff4d4f', marginRight: '4px', fontSize: '12px' }} />
              Urgent
            </Tag>
          )}
        </div>

        {/* Experience Level and Duration */}
        <Text type="secondary" className="text-xs sm:text-sm font-normal block">
          {job.freelancer_level ? job.freelancer_level.charAt(0).toUpperCase() + job.freelancer_level.slice(1) : 'Intermediate'} - 
          {/* Est. Time: {job.duration || '5 Days'} */}
        </Text>

        {/* Description Preview */}
        <div className="text-gray-600 text-sm">
          <div className="line-clamp-3 mb-1">
            {getDescriptionPreview(job.description)}
          </div>
          <span className="text-green-600 font-semibold cursor-pointer hover:underline">
            more
          </span>
        </div>

        {/* Skills */}
        <div className="flex flex-wrap gap-2">
          {job.skills?.slice(0, 5).map((skill, index) => (
            <Tag 
              key={skill} 
              className="bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-full px-3 py-1 text-xs"
              color={index % 3 === 0 ? 'blue' : index % 3 === 1 ? 'green' : 'orange'}
            >
              {skill}
            </Tag>
          ))}
          {job.skills?.length > 5 && (
            <Tag className="bg-gray-100 border border-gray-300 rounded-full px-3 py-1 text-xs">
              +{job.skills.length - 5} more
            </Tag>
          )}
        </div>

        <Divider className="my-2" />

        {/* Stats - Views and Proposals */}
        <div className="flex flex-wrap items-center text-xs sm:text-sm text-gray-600 gap-x-4 gap-y-2">
          <Space style={{ marginRight: '8px' }}>
            <EyeOutlined />
            <Text strong>Views:</Text>
            {/* FIX: Use Number() safeguard to prevent string concatenation bug */}
            <Text type="secondary">{Number(job.views) || 0}</Text> 
          </Space>
          <Space>
            <Text strong>Proposals:</Text>
            <Text type="secondary">
              {/* MODIFICATION: Use job.proposals_count from Laravel withCount */}
              {job.proposals_count !== undefined && job.proposals_count !== null
                ? job.proposals_count
                : '10 to 20'} {/* Fallback for display */}
            </Text>
          </Space>
        </div>

        {/* Client Info */}
        <div className="flex flex-wrap items-center text-xs sm:text-sm text-gray-600 gap-x-4 gap-y-2">
          <Space>
            {isPaymentVerified ? (
              <Tooltip title="Payment verified">
                <CheckCircleFilled className="text-green-500" />
              </Tooltip>
            ) : (
              <Tooltip title="Payment not verified">
                <CloseCircleOutlined className="text-gray-400" />
              </Tooltip>
            )}
            <Text strong className={isPaymentVerified ? 'text-green-600' : 'text-gray-500'}>
              {isPaymentVerified ? 'Payment verified' : 'Payment not verified'}
            </Text>
          </Space>
          
          <Rate 
            disabled 
            allowHalf 
            defaultValue={client?.rating || 4} 
            style={{ fontSize: 14 }} 
          />
          
          <Space className="w-full sm:w-auto">
            <EnvironmentOutlined />
            <Text>
              {client?.location?.city || 'Remote'}, {client?.location?.country || 'Global'}
            </Text>
          </Space>
        </div>

        {/* Budget (if available) */}
        {job.budget && (
          <div className="flex justify-between items-center pt-2 border-t border-gray-200">
            <Text strong className="text-base text-blue-600">
              ETB {job.budget.toLocaleString()}
            </Text>
            <Text type="secondary" className="text-sm">
              Fixed Price
            </Text>
          </div>
        )}
      </Space>
    </Card>
  );

  return (
    <List.Item className="p-0 mb-4 border-0" key={job.id}>
      {isFeatured ? (
        <Badge.Ribbon 
          text="Featured" 
          color="purple"
          style={{ 
            fontSize: '12px',
            fontWeight: '600'
          }}
        >
          {cardContent}
        </Badge.Ribbon>
      ) : (
        cardContent
      )}
    </List.Item>
  );
};

export default JobCard;