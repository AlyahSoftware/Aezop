import React, { useEffect, useState } from 'react';
import { Card, Button } from 'antd';
import api from '../../services/api';
import { useAuth } from '../authh/AuthWrapper';
//import './PackagePurchase.css';

const PackagePurchase = () => {
  const [packages, setPackages] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const response = await api.get('/packages');
        setPackages(response.data.packages);
      } catch (error) {
        console.error('Error fetching packages:', error);
      }
    };
    fetchPackages();
  }, []);

  const handleSubscribe = async (packageId) => {
    try {
      await api.post('/packages/subscribe', {
        user_id: user.id,
        package_id: packageId,
        payment_method: 'stripe', // Or dynamically set
      });
      alert('Subscription successful!');
    } catch (error) {
      console.error('Subscription error:', error);
      alert('Subscription failed. Please try again.');
    }
  };

  return (
    <div className="package-purchase">
      <h2>Choose Your Package</h2>
      <div className="package-list">
        {packages
          .filter((pkg) => pkg.type === user.role)
          .map((pkg) => (
            <Card key={pkg.id} title={pkg.name} className="package-card">
              <p>Price: ${pkg.price}/month</p>
              <p>Duration: {pkg.duration_days} days</p>
              <ul>
                {Object.entries(pkg.features).map(([key, value]) => (
                  <li key={key}>
                    {key}: {value}
                  </li>
                ))}
              </ul>
              <Button type="primary" onClick={() => handleSubscribe(pkg.id)}>
                Subscribe
              </Button>
            </Card>
          ))}
      </div>
    </div>
  );
};

export default PackagePurchase;
