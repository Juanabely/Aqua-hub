import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface PaymentData {
  phoneNumber: string;
  amount: number;
  description?: string;
  category?: 'donation' | 'monthly_contribution' | 'one_time' | 'emergency';
}

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errorCode?: string;
}

interface TransactionData {
  paymentId: string;
  transactionId: string;
  checkoutRequestId: string;
  merchantRequestId: string;
  customerMessage: string;
  amount: number;
  phoneNumber: string;
}

interface TransactionStatus {
  transactionId: string;
  paymentId: string;
  status: string;
  amount: number;
  currency: string;
  phoneNumber: string;
  mpesaReceiptNumber?: string;
  description: string;
  initiatedAt: string;
  completedAt?: string;
  isExpired: boolean;
  statusText: string;
}

class MpesaService {
  private api;

  constructor() {
    this.api = axios.create({
      baseURL: `${API_BASE_URL}/mpesa`,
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
        console.error('M-Pesa API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Validate and format Kenyan phone number
   */
  async validatePhone(phoneNumber: string): Promise<ApiResponse> {
    try {
      const response = await this.api.post('/validate-phone', {
        phoneNumber,
      });
      return {
        success: true,
        data: response.data.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Phone validation failed',
      };
    }
  }

  /**
   * Initiate M-Pesa STK Push payment
   */
  async initiatePayment(paymentData: PaymentData): Promise<ApiResponse<TransactionData>> {
    try {
      const response = await this.api.post('/stk-push', {
        phoneNumber: paymentData.phoneNumber,
        amount: paymentData.amount,
        description: paymentData.description || 'AquaHub Water Project Donation',
        category: paymentData.category || 'donation',
      });

      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Payment initiation failed',
        errorCode: error.response?.data?.errorCode,
      };
    }
  }

  /**
   * Check transaction status
   */
  async checkTransactionStatus(transactionId: string): Promise<ApiResponse<TransactionStatus>> {
    try {
      const response = await this.api.get(`/status/${transactionId}`);
      return {
        success: true,
        data: response.data.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Status check failed',
      };
    }
  }

  /**
   * Get user's M-Pesa transactions
   */
  async getTransactions(page = 1, limit = 10, status: string | null = null): Promise<ApiResponse> {
    try {
      const params: any = { page, limit };
      if (status) params.status = status;

      const response = await this.api.get('/transactions', { params });
      return {
        success: true,
        data: response.data.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch transactions',
      };
    }
  }

  /**
   * Format phone number for display
   */
  formatPhoneDisplay(phoneNumber: string): string {
    if (!phoneNumber) return '';
    
    // Remove country code for display
    if (phoneNumber.startsWith('254')) {
      return '0' + phoneNumber.substring(3);
    }
    return phoneNumber;
  }

  /**
   * Format amount for display
   */
  formatAmount(amount: number, currency = 'KES'): string {
    if (currency === 'KES') {
      return `KES ${amount.toLocaleString()}`;
    }
    return `${currency} ${amount.toLocaleString()}`;
  }

  /**
   * Get payment status color
   */
  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      pending: 'text-yellow-600 bg-yellow-50',
      success: 'text-green-600 bg-green-50',
      failed: 'text-red-600 bg-red-50',
      cancelled: 'text-gray-600 bg-gray-50',
      timeout: 'text-orange-600 bg-orange-50',
    };
    return colors[status] || 'text-gray-600 bg-gray-50';
  }

  /**
   * Get payment status text
   */
  getStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      pending: 'Processing',
      success: 'Completed',
      failed: 'Failed',
      cancelled: 'Cancelled',
      timeout: 'Timed Out',
    };
    return statusMap[status] || 'Unknown';
  }

  /**
   * Poll transaction status until completion
   */
  async pollTransactionStatus(
    transactionId: string, 
    maxAttempts = 30, 
    interval = 2000
  ): Promise<ApiResponse<TransactionStatus>> {
    return new Promise((resolve) => {
      let attempts = 0;
      
      const poll = async () => {
        attempts++;
        
        const result = await this.checkTransactionStatus(transactionId);
        
        if (result.success && result.data) {
          const { status } = result.data;
          
          // If completed (success or failed) or max attempts reached
          if (status !== 'pending' || attempts >= maxAttempts) {
            resolve(result);
            return;
          }
        }
        
        // Continue polling
        setTimeout(poll, interval);
      };
      
      poll();
    });
  }
}

export default new MpesaService();
