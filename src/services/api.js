import axios from 'axios';
import { message } from 'antd';

/**
 * Axios instance configured with default settings
 * - Uses Vite proxy configuration (baseURL left empty to use proxy)
 * - Enables credentials for cross-origin requests
 * - Sets common headers for JSON API communication
 */

const api = axios.create({
  baseURL: '',  // ← empty: uses relative URLs → goes through Vite proxy in dev
                //          same domain in prod (aezope.com serves both)
  withCredentials: true,
  headers: {
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    'Content-Type': 'application/json',
  },
});

// Add response interceptor to handle maintenance mode
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 503) {
      message.error('The application is in maintenance mode. Please try again later.');
      return Promise.resolve(null); // Return null to prevent further error propagation
    }
    return Promise.reject(error);
  }
);



// Fetch all distinct skill names for the filter dropdown
export const fetchAllSkills = async () => {
  const response = await axios.get('/api/admin/skills');
  return response.data;
};
/**
 * Fetches CSRF token from Sanctum endpoint
 * @throws {Error} When CSRF token fetch fails
 */

export const fetchCsrfToken = async () => {
  try {
    await api.get('/sanctum/csrf-cookie');
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('CSRF token fetch failed:', errorMessage, error);
    message.error(`Failed to fetch CSRF token: ${errorMessage}`);
    throw error;
  }
};
export const fetchMaintenanceStatus = async () => {
  try {
    const response = await api.get('/api/maintenance/status');
    return response.data.is_active;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to fetch maintenance status: ${errorMessage}`);
    throw error;
  }
};
// Add API call to toggle maintenance mode
export const toggleMaintenanceMode = async (enable) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/maintenance/toggle', { enable });
    message.success(response.data.message);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to toggle maintenance mode: ${errorMessage}`);
    throw error;
  }
};

// Fetch settings from backend
export const fetchSettings = async () => {
  try {
    const response = await api.get('/api/settings');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to fetch settings: ${errorMessage}`);
    throw error;
  }
};

// Toggle a setting
export const toggleSetting = async (feature, enable) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/settings/toggle', { feature, enable });
    message.success(response.data.message);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to toggle setting for ${feature}: ${errorMessage}`);
    throw error;
  }
};
/*************  ✨ Windsurf Command ⭐  *************/
/**
 * Resets system parameters to default values
 * @returns {Object} Response data
 */
/*******  f7c6cbc1-46e5-4d03-b2b5-90a6002149a5  *******/
export const resetParametersToDefault = async () => {
  
}
/**
 * Fetches current authenticated user data
 * @returns {Object|null} User object if authenticated, null otherwise
 */
export const fetchUser = async () => {
  try {
    await fetchCsrfToken();
    const response = await api.get('/api/user');
    return response.data;
  } catch (error) {
    console.error('Fetch user failed:', error.response?.status, error.response?.data || error.message, error);
    
    if (error.response?.status === 401) {
      try {
        await fetchCsrfToken();
        const response = await api.get('/api/user');
        return response.data;
      } catch (retryError) {
        console.error('Retry fetch user failed:', retryError.response?.status, retryError.response?.data || retryError.message, retryError);
        return null;
      }
    }

    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to fetch user: ${errorMessage}`);
    throw error;
  }
};

export const fetchPublicStatistics = async () => {
    const response = await api.get('/public/statistics');
    return response.data.data;
}; 
/**
 * Registers a new user
 * @param {Object} values - User registration data
 * @returns {Object} Response data from registration endpoint
 */
export const registerUser = async (values) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/register', values);
    message.success('User registered successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Registration failed: ${errorMessage}`);
    throw error;
  }
};


/**
 * Authenticates a user
 * @param {Object} values - Login credentials (email and password)
 * @returns {Object} Response data from login endpoint
 */
export const loginUser = async (values) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/login', values);
    message.success('Login successful');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Login failed: ${errorMessage}`);
    throw error;
  }
};

/**
 * Fetches available user roles
 * @returns {Object} List of available roles
 */
export const fetchRoles = async () => {
  try {
    const response = await api.get('/api/roles');
    return response.data || []; // Return empty array if data is null/undefined
  } catch (error) {
    if (error.response?.status === 503) {
      return []; // Return empty array for maintenance mode
    }
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Failed to fetch roles:', errorMessage, error);
    message.error(`Failed to fetch roles: ${errorMessage}`);
    throw error;
  }
};

/**
 * Logs out the current user
 * @returns {Object|null} Response data or null if session expired
 */
export const logoutUser = async () => {
    try {
        await fetchCsrfToken();
        const response = await api.post('/api/logout');
        message.success('Logged out successfully');
        return response.data;
    } catch (error) {
        console.error('Logout failed:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            stack: error.stack,
        });
        if (error.response?.status === 419 || error.response?.status === 401) {
            message.error('Session expired. Please log in again.');
            return null;
        }
        const errorMessage = error.response?.data?.message || error.message;
        message.error(`Logout failed: ${errorMessage}`);
        throw error;
    }
};


/**
 * Resends the verification email for a user
 * @param {Object} values - Email data
 * @returns {Object} Response data from resend endpoint
 */
export const resendVerificationEmail = async (values) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/resend-verification', values);
    message.success('Verification email resent successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to resend verification email: ${errorMessage}`);
    throw error;
  }
};

/**
 * Requests a password reset link for the user
 * @param {Object} values - Email data
 * @returns {Object} Response data from forgot-password endpoint
 */
export const forgotPassword = async (values) => {
    try {
        await fetchCsrfToken();
        const response = await api.post('/api/forgot-password', values);
        console.log('Forgot password response:', response.data);
        message.success('Password reset link sent successfully');
        return response.data;
    } catch (error) {
        console.error('Forgot password failed:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            stack: error.stack,
            headers: error.config?.headers,
        });
        const errorMessage = error.response?.data?.message || error.message;
        message.error(`Failed to send reset link: ${errorMessage}`);
        throw error;
    }
};

/**
 * Resets the user's password
 * @param {Object} values - Token, email, password, and password confirmation
 * @returns {Object} Response data from reset-password endpoint
 */
export const resetPassword = async (values) => {
    try {
        await fetchCsrfToken();
        const response = await api.post('/api/reset-password', values);
        console.log('Reset password response:', response.data);
        message.success('Password reset successfully');
        return response.data;
    } catch (error) {
        console.error('Reset password failed:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            stack: error.stack,
            headers: error.config?.headers,
        });
        const errorMessage = error.response?.data?.message || error.message;
        message.error(`Failed to reset password: ${errorMessage}`);
        throw error;
    }
};
export const fetchActivityLogs = async (page = 1) => {
       try {
           await fetchCsrfToken();
           const response = await api.get(`/api/activity-logs?page=${page}`);
           console.log('Activity logs fetched:', JSON.stringify(response.data, null, 2));
           return response.data;
       } catch (error) {
           console.error('Fetch activity logs failed:', {
               status: error.response?.status,
               data: error.response?.data,
               message: error.message,
               stack: error.stack,
           });
           const errorMessage = error.response?.data?.message || error.message;
           message.error(`Failed to fetch activity logs: ${errorMessage}`);
           throw error;
       }
};
export const fetchFreelancerProfile = async (userId) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/freelancer-profile/${userId}`);
    const profileData = response.data;
    // Ensure verifications object exists with default values
    return {
      ...profileData,
      verifications: profileData.verifications || {
        identity: false,
        payment: false,
        nda: false,
      },
    };
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to fetch profile: ${errorMessage}`);
    throw error;
  }
};
export const saveFreelancerProfile = async (data) => {
  try {
    await fetchCsrfToken();
    const formData = new FormData();
    console.log('Data received:', data);
    if (data.title) formData.append('title', data.title);
    if (data.location) formData.append('location', data.location);
    if (data.phone_number) formData.append('phone_number', data.phone_number);
    if (data.hourly_rate != null) formData.append('hourly_rate', data.hourly_rate);
    if (data.availability) formData.append('availability', data.availability);
    if (data.about) formData.append('about', data.about);
    if (data.avatar_file) formData.append('avatar_file', data.avatar_file);
    if (data.national_id_image) formData.append('national_id_image', data.national_id_image);
    if (data.skills && Array.isArray(data.skills)) {
      data.skills.forEach((skill, index) => {
        formData.append(`skills[${index}][id]`, skill.id || '');
        formData.append(`skills[${index}][name]`, skill.name);
        formData.append(`skills[${index}][verified]`, skill.verified ? '1' : '0');
        if (skill.verification_status) {
          formData.append(`skills[${index}][verification_status]`, skill.verification_status);
        }
      });
    }
    if (data.portfolio && Array.isArray(data.portfolio)) {
      data.portfolio.forEach((item, index) => {
        formData.append(`portfolio[${index}][title]`, item.title);
        if (item.description) formData.append(`portfolio[${index}][description]`, item.description);
        if (item.image_file) formData.append(`portfolio[${index}][image_file]`, item.image_file);
        if (item.id) formData.append(`portfolio[${index}][id]`, item.id);
      });
    }
    if (data.experiences && Array.isArray(data.experiences)) {
      data.experiences.forEach((experience, index) => {
        formData.append(`experiences[${index}][role]`, experience.role);
        formData.append(`experiences[${index}][company]`, experience.company);
        formData.append(`experiences[${index}][period]`, experience.period);
        if (experience.description) formData.append(`experiences[${index}][description]`, experience.description);
      });
    }
    if (data.payment_methods && Array.isArray(data.payment_methods)) {
      data.payment_methods.forEach((method, index) => {
        formData.append(`payment_methods[${index}][name]`, method.name);
        if (method.bank_account_number && method.name !== 'Telebirr') {
          formData.append(`payment_methods[${index}][bank_account_number]`, method.bank_account_number);
        }
        if (method.bank_account_holder_name && method.name !== 'Telebirr') {
          formData.append(`payment_methods[${index}][bank_account_holder_name]`, method.bank_account_holder_name);
        }
      });
    }

    console.log('FormData entries:', [...formData.entries()]);
    const response = await api.post('/api/freelancer-profile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.profile;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Error in saveFreelancerProfile:', error);
    throw new Error(`Failed to save profile: ${errorMessage}`);
  }
};
export const fetchAllFreelancerProfiles = async (page = 1) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/admin/freelancer-profiles?page=${page}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch all profiles failed:', errorMessage, error);
    message.error(`Failed to fetch freelancer profiles: ${errorMessage}`);
    throw error;
  }
};

export const deleteFreelancerProfile = async (userId) => {
  try {
    await fetchCsrfToken();
    const response = await api.delete(`/api/admin/freelancer-profile/${userId}`);
    message.success('Profile deleted successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Delete profile failed:', errorMessage, error);
    message.error(`Failed to delete profile: ${errorMessage}`);
    throw error;
  }
};

export const deactivateFreelancerProfile = async (userId) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/admin/freelancer-profile/${userId}/deactivate`);
    message.success('Profile deactivated successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Deactivate profile failed:', errorMessage, error);
    message.error(`Failed to deactivate profile: ${errorMessage}`);
    throw error;
  }
};
export const activateFreelancerProfile = async (userId) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/admin/freelancer-profile/${userId}/activate`);
    message.success('Profile activated successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Activate profile failed:', errorMessage, error);
    message.error(`Failed to activate profile: ${errorMessage}`);
    throw error;
  }
};

export const verifyFreelancerSkill = async (userId, skillName, verified) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/admin/freelancer-profile/${userId}/verify-skill`, {
      skill_name: skillName,
      verified,
    });
    message.success(`Skill ${verified ? 'verified' : 'unverified'} successfully`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Verify skill failed:', errorMessage, error);
    message.error(`Failed to update skill verification: ${errorMessage}`);
    throw error;
  }
};

export const verifyFreelancerIdentity = async (userId, verified) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/admin/freelancer-profile/${userId}/verify-identity`, {
      verified,
    });
    message.success(`Identity ${verified ? 'verified' : 'unverified'} successfully`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Verify identity failed:', errorMessage, error);
    message.error(`Failed to update identity verification: ${errorMessage}`);
    throw error;
  }
};

export const verifyFreelancerPaymentMethod = async (userId, verified) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/admin/freelancer-profile/${userId}/verify-payment`, {
      verified,
    });
    message.success(`Payment method ${verified ? 'verified' : 'unverified'} successfully`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Verify payment method failed:', errorMessage, error);
    message.error(`Failed to update payment verification: ${errorMessage}`);
    throw error;
  }
};

export const fetchSkills = async () => {
  try {
    await fetchCsrfToken(); // Fetch CSRF token for authenticated request
    const response = await api.get('/api/admin/skills', {
      params: {
        per_page: 1000, // Fetch a large number of skills to avoid pagination for dropdown
      },
    });
    console.log('fetchSkills response:', response.data); // Debug response
    return response.data; // Returns { data: [...], total, current_page, per_page }
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Error fetching skills:', {
      message: errorMessage,
      status: error.response?.status,
      data: error.response?.data,
    });
    message.error(`Failed to fetch skills: ${errorMessage}`);
    throw error;
  }
};

export const fetchSkillId = async (freelancerProfileId, skillName) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/freelancer-skill-id`, {
      params: { freelancer_profile_id: freelancerProfileId, skill_name: skillName },
    });
    if (!response.data?.id) {
      throw new Error('Skill ID not found');
    }
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch skill ID failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    message.error(`Failed to fetch skill ID: ${errorMessage}`);
    throw error;
  }
};

export const requestSkillVerification = async (formData) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/freelancer-skill-verify', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Skill verification request failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    message.error(`Failed to submit skill verification request: ${errorMessage}`);
    throw error;
  }
};

export const fetchSkillVerifications = async (freelancerProfileId) => {
  try {
    
    const response = await api.get(`/api/freelancer-skill-verifications/${freelancerProfileId}`);
    return response.data.verifications || [];
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch skill verifications failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    if (error.response?.status === 404) {
      return []; 
    }
    message.error(`Failed to fetch skill verifications: ${errorMessage}`);
    throw error;
  }
};

export const updateSkillVerification = async (verificationId, formData) => {
  try {
    // We use POST for updates to easily handle file uploads (FormData)
    const response = await api.post(`/api/admin/freelancer-skill-verifications/${verificationId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    message.success(response.data.message);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'An unexpected error occurred.';
    message.error(`Failed to update verification: ${errorMessage}`);
    throw error;
  }
};

export const deleteSkillVerification = async (verificationId) => {
  try {
    const response = await api.delete(`/api/admin/freelancer-skill-verifications/${verificationId}`);
    message.success(response.data.message);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'An unexpected error occurred.';
    message.error(`Failed to delete verification: ${errorMessage}`);
    throw error;
  }
};

/**
 * Fetches freelancer coin data for a user
 * @param {number} userId - ID of the user
 * @returns {Object} Coin data including totalCoins and history
 */
export const fetchFreelancerCoins = async (userId) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/freelancer/coins?user_id=${userId}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch freelancer coins failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
      stack: error.stack,
    });
    message.error(`Failed to fetch coin data: ${errorMessage}`);
    throw error;
  }
};

//--- Fetch all coins ------
export const fetchCompletionRewardCount = async () => {
  try {
    const response = await fetch('/api/freelancer-coins/completion-reward-count', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Add authentication headers if required, e.g., Authorization: Bearer <token>
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching completion reward count:', error);
    throw error;
  }
};

/**
 * Stores a new coin transaction
 * @param {Object} data - Coin transaction data (user_id, amount, reason)
 * @returns {Object} Response data
 */
export const storeFreelancerCoin = async (data) => {
  try {
    await fetchCsrfToken();
    console.log('Sending coin transaction:', data);
    const response = await api.post('/api/freelancer/coins', data);
    message.success('Coin transaction recorded successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Store freelancer coin failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
      details: error.response?.data?.details || 'No additional details provided',
      requestData: data,
      stack: error.stack,
    });
    message.error(`Failed to record coin transaction: ${errorMessage}`);
    throw error;
  }
};

export const fetchReferralLink = async () => {
  try {
    await fetchCsrfToken();
    const response = await api.get('/api/referral/link');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch referral link failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to fetch referral link: ${errorMessage}`);
    throw error;
  }
};

export const fetchReferralHistory = async () => {
  try {
    await fetchCsrfToken();
    const response = await api.get('/api/referral/history');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch referral history failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to fetch referral history: ${errorMessage}`);
    throw error;
  }
};

export const fetchClientProfile = async (userId) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/client-profile/${userId}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch client profile failed:', errorMessage, error);
    throw error;
  }
};

export const saveClientProfile = async (userId, data) => {
  try {
    await fetchCsrfToken();
    console.log('Saving client profile for userId:', userId);
    console.log('FormData entries:', [...data.entries()]);
    const response = await api.post(`/api/client-profile/${userId}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    message.success('Profile saved successfully');
    return response;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Save client profile failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
      stack: error.stack,
    });
    message.error(`Failed to save profile: ${errorMessage}`);
    throw error;
  }
};

export const fetchAllClientProfiles = async (page = 1) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/client-profiles?page=${page}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch all client profiles failed:', errorMessage, error);
    message.error(`Failed to fetch client profiles: ${errorMessage}`);
    throw error;
  }
};


/**
 * Verifies a client's identity status
 * @param {number} userId - User ID of the client
 * @param {boolean} verified - True to verify, false to unverify
 * @returns {Object} Response data
 */
export const verifyClientIdentity = async (userId, verified) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/admin/client-profile/${userId}/verify-identity`, {
      verified,
    });
    message.success(`Identity ${verified ? 'verified' : 'unverified'} successfully`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Verify client identity failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to update identity verification: ${errorMessage}`);
    throw error;
  }
};

/**
 * Verifies a client's payment method status
 * @param {number} userId - User ID of the client
 * @param {boolean} verified - True to verify, false to unverify
 * @returns {Object} Response data
 */
export const verifyClientPayment = async (userId, verified) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/admin/client-profile/${userId}/verify-payment`, {
      verified,
    });
    message.success(`Payment method ${verified ? 'verified' : 'unverified'} successfully`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Verify client payment failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to update payment verification: ${errorMessage}`);
    throw error;
  }
};

//======================== Job based api call ====================//
/**
 * Updates a job as an admin
 * @param {number} id - Job ID
 * @param {Object} data - Job data to update
 * @returns {Object} Response data
 */
export const adminUpdateJob = async (id, data) => {
  try {
    await fetchCsrfToken();
    const response = await api.put(`/api/admin/jobs/${id}`, data);
    message.success('Job updated');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Admin update job failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to update job: ${errorMessage}`);
    throw error;
  }
};

/**
 * Deletes a job as an admin
 * @param {number} id - Job ID
 * @returns {Object} Response data
 */
export const adminDeleteJob = async (id) => {
  try {
    await fetchCsrfToken();
    const response = await api.delete(`/api/admin/jobs/${id}`);
    message.success('Job deleted');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Admin delete job failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to delete job: ${errorMessage}`);
    throw error;
  }
};
/**
 * Fetches dynamic filter options (levels, locations) for jobs
 * @returns {Object} { levels: [], locations: [] }
 */
export const fetchJobFilterOptions = async () => {
  try {
    // We don't necessarily need CSRF for a simple GET, but using the api instance handles base URL
    const response = await api.get('/api/jobs/filter-options');
    return response.data;
  } catch (error) {
    console.error('Failed to fetch job filter options:', error);
    // Return empty structure to prevent crashes
    return { levels: [], locations: [] };
  }
};
export const fetchAllJobs = async (page = 1, perPage = 6, search = '', jobId = null, filters = {}) => {
  try {
    const queryParams = new URLSearchParams();
    queryParams.append('page', page);
    queryParams.append('per_page', perPage);

    // REMOVED encodeURIComponent here because URLSearchParams handles it automatically
    if (search) queryParams.append('search', search);
    if (jobId) queryParams.append('job_id', jobId);
    if (filters.freelancer_level) queryParams.append('level', filters.freelancer_level);
    if (filters.budget_min) queryParams.append('budget_min', filters.budget_min);
    if (filters.budget_max) queryParams.append('budget_max', filters.budget_max);
    
    // REMOVED encodeURIComponent
    if (filters.location) queryParams.append('location', filters.location);

   if (filters.skills && Array.isArray(filters.skills) && filters.skills.length > 0) {
      filters.skills.forEach(skill => queryParams.append('skills[]', skill));
    }

    // REMOVED encodeURIComponent - This was likely the main cause of the bug
    if (filters.category) queryParams.append('category', filters.category);

    if (filters.subcategories && filters.subcategories.length > 0) {
      // REMOVED encodeURIComponent
      filters.subcategories.forEach(sub => queryParams.append('subcategories[]', sub));
    }

    // The .toString() method of URLSearchParams will handle the encoding correctly
    const response = await axios.get(`/api/alljobs?${queryParams.toString()}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to fetch jobs';
    const validationErrors = error.response?.data?.errors || {};
    let errorText = errorMessage;
    if (Object.keys(validationErrors).length > 0) {
      errorText = Object.values(validationErrors).flat().join(' ');
    }
    throw new Error(errorText);
  }
};
export const fetchAllJobsForAdmin = async (page = 1, perPage = 6, search = '') => {
  const response = await api.get(`/api/alljobsforadmin?page=${page}&per_page=${perPage}${search ? `&search=${encodeURIComponent(search)}` : ''}`);
  return response.data;
};
export const fetchJobs = async (page = 1) => {
  await fetchCsrfToken();
  const response = await api.get(`/api/jobs?page=${page}`);
  return response.data;
};

export const createJob = async (data) => {
  await fetchCsrfToken();
  const response = await api.post('/api/jobs', data);
  message.success('Job created');
  return response.data;
};

export const updateJob = async (id, data) => {
  await fetchCsrfToken();
  const response = await api.put(`/api/jobs/${id}`, data);
  message.success('Job updated');
  return response.data;
};

export const deleteJob = async (id) => {
  await fetchCsrfToken();
  const response = await api.delete(`/api/jobs/${id}`);
  message.success('Job deleted');
  return response.data;
};

/**
 * Fetches public client information
 * @param {number} page - Page number for pagination
 * @param {number} perPage - Number of items per page
 * @returns {Object} Paginated client data
 */
/**
 * Fetches public client information
 * @param {number[]} clientIds - Array of client user IDs
 * @param {number} page - Page number for pagination
 * @param {number} perPage - Number of items per page
 * @returns {Object} Client data
 */
export const publicClientInformation = async (clientIds = [], page = 1, perPage = 10) => {
  try {
    await fetchCsrfToken();
    if (!clientIds.length) {
      console.warn('No client IDs provided for publicClientInformation');
      return { data: [] };
    }
    const response = await axios.get(`/api/public-client-information`, {
      params: {
        page,
        per_page: perPage,
        ids: clientIds.join(','), // Use 'ids' to match backend
      },
    });
    console.log('publicClientInformation response:', response.data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch public client information failed:', errorMessage, error);
    message.error(`Failed to fetch client information: ${errorMessage}`);
    return { data: [] };
  }
};

/**
 * Submits a job proposal
 * @param {FormData} formData - Proposal data including job_id, duration, cover_letter, attachments, and portfolio
 * @returns {Object} Response data
 */
export const submitProposal = async (formData) => {
  try {
    await fetchCsrfToken();
    console.log('Submitting proposal with FormData:', [...formData.entries()]);
    const response = await api.post('/api/proposals', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    message.success('Proposal submitted successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Submit proposal failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
      stack: error.stack,
    });
    message.error(`Failed to submit proposal: ${errorMessage}`);
    throw error;
  }
};
/**
 * Fetches proposals for a specific job
 * @param {number} jobId - ID of the job
 * @returns {Object} Proposal data
 */
export const fetchJobProposals = async (jobId) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/jobs/${jobId}/proposals`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch job proposals failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to fetch proposals: ${errorMessage}`);
    throw error;
  }
};

/**
 * Checks if the logged-in user has applied to a specific job
 * @param {number} jobId - ID of the job
 * @returns {boolean} Whether the user has applied
 */
export const checkHasApplied = async (jobId) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/jobs/${jobId}/has-applied`);
    return response.data.has_applied;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Check has applied failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    return false; // Default to false if the check fails
  }
};

/**
 * Fetches public freelancer information
 * @param {number[]} freelancerIds - Array of freelancer user IDs
 * @param {number} page - Page number for pagination
 * @param {number} perPage - Number of items per page
 * @returns {Object} Freelancer data
 */
export const publicFreelancerInformation = async (freelancerIds = [], page = 1, perPage = 10) => {
  try {
    if (!freelancerIds.length) {
      console.warn('No freelancer IDs provided for publicFreelancerInformation');
      return { data: [] };
    }
    const response = await api.get(`/api/public-freelancer-information`, {
      params: {
        page,
        per_page: perPage,
        ids: freelancerIds.join(','), 
      },
    });
    console.log('publicFreelancerInformation response:', response.data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch public freelancer information failed:', errorMessage, error);
    message.error(`Failed to fetch freelancer information: ${errorMessage}`);
    return { data: [] };
  }
};

/**
 * Updates the acceptance status of a proposal
 * @param {number} jobId - ID of the job
 * @param {number} proposalId - ID of the proposal
 * @param {string} status - New status (pending, accepted, rejected, under_interview)
 * @returns {Object} Response data
 */
export const updateProposalStatus = async (jobId, proposalId, status) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/jobs/${jobId}/proposals/${proposalId}/status`, { acceptance_status: status });
    message.success('Proposal status updated successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Update proposal status failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to update proposal status: ${errorMessage}`);
    throw error;
  }
};



export const fetchMyProposals = async (page = 1) => {
  return await axios.get(`/api/proposals/my-proposals?page=${page}`, {
    headers: { 'Accept': 'application/json' },
  });
};

//======================== chat api call ====================//


export const createChat = async (data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/chats', data);
    message.success('Chat created successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to create chat: ${errorMessage}`);
    throw error;
  }
};

export const updateChatStatus = async (chatId, status) => {
  try {
    await fetchCsrfToken();
    const response = await api.patch(`/api/chats/${chatId}/status`, { status });
    message.success(`Chat ${status} successfully`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to update chat status: ${errorMessage}`);
    throw error;
  }
};

export const sendMessage = async (chatId, data) => {
  try {
    await fetchCsrfToken();
    const formData = new FormData();
    if (data.content) formData.append('content', data.content);
    if (data.attachment) formData.append('attachment', data.attachment);
    const response = await api.post(`/api/chats/${chatId}/messages`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    message.success('Message sent successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to send message: ${errorMessage}`);
    throw error;
  }
};

export const getMessages = async (chatId) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/chats/${chatId}/messages`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to fetch messages: ${errorMessage}`);
    throw error;
  }
};

export const getChats = async () => {
  try {
    await fetchCsrfToken();
    const response = await api.get('/api/chats');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to fetch chats: ${errorMessage}`);
    throw error;
  }
};


// In api.js, add these functions after your existing exports
/**
 * Fetches all users, with optional filtering parameters.
 * @param {Object} params - Query parameters for filtering (e.g., { role_id: 1, per_page: 1000 })
 * @returns {Object} List of users
 */
export const fetchUsers = async (params = {}) => {
  try {
    // Use the params object to pass query parameters to the API
    const response = await api.get('/api/users', { params }); 
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch users failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to fetch users: ${errorMessage}`);
    throw error;
  }
};

/**
 * Fetches a single user by ID
 * @param {number} id - User ID
 * @returns {Object} User data
 */
export const fetchUserById = async (id) => {
  try {
    const response = await api.get(`/api/users/${id}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch user failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to fetch user: ${errorMessage}`);
    throw error;
  }
};

/**
 * Creates a new user
 * @param {Object} values - User data (name, email, password, role_id)
 * @returns {Object} Created user data
 */
export const createUser = async (values) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/users', values);
    message.success('User created successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Create user failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to create user: ${errorMessage}`);
    throw error;
  }
};

/**
 * Updates a user
 * @param {number} id - User ID
 * @param {Object} values - User data to update (name, email, role_id, password)
 * @returns {Object} Updated user data
 */
export const updateUser = async (id, values) => {
  try {
    await fetchCsrfToken();
    const response = await api.put(`/api/users/${id}`, values);
    message.success('User updated successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Update user failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to update user: ${errorMessage}`);
    throw error;
  }
};

/**
 * Deletes a user
 * @param {number} id - User ID
 * @returns {Object} Response data
 */
export const deleteUser = async (id) => {
  try {
    await fetchCsrfToken();
    const response = await api.delete(`/api/users/${id}`);
    message.success('User deleted successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Delete user failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to delete user: ${errorMessage}`);
    throw error;
  }
};

/**
 * Verifies a user's email
 * @param {number} id - User ID
 * @returns {Object} Response data
 */
export const verifyUserEmail = async (id) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/users/${id}/verify-email`);
    message.success('Email verified successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Verify email failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to verify email: ${errorMessage}`);
    throw error;
  }
};

/**
 * Toggles a user's status
 * @param {number} id - User ID
 * @returns {Object} Response data
 */
export const toggleUserStatus = async (id) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/users/${id}/toggle-status`);
    message.success('User status updated successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Toggle user status failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to toggle user status: ${errorMessage}`);
    throw error;
  }
};

/**
 * Deletes multiple users
 * @param {Object} data - Object containing array of user IDs
 * @returns {Object} Response data
 */
export const bulkDeleteUsers = async (data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/users/bulk-delete', data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Bulk delete users failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to delete users: ${errorMessage}`);
    throw error;
  }
};

/**
 * Toggles status for multiple users
 * @param {Object} data - Object containing array of user IDs and status
 * @returns {Object} Response data
 */
export const bulkToggleUserStatus = async (data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/users/bulk-toggle-status', data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Bulk toggle user status failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to toggle user status: ${errorMessage}`);
    throw error;
  }
};

/**
 * Verifies emails for multiple users
 * @param {Object} data - Object containing array of user IDs
 * @returns {Object} Response data
 */
export const bulkVerifyUserEmail = async (data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/users/bulk-verify-email', data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Bulk verify email failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to verify emails: ${errorMessage}`);
    throw error;
  }
};


/**
 * Fetches all subscription packages
 * @returns {Object} List of packages
 */
export const fetchPackages = async () => {
  try {
    const response = await api.get('/api/packages');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch packages failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to fetch packages: ${errorMessage}`);
    throw error;
  }
};

/**
 * Subscribes a user to a package
 * @param {Object} data - Subscription data (user_id, package_id, role)
 * @returns {Object} Response data
 */
export const subscribeToPackage = async (data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/subscribe', data);
    message.success('Successfully subscribed to the package');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Subscribe to package failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Subscription failed: ${errorMessage}`);
    throw error;
  }
};

/**
 * Processes a payment for a subscription
 * @param {Object} data - Payment data (user_id, package_id, payment_method, amount, role)
 * @returns {Object} Response data
 */
export const processPayment = async (data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/pay', data);
    message.success('Payment processed successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Process payment failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Payment failed: ${errorMessage}`);
    throw error;
  }
};
/**
 * Fetches coin analysis data for all transactions
 * @returns {Object} Coin data including totalCoins and transactions
 */
export const fetchCoinAnalysis = async () => {
  try {
    await fetchCsrfToken();
    const response = await api.get('/api/coin-analysis');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch coin analysis failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
      stack: error.stack,
    });
    message.error(`Failed to fetch coin analysis data: ${errorMessage}`);
    throw error;
  }
};

/**
 * Fetches escrow wallet entries for the authenticated user
 * @returns {Object} Escrow wallet data
 */
export const fetchEscrowWallets = async () => {
  try {
    await fetchCsrfToken();
    const response = await api.get('/api/escrow-wallets');
    console.log('fetchEscrowWallets response:', response.data);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch escrow wallets failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
      stack: error.stack,
    });
    message.error(`Failed to fetch escrow wallets: ${errorMessage}`);
    throw error;
  }
};
/**
 * Deletes an escrow wallet by ID
 * @param {number} id - Escrow wallet ID
 * @returns {Object} Response data
 */
export const deleteEscrowWallet = async (id) => {
  try {
    await fetchCsrfToken();
    const response = await api.delete(`/api/escrow-wallets/${id}`);
    message.success('Escrow wallet deleted successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Delete escrow wallet failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
      headers: error.config?.headers,
      stack: error.stack,
    });
    message.error(`Failed to delete escrow wallet: ${errorMessage}`);
    throw error;
  }
};

/**
 * Fetches hired jobs for the authenticated client
 * @param {number} page - Page number for pagination
 * @returns {Object} Paginated hired jobs data
 */
export const fetchClientHiredJobs = async (page = 1) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/client-hired-jobs?page=${page}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch client hired jobs failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to fetch hired jobs: ${errorMessage}`);
    throw error;
  }
};
/**
 * Updates the status of a hired job
 * @param {number} jobId - ID of the job
 * @param {string} status - New status (client_accepted or revision)
 * @returns {Object} Response data
 */
export const updateHiredJobStatus = async (jobId, status) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/hired-jobs/${jobId}/status`, { status });
    message.success('Job status updated successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Update hired job status failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to update job status: ${errorMessage}`);
    throw error;
  }
};

/**
 * Uploads files and optional link for a hired job
 * @param {number} jobId - ID of the job
 * @param {Object} data - Contains files (array of File objects) and optional link (string)
 * @returns {Object} Response data
 */
export const uploadHiredJobFiles = async (jobId, data) => {
  try {
    await fetchCsrfToken();
    const formData = new FormData();
    if (data.files) {
      data.files.forEach((file, index) => {
        formData.append(`files[${index}]`, file);
      });
    }
    if (data.link) {
      formData.append('link', data.link);
    }
    const response = await api.post(`/api/hired-jobs/${jobId}/upload-files`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    message.success('Files uploaded successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Upload hired job files failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to upload files: ${errorMessage}`);
    throw error;
  }
};
/**
 * Request a withdrawal for the authenticated freelancer
 * @param {number} amount - The amount to withdraw
 * @returns {Object} Response data
 */
export const requestWithdrawal = async (data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/withdrawals', data, {
      withCredentials: true,
    });
    message.success('Withdrawal request submitted successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Withdrawal request failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to submit withdrawal request: ${errorMessage}`);
    throw error;
  }
};


/**
 * Fetch withdrawals for the authenticated freelancer or all withdrawals for admins
 * @returns {Object} Response data
 */
export const fetchWithdrawals = async () => {
  try {
    await fetchCsrfToken();
    const response = await api.get('/api/withdrawals', {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch withdrawals failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to fetch withdrawals: ${errorMessage}`);
    throw error;
  }
};


/**
 * Fetch system parameters for admins
 * @returns {Object} Response data
 */
export const fetchParameters = async () => {
  try {
    await fetchCsrfToken();
    const response = await api.get('/api/parameters', {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    console.error('Fetch parameters failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to fetch parameters: ${errorMessage}`);
    throw error;
  }
};

// Update system parameters
/**
 * Update system parameters for admins
 * @param {Object} data - Parameters data (commission_amount, coin_price, service_fee)
 * @returns {Object} Response data
 */
export const updateParameters = async (data) => {
  try {
    await fetchCsrfToken();
    const response = await api.put('/api/parameters', data, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    console.error('Update parameters failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to update parameters: ${errorMessage}`);
    throw error;
  }
};

/**
 * Update a withdrawal record (admin only)
 * @param {number} id - The ID of the withdrawal to update
 * @param {Object} data - The updated withdrawal data
 * @returns {Object} Response data
 */
export const updateWithdrawal = async (id, data) => {
  try {
    await fetchCsrfToken();
    const response = await api.put(`/api/withdrawals/${id}`, data, {
      withCredentials: true,
    });
    message.success('Withdrawal updated successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Withdrawal update failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to update withdrawal: ${errorMessage}`);
    throw error;
  }
};

/**
 * Delete a withdrawal record (admin only)
 * @param {number} id - The ID of the withdrawal to delete
 * @returns {Object} Response data
 */
export const deleteWithdrawal = async (id) => {
  try {
    await fetchCsrfToken();
    const response = await api.delete(`/api/withdrawals/${id}`, {
      withCredentials: true,
    });
    message.success('Withdrawal deleted successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Withdrawal deletion failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to delete withdrawal: ${errorMessage}`);
    throw error;
  }
};

/**
 * Update the status of a withdrawal (admin only)
 * @param {number} id - The ID of the withdrawal to update
 * @param {Object} data - The new status data
 * @returns {Object} Response data
 */
export const updateWithdrawalStatus = async (id, data) => {
  try {
    await fetchCsrfToken();
    const response = await api.put(`/api/withdrawals/${id}/status`, data, {
      withCredentials: true,
    });
    message.success('Withdrawal status updated successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Withdrawal status update failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to update withdrawal status: ${errorMessage}`);
    throw error;
  }
};

/**
 * Fetches all coin credits for the authenticated user
 * @returns {Object} Response data containing coin credits
 */
export const fetchCoinCredits = async () => {
  try {
    await fetchCsrfToken();
    console.log('Fetching coin credits for authenticated user');
    const response = await api.get('/api/coin-credits');
    message.success('Coin credits fetched successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch coin credits failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
      stack: error.stack,
    });
    message.error(`Failed to fetch coin credits: ${errorMessage}`);
    throw error;
  }
};

/**
 * Purchases coins for the authenticated user
 * @param {Object} data - Purchase data (amount, payment_method, transaction_id)
 * @returns {Object} Response data
 */
export const buyCoins = async (data) => {
  try {
    await fetchCsrfToken();
    console.log('Purchasing coins:', data);
    const response = await api.post('/api/buy-coins', data);
    message.success('Coins purchased successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Buy coins failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
      details: error.response?.data?.errors || 'No additional details provided',
      requestData: data,
      stack: error.stack,
    });
    message.error(`Failed to purchase coins: ${errorMessage}`);
    throw error;
  }
};

/**
 * Fetches coin purchase history for the authenticated user or all users (admin)
 * @param {number} page - Page number for pagination
 * @param {number} perPage - Number of items per page
 * @returns {Object} Paginated purchase history
 */
export const fetchBuyCoinsHistory = async (page = 1, perPage = 10) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/buy-coins?page=${page}&per_page=${perPage}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch buy coins history failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
      stack: error.stack,
    });
    message.error(`Failed to fetch coin purchase history: ${errorMessage}`);
    throw error;
  }
};

/**
 * Fetches all payment methods.
 * @returns {Object} Response data
 */
export const fetchPaymentMethods = async (page = 1, perPage = 10) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/payment-methods?page=${page}&per_page=${perPage}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to fetch payment methods: ${errorMessage}`);
    throw error;
  }
};
/**
 * Creates a new payment method.
 * @param {Object} data - Payment method data (name, status)
 * @returns {Object} Response data
 */
export const createPaymentMethod = async (data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/payment-methods', data);
    message.success('Payment method created successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to create payment method: ${errorMessage}`);
    throw error;
  }
};

/**
 * Updates a payment method.
 * @param {number} id - Payment method ID
 * @param {Object} data - Updated payment method data (name, status)
 * @returns {Object} Response data
 */
export const updatePaymentMethod = async (id, data) => {
  try {
    await fetchCsrfToken();
    const response = await api.put(`/api/payment-methods/${id}`, data);
    message.success('Payment method updated successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to update payment method: ${errorMessage}`);
    throw error;
  }
};

/**
 * Deletes a payment method.
 * @param {number} id - Payment method ID
 * @returns {Object} Response data
 */
export const deletePaymentMethod = async (id) => {
  try {
    await fetchCsrfToken();
    const response = await api.delete(`/api/payment-methods/${id}`);
    message.success('Payment method deleted successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to delete payment method: ${errorMessage}`);
    throw error;
  }
};

/**
 * Toggles the status of a payment method (active/deactive).
 * @param {number} id - Payment method ID
 * @returns {Object} Response data
 */
export const togglePaymentMethodStatus = async (id) => {
  try {
    await fetchCsrfToken();
    const response = await api.patch(`/api/payment-methods/${id}/toggle-status`);
    message.success('Payment method status updated successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to update payment method status: ${errorMessage}`);
    throw error;
  }
};

/**
 * Fetch active payment methods
 * @returns {Object} Response data
 */
export const fetchActivePaymentMethods = async () => {
  try {
    await fetchCsrfToken();
    const response = await axios.get('/api/payment-methods', {
      withCredentials: true,
    });
    return response.data.data.filter(method => method.status === 'active');
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch active payment methods failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to fetch payment methods: ${errorMessage}`);
    throw error;
  }
};

// New dispute and refund functions
export const raiseDispute = async (jobId, data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/hired-jobs/${jobId}/dispute`, data);
    message.success('Dispute raised successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to raise dispute: ${errorMessage}`);
    throw error;
  }
};

export const fetchDisputes = async (jobId) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/hired-jobs/disputes?job_id=${jobId}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to fetch disputes: ${errorMessage}`);
    throw error;
  }
};

export const requestRefund = async (jobId, data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post(`/api/hired-jobs/${jobId}/refund`, data);
    message.success('Refund requested successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to request refund: ${errorMessage}`);
    throw error;
  }
};

export const fetchAdminDisputes = async (page = 1) => {
  try {
    await fetchCsrfToken();
    const response = await api.get(`/api/disputes?page=${page}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to fetch disputes: ${errorMessage}`);
    throw error;
  }
};

export const updateDispute = async (disputeId, data) => {
  try {
    await fetchCsrfToken();
    const response = await api.patch(`/api/disputes/${disputeId}`, data);
    message.success('Dispute updated successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    message.error(`Failed to update dispute: ${errorMessage}`);
    throw error;
  }
};

/**
 * Creates a new gig order
 * @param {Object} orderData - Order data including gig_id and package_type
 * @returns {Object} Response data with order ID
 */
export const createGigOrder = async (orderData) => {
    try {
        await fetchCsrfToken();
        const response = await api.post('/api/orders', orderData);
        message.success('Order created successfully');
        return response.data;
    } catch (error) {
        console.error('Create gig order failed:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
        });
        const errorMessage = error.response?.data?.message || error.message;
        if (error.response?.status === 401) {
            throw new Error('Unauthorized');
        }
        message.error(`Failed to create order: ${errorMessage}`);
        throw error;
    }
};

/**
 * Updates payment details for a gig order
 * @param {Object} paymentData - Payment data including order_id, payment_description, and phone_number
 * @returns {Object} Response data
 */
/**
 * Updates payment details for a gig transaction
 * @param {Object} paymentData - Payment data including transaction_id, payment_description, and phone_number
 * @returns {Object} Response data
 */
export const updateGigPayment = async (paymentData) => {
    try {
        await fetchCsrfToken();
        const response = await api.post('/api/orders/update-payment', paymentData);
        message.success('Payment initiated successfully');
        return response.data;
    } catch (error) {
        const validationErrors = error.response?.data?.errors
            ? Object.entries(error.response.data.errors)
                .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
                .join('; ')
            : error.response?.data?.message || 'No specific validation errors provided';
        console.error('Update gig payment failed:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
            errors: validationErrors,
        });
        message.error(`Failed to update payment: ${validationErrors}`);
        throw error;
    }
};

/**
 * Creates a new escrow entry
 * @param {Object} escrowData - Escrow data including transaction_id and amount
 * @returns {Object} Response data with escrow ID
 */
export const createEscrow = async (escrowData) => {
    try {
        await fetchCsrfToken();
        const response = await api.post('/api/escrow/create', escrowData);
        message.success('Escrow created successfully');
        return response.data;
    } catch (error) {
        console.error('Create escrow failed:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
        });
        const errorMessage = error.response?.data?.message || error.message;
        message.error(`Failed to create escrow: ${errorMessage}`);
        return null; // Return null to indicate failure without throwing
    }
};

/**
 * Updates escrow status
 * @param {Object} escrowData - Escrow data including escrow_id, status, and optional notes
 * @returns {Object} Response data
 */
export const updateEscrowStatus = async (escrowData) => {
    try {
        await fetchCsrfToken();
        const response = await api.post('/api/escrow/update-status', escrowData);
        message.success('Escrow status updated successfully');
        return response.data;
    } catch (error) {
        console.error('Update escrow status failed:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
        });
        const errorMessage = error.response?.data?.message || error.message;
        message.error(`Failed to update escrow status: ${errorMessage}`);
        throw error;
    }
};

/**
 * Fetches escrow details
 * @param {number} escrowId - The ID of the escrow to fetch
 * @returns {Object} Response data with escrow details
 */
export const getEscrowDetails = async (escrowId) => {
    try {
        await fetchCsrfToken();
        const response = await api.get(`/api/escrow/${escrowId}`);
        return response.data;
    } catch (error) {
        console.error('Fetch escrow details failed:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
        });
        const errorMessage = error.response?.data?.message || error.message;
        message.error(`Failed to fetch escrow details: ${errorMessage}`);
        throw error;
    }
};
export const fetchAnnouncements = async (params) => {
  try {
    const response = await api.get('/api/admin/announcements', { params }); 
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch announcements failed:', errorMessage, error);
    message.error(`Failed to fetch announcements: ${errorMessage}`);
    throw error;
  }
};

export const createAnnouncement = async (data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/announcements', data);
    message.success('Announcement created successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Create announcement failed:', errorMessage, error);
    message.error(`Failed to create announcement: ${errorMessage}`);
    throw error;
  }
};

export const updateAnnouncement = async (id, data) => {
  try {
    await fetchCsrfToken();
    const response = await api.put(`/api/announcements/${id}`, data);
    message.success('Announcement updated successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Update announcement failed:', errorMessage, error);
    message.error(`Failed to update announcement: ${errorMessage}`);
    throw error;
  }
};

/**
 * Deletes an announcement or multiple announcements (bulk).
 * @param {number|string|object} idOrData - Single announcement ID, or { ids: [id1, id2] } for bulk.
 * @returns {Promise<object>} The response data.
 */
export const deleteAnnouncement = async (idOrData) => {
  try {
    await fetchCsrfToken();
    
    let url = '';
    let config = {};
    const isBulk = typeof idOrData === 'object' && idOrData !== null && Array.isArray(idOrData.ids);

    if (isBulk) {
      // Bulk delete: Use the base route, pass { ids: [...] } in the body
      url = '/api/announcements'; 
      config.data = idOrData; 
    } else {
      // Single delete: Use the ID in the route
      url = `/api/announcements/${idOrData}`;
    }

    const response = await api.delete(url, config);

    // Only show success message for single delete to avoid conflicts with the component's bulk message
    if (!isBulk) {
        message.success('Announcement deleted successfully');
    }
    
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Delete announcement failed:', errorMessage, error);
    // Only show error message for single delete. Bulk delete handler shows its own message.
    if (!isBulk) {
        message.error(`Failed to delete announcement: ${errorMessage}`);
    }
    // Re-throw the error so the calling component can catch and handle the specific failure message.
    throw error;
  }
};

export const sendAdminNotification = async (data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/adminnotifications', data);
    message.success('Admin notification sent successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Send admin notification failed:', errorMessage, error);
    message.error(`Failed to send admin notification: ${errorMessage}`);
    throw error;
  }
};
/**
 * Fetches the list of admin notifications that have been sent (broadcasts).
 * @param {object} params - Pagination parameters (page, per_page).
 * @returns {Promise<object>} The response data containing paginated sent notifications.
 */
export const fetchSentAdminNotifications = async (params = {}) => {
  try {
    // No need for fetchCsrfToken for GET requests in standard Laravel/Sanctum setup
    const response = await api.get('/api/adminnotifications', { params }); 
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Fetch sent admin notifications failed:', errorMessage, error);
    // Do not show an error message here, let the component handle it or show a subtle one
    throw error;
  }
};

export const deleteSentAdminNotification = async (data) => {
    try {
        await fetchCsrfToken();
        const isBulk = Array.isArray(data);
        const response = await api.delete('/api/adminnotifications', {
            data: isBulk ? { broadcasts: data } : data
        });
        return response.data;
    } catch (error) {
        const msg = error.response?.data?.message || error.message;
        console.error('Delete failed:', msg, error.response?.data);
        throw error; // Let caller handle
    }
};

/**
 * Marks an announcement as read for the authenticated user.
 * @param {number} id - The ID of the announcement to mark as read.
 * @returns {Promise<object>} The response data.
 */
export const markAnnouncementAsRead = async (id) => {
  try {
    await fetchCsrfToken();
    const response = await api.patch(`/api/announcements/${id}/read`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Mark announcement as read failed:', errorMessage, error);
    // Don't show global message error here, let the component handle the fallback.
    throw error;
  }
};//======================== chat api call (Support) ====================//
// Functions updated to use Support model and /api/supports endpoint
export const createSupportChat = async (data) => {
  await fetchCsrfToken();
  const response = await api.post('/api/supports', data);
  return response.data;
};

export const sendSupportMessage = async (supportId, data) => {
  await fetchCsrfToken();
  const response = await api.post(`/api/supports/${supportId}/messages`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const getSupportMessages = async (supportId) => {
  await fetchCsrfToken();
  const response = await api.get(`/api/supports/${supportId}/messages`);
  return response.data;
};

/**
 * Submits an Ambassador Application
 * @param {Object} formData - The form data object
 * @returns {Object} Response data
 */
export const submitAmbassadorApplication = async (formData) => {
  try {
    // We attempt to get CSRF token, though for public routes it might not be strictly required
    // depending on your Kernel.php setup, but good practice in Laravel/Sanctum.
    await fetchCsrfToken(); 
    
    const response = await api.post('/api/ambassador-apply', formData);
    message.success('Application submitted successfully');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    
    // Handle validation errors specifically if they exist
    if (error.response?.data?.errors) {
        console.error('Validation Errors:', error.response.data.errors);
    }

    message.error(`Failed to submit application: ${errorMessage}`);
    throw error;
  }
};/**
 * Fetch all ambassador applications (Admin)
 * Fixed: Added /api prefix to match Laravel routes
 */
export const getAmbassadorApplications = async (page = 1) => {
  try {
    await fetchCsrfToken();
    // FIX: Changed from /admin/ambassadors to /api/admin/ambassadors
    const response = await api.get(`/api/admin/ambassadors?page=${page}`);
    return response.data;
  } catch (error) {
    console.error('Failed to fetch applications:', error);
    throw error;
  }
};

/**
 * Update application status
 */
export const updateAmbassadorStatus = async (id, status) => {
  try {
    await fetchCsrfToken();
    // FIX: Added /api prefix
    const response = await api.patch(`/api/admin/ambassadors/${id}/status`, { status });
    message.success(`Status updated to ${status}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to update status';
    message.error(errorMessage);
    throw error;
  }
};

/**
 * Delete application
 */
export const deleteAmbassadorApplication = async (id) => {
  try {
    await fetchCsrfToken();
    // FIX: Added /api prefix
    await api.delete(`/api/admin/ambassadors/${id}`);
    message.success('Application deleted successfully');
    return true;
  } catch (error) {
    message.error('Failed to delete application');
    throw error;
  }
};

/**
 * Fetch all backups (Admin)
 */
export const fetchBackups = async () => {
    try {
        await fetchCsrfToken();
        // FIXED URL: Added /admin/ prefix
        const response = await api.get('/api/admin/backups'); 
        return response.data;
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message;
        console.error('Fetch backups failed:', errorMessage);
        message.error('Failed to load backups');
        throw error;
    }
};

/**
 * Create a backup
 * @param {string} type - 'local', 'cloud', or 'both'
 */
export const createBackup = async (type = 'local') => {
    // REMOVED try/catch wrapper
    await fetchCsrfToken();
    const response = await api.post('/api/admin/backups', { type }); 
    return response.data;
};

/**
 * Upload an existing local backup to the cloud
 */
export const uploadToCloud = async (filename) => {
    // REMOVED try/catch wrapper
    await fetchCsrfToken();
    const response = await api.post(`/api/admin/backups/${filename}/upload`);
    return response.data;
};

/**
 * Delete Backup
 * @param {string} filename 
 * @param {string} disk - 'local', 'cloud', or 'both'
 */
export const deleteBackup = async (filename, disk = 'both') => {
    // REMOVED try/catch wrapper
    await fetchCsrfToken();
    const response = await api.delete(`/api/admin/backups/${encodeURIComponent(filename)}`, {
        data: { disk } 
    });
    return response.data;
};

/**
 * Get the download URL (Admin)
 */
export const getBackupDownloadUrl = (filename) => {
    // FIXED URL: Added /admin/ prefix
    return `https://aezope.com/api/admin/backups/download/${filename}`;
};
/**
 * Submits a job application with file upload.
 * @param {FormData} formData - Application data including resume file.
 * @returns {Object} Response data
 */
export const submitJobApplication = async (formData) => {
  try {
    // 1. Ensure CSRF token is fetched and set in cookies (handled by fetchCsrfToken)
    await fetchCsrfToken();
    
    // 2. Use the configured 'api' axios instance for consistent headers/credentials
    const response = await api.post('/api/job-applications', formData, {
        // Axios handles 'Content-Type: multipart/form-data' automatically for FormData
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    const validationErrors = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat().join(' ')
        : errorMessage;

    console.error('Submit job application failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
      validationErrors: validationErrors,
    });
    
    // Throw a generic error with validation messages for Ant Design to display
    throw new Error(validationErrors || 'Failed to submit application. Please check your inputs and try again.');
  }
};

export const fetchAllJobApplications = async (params = {}) => {
  // FIX: Added /api prefix for consistency
  const response = await api.get('/api/job-applications', { params });
  return response.data;
};
export const deleteJobApplication = async (id) => {
  await fetchCsrfToken();
  // FIX: Added /api prefix for consistency
  await api.delete(`/api/job-applications/${id}`);
};


/**
 * Submits user feedback.
 * @param {Object} data - Feedback data (subject, message)
 * @returns {Object} Response data
 */
export const submitFeedback = async (data) => {
  try {
    await fetchCsrfToken();
    const response = await api.post('/api/feedback', data);
    message.success('Feedback submitted successfully. We will respond shortly.');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message;
    console.error('Submit feedback failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMessage,
    });
    message.error(`Failed to submit feedback: ${errorMessage}`);
    throw error;
  }
};
/**
 * Fetches all feedback entries for admin.
 * @returns {Array} List of feedback entries
 */
export const fetchAllFeedback = async () => {
  const response = await api.get('/api/admin/feedback');
  return response.data.data; // Returns the data array directly
};

/**
 * Fetches a single feedback entry with full message.
 * @param {string} id - Feedback ID
 * @returns {Object} Full feedback data
 */
export const fetchSingleFeedback = async (id) => {
  const response = await api.get(`/api/admin/feedback/${id}`);
  return response.data.data;
};

/**
 * Replies to and updates the status of a feedback entry.
 * @param {string} id - Feedback ID
 * @param {Object} data - { adminResponse, status, ... }
 * @returns {Object} Updated feedback data
 */
export const replyToFeedback = async (id, data) => {
  // Uses PUT as defined in your services
  const response = await api.put(`/api/admin/feedback/${id}`, data);
  return response.data.data;
};