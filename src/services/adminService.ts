import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class AdminService {
  private api;

  constructor() {
    this.api = axios.create({
      baseURL: `${API_BASE_URL}/admin`,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    // Add auth token to requests
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
    
    // Handle response errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('Admin API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

    async getAllUsers() {
      try {
        const response = await this.api.get('/users');
        return {
          success: true,
          data: response.data,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.response?.data?.message || 'Failed to fetch users',
        };
      }
    }

    async getAllPayments() {
      try {
        const response = await this.api.get('/payments');
        return {
          success: true,
          data: response.data,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.response?.data?.message || 'Failed to fetch payments',
        };
      }
    }

    async getAllStats() {
      try {
        const response = await this.api.get('/stats');
        return {
          success: true,
          data: response.data,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.response?.data?.message || 'Failed to fetch stats',
        };
      }
    }

    async sendInvite(email: string) {
      try {
        const response = await this.api.post('/invite', { email });
        return {
          success: true,
          data: response.data.data,
          message: response.data.message,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.response?.data?.message || 'Failed to send invite',
        };
      }
    }
}

export default new AdminService();