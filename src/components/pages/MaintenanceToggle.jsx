import {useState, useEffect } from 'react';
import { Switch, message } from 'antd';
import { toggleMaintenanceMode, fetchMaintenanceStatus } from '../../services/api';

const MaintenanceToggle = () => {
  const [isMaintenance, setIsMaintenance] = useState(false);

  useEffect(() => {
    const loadStatus = async () => {
      try {
        const status = await fetchMaintenanceStatus();
        setIsMaintenance(status);
      } catch (error) {
        console.error('Failed to load maintenance status:', error);
      }
    };
    loadStatus();
  }, []);

  const handleToggle = async (checked) => {
    try {
      await toggleMaintenanceMode(checked);
      setIsMaintenance(checked);
    } catch (error) {
      console.error('Toggle maintenance mode failed:', error);
      message.error('Failed to toggle maintenance mode');
    }
  };

  return (
    <div>
      <h3>Maintenance Mode</h3>
      <Switch
        checked={isMaintenance}
        onChange={handleToggle}
        checkedChildren="On"
        unCheckedChildren="Off"
      />
    </div>
  );
};

export default MaintenanceToggle;