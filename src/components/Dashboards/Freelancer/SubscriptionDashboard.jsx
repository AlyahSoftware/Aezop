import React, { useEffect, useState } from 'react';
import { Card, Button, Progress } from 'antd';
import { useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import { useAuth } from '../../auth/AuthWrapper';
import './SubscriptionDashboard.css';

const SubscriptionDashboard = () => {
  const [subscription, setSubscription] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const response = await api.get(`/users/${user.id}/subscription/freelancer`);
        setSubscription(response.data.subscription);
      } catch (error) {
        console.error('Error fetching subscription:', error);
      }
    };
    fetchSubscription();
  }, [user.id]);

  const handleUpgrade = () => navigate('/packages');

  if (!subscription) {
    return (
      <Card title="My Subscription" className="subscription-dashboard">
        <p>
          No active subscription. <a href="/packages">Choose a plan</a>.
        </p>
      </Card>
    );
  }

  const { package_name, end_date, remaining_actions, package: pkg } = subscription;

  return (
    <Card title="My Subscription" className="subscription-dashboard">
      <h3>{package_name}</h3>
      <p>End Date: {new Date(end_date).toLocaleDateString()}</p>
      <div className="usage-progress">
        <p>
          Gigs Posted: 
          <Progress 
            percent={(remaining_actions.gigs / (pkg.features.gigs || 1)) * 100} 
            status="active"
          />
        </p>
        <p>
          Proposals Sent: 
          <Progress 
            percent={(remaining_actions.proposals / (pkg.features.proposals || 1)) * 100} 
            status="active"
          />
        </p>
      </div>
      <Button type="primary" onClick={handleUpgrade}>
        Upgrade Plan
      </Button>
    </Card>
  );
};

export default SubscriptionDashboard;
