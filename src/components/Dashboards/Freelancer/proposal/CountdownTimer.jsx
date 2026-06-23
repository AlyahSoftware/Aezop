import React from 'react';
import { Tag } from 'antd';
import PropTypes from 'prop-types';

const CountdownTimer = ({ jobId, countdowns }) => {
  const countdown = countdowns[jobId];
  if (!countdown) {
    return '-';
  }
  if (countdown.expired) {
    return <Tag style={{ color: '#ff4d4f', border: '1px solid #ffa39e', background: '#fff1f0', padding: '0 7px', borderRadius: '2px' }}>Expired</Tag>;
  }

  const { days, hours, minutes, seconds } = countdown;
  const totalHoursLeft = days * 24 + hours;
  const text = `${days}d ${hours}h ${minutes}m ${seconds}s`;

  return (
    <Tag
      style={{
        color: totalHoursLeft <= 24 ? '#ff4d4f' : totalHoursLeft <= 72 ? '#fa8c16' : '#52c41a',
        border: `1px solid ${totalHoursLeft <= 24 ? '#ffa39e' : totalHoursLeft <= 72 ? '#ffd591' : '#b7eb8f'}`,
        background: totalHoursLeft <= 24 ? '#fff1f0' : totalHoursLeft <= 72 ? '#fff7e6' : '#f6ffed',
        padding: '0 7px',
        borderRadius: '2px',
        animation: totalHoursLeft <= 24 ? 'blink 1s infinite' : 'none',
      }}
    >
      {text}
    </Tag>
  );
};

CountdownTimer.propTypes = {
  jobId: PropTypes.string.isRequired,
  countdowns: PropTypes.object.isRequired,
};

export default CountdownTimer;