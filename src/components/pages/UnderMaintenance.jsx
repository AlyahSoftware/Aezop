
import React from 'react';
import { Typography } from 'antd';
import { Link } from 'react-router-dom';

const { Title, Paragraph } = Typography;

const UnderMaintenance = () => {
  return (
    <div
      style={{
        margin: 0,
        padding: 0,
        height: '100vh',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        background: 'linear-gradient(135deg, #f5f7fa, #c3cfe2)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          background: '#fff',
          padding: '50px 40px',
          borderRadius: '15px',
          boxShadow: '0 15px 30px rgba(0, 0, 0, 0.2)',
          textAlign: 'center',
          maxWidth: '450px',
          width: '90%',
          animation: 'fadeIn 1s ease',
          '@media (max-width: 500px)': {
            padding: '40px 20px',
          },
        }}
      >
        <div
          style={{
            fontSize: '4rem',
            fontFamily:'serif',
            marginBottom: '20px',
            color: '#6b9fffff',
            animation: 'bounce 2s infinite',
            '@media (max-width: 500px)': {
              fontSize: '4rem',
            },
          }}
        >
          👨🏻‍💻
        </div>
        <Title
          level={1}
          style={{
            fontSize: '2.5rem',
            marginBottom: '15px',
              color: '#333',
            fontFamily:'serif',
            '@media (max-width: 500px)': {
              fontSize: '2rem',
            },
          }}
        >
          Under Maintenance
        </Title>
        <Title
          level={2}
          style={{
            fontSize: '1.4rem',
            marginBottom: '20px',
            color: '#666',
          }}
        >
         We'll Be Back Soon
        </Title>
        <Paragraph
          style={{
            fontSize: '1rem',
            color: '#555',
            marginBottom: '30px',
            lineHeight: '1.6',
          }}
        >
          Our system is currently undergoing scheduled maintenance. We’re working hard to improve your experience and will be back shortly. Thank you for your patience!
        </Paragraph>
        <Link
          to="/"
          style={{
            display: 'inline-block',
            textDecoration: 'none',
            background: '#4a90e2',
            color: 'white',
            padding: '12px 30px',
            borderRadius: '8px',
            fontWeight: 'bold',
            transition: 'background 0.3s ease, transform 0.3s ease',
            ':hover': {
              background: '#357ABD',
              transform: 'translateY(-2px)',
            },
          }}
        >
          Stay safe
        </Link>
      </div>
      <style jsx>{`
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-15px);
          }
          60% {
            transform: translateY(-8px);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default UnderMaintenance;