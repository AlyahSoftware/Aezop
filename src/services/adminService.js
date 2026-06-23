// adminService.js
import axios from 'axios';

export const fetchUsers = async () => {
  const response = await axios.get('https://admin.aezope.com/api/users');
  return response.data;
};
