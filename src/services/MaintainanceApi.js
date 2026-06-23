import axios from 'axios';
import { message } from 'antd';

const maintenanceApi = axios.create({
  baseURL: '',
  withCredentials: true,
  headers: {
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    'Content-Type': 'application/json',
  },
});

// Response interceptor for maintenance mode
maintenanceApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 503) {
      const maintenanceMessage = error.response?.data?.message || 'The application is undergoing maintenance.';
      window.location.href = `/maintenance?message=${encodeURIComponent(maintenanceMessage)}`;
      return Promise.reject(error);
    }
    // Log validation errors for debugging
    if (error.response?.status === 422) {
      console.error('Validation error:', error.response?.data?.message);
    }
    return Promise.reject(error);
  }
);

/**
 * Toggles maintenance mode
 * @param {Object} values - { enable: boolean, message: string, retry: number }
 * @returns {Object} Response data
 */
export const toggleMaintenance = async (values) => {
  try {
    // Ensure enable is a boolean
    const payload = {
      enable: Boolean(values.enable),
      message: values.message || undefined,
      retry: values.retry ? Number(values.retry) : undefined,
    };
    const response = await maintenanceApi.post('/api/admin/maintenance', payload);
    message.success(response.data.message);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to toggle maintenance mode';
    message.error(errorMessage);
    throw error;
  }
};

export default maintenanceApi;