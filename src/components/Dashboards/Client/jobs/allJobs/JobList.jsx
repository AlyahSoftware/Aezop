import React from 'react';
import { List } from 'antd';
import JobCard from './JobCard';
import JobListSkeleton from './JobListSkeleton';

const JobList = ({ jobs, clients, loading, pagination, onPageChange, onShowDetails }) => {
  return loading ? (
    <JobListSkeleton />
  ) : (
    <List
      itemLayout="vertical"
      size="large"
      dataSource={jobs}
      renderItem={(job) => (
        <JobCard job={job} client={clients[job.client?.user_id || job.client_id] || {}} onShowDetails={onShowDetails} />
      )}
      pagination={{
        ...pagination,
        showSizeChanger: true,
        onChange: onPageChange,
        onShowSizeChange: onPageChange,
        className: 'text-center mt-10',
      }}
      locale={{
        emptyText: (
          <div className="text-center p-6 md:p-10 bg-white rounded-lg">
            <h4>No Jobs Found</h4>
            <p>Your search did not match any jobs. Try a different keyword.</p>
          </div>
        ),
      }}
    />
  );
};

export default JobList;