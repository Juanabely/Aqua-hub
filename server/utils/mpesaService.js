const axios = require('axios');

class MpesaService {
  constructor() {
    this.consumerKey = process.env.MPESA_CONSUMER_KEY;
    this.consumerSecret = process.env.MPESA_CONSUMER_SECRET;
    this.businessShortCode = process.env.MPESA_BUSINESS_SHORTCODE;
    this.passkey = process.env.MPESA_PASSKEY;
    this.callbackUrl = process.env.MPESA_CALLBACK_URL;
    this.environment = process.env.MPESA_ENVIRONMENT || 'sandbox';
    
    // Set base URLs based on environment
    this.baseUrl = this.environment === 'production' 
      ? 'https://api.safaricom.co.ke' 
      : 'https://sandbox.safaricom.co.ke';
      
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  /**
   * Generate Basic Auth token for M-Pesa API
   */
  generateBasicAuth() {
    const credentials = Buffer.from(`${this.consumerKey}:${this.consumerSecret}`).toString('base64');
    return `Basic ${credentials}`;
  }

  /**
   * Get OAuth access token from M-Pesa
   */
  async getAccessToken() {
    try {
      // Return cached token if still valid
      if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
        return this.accessToken;
      }

      const response = await axios.get(`${this.baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
        headers: {
          'Authorization': this.generateBasicAuth(),
          'Content-Type': 'application/json'
        }
      });

      this.accessToken = response.data.access_token;
      // Token expires in 1 hour, cache for 55 minutes to be safe
      this.tokenExpiry = new Date(Date.now() + 55 * 60 * 1000);
      
      return this.accessToken;
    } catch (error) {
      console.error('Error getting M-Pesa access token:', error.response?.data || error.message);
      throw new Error('Failed to get M-Pesa access token');
    }
  }

  /**
   * Generate password for STK Push
   */
  generatePassword() {
    const timestamp = this.generateTimestamp();
    const password = Buffer.from(`${this.businessShortCode}${this.passkey}${timestamp}`).toString('base64');
    return { password, timestamp };
  }

  /**
   * Generate timestamp in required format
   */
  generateTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hour = String(now.getHours()).padStart(2, '0');
    const minute = String(now.getMinutes()).padStart(2, '0');
    const second = String(now.getSeconds()).padStart(2, '0');
    
    return `${year}${month}${day}${hour}${minute}${second}`;
  }

  /**
   * Format phone number to M-Pesa format (254XXXXXXXXX)
   */
  formatPhoneNumber(phoneNumber) {
    // Remove any non-digit characters
    let cleaned = phoneNumber.replace(/\D/g, '');
    
    // Handle different formats
    if (cleaned.startsWith('0')) {
      // Convert 0XXXXXXXXX to 254XXXXXXXXX
      cleaned = '254' + cleaned.substring(1);
    } else if (cleaned.startsWith('254')) {
      // Already in correct format
      cleaned = cleaned;
    } else if (cleaned.startsWith('7') || cleaned.startsWith('1')) {
      // Add 254 prefix
      cleaned = '254' + cleaned;
    }
    
    // Validate format
    if (!/^254\d{9}$/.test(cleaned)) {
      throw new Error('Invalid phone number format. Use 254XXXXXXXXX');
    }
    
    return cleaned;
  }

  /**
   * Initiate STK Push payment
   */
  async initiateSTKPush(phoneNumber, amount, accountReference, transactionDesc) {
    try {
      const accessToken = await this.getAccessToken();
      const { password, timestamp } = this.generatePassword();
      const formattedPhone = this.formatPhoneNumber(phoneNumber);

      const payload = {
        BusinessShortCode: this.businessShortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.round(amount), // Ensure amount is integer
        PartyA: formattedPhone,
        PartyB: this.businessShortCode,
        PhoneNumber: formattedPhone,
        CallBackURL: this.callbackUrl,
        AccountReference: accountReference || 'AquaHub',
        TransactionDesc: transactionDesc || 'Water Project Donation'
      };

      console.log('STK Push payload:', { ...payload, Password: '[HIDDEN]' });

      const response = await axios.post(
        `${this.baseUrl}/mpesa/stkpush/v1/processrequest`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('STK Push response:', response.data);

      if (response.data.ResponseCode === '0') {
        return {
          success: true,
          checkoutRequestId: response.data.CheckoutRequestID,
          merchantRequestId: response.data.MerchantRequestID,
          responseCode: response.data.ResponseCode,
          responseDescription: response.data.ResponseDescription,
          customerMessage: response.data.CustomerMessage
        };
      } else {
        return {
          success: false,
          errorCode: response.data.ResponseCode,
          errorMessage: response.data.ResponseDescription || response.data.errorMessage
        };
      }
    } catch (error) {
      console.error('STK Push error:', error.response?.data || error.message);
      
      return {
        success: false,
        errorCode: error.response?.data?.errorCode || 'NETWORK_ERROR',
        errorMessage: error.response?.data?.errorMessage || error.message || 'Failed to initiate payment'
      };
    }
  }

  /**
   * Query STK Push transaction status
   */
  async querySTKPushStatus(checkoutRequestId) {
    try {
      const accessToken = await this.getAccessToken();
      const { password, timestamp } = this.generatePassword();

      const payload = {
        BusinessShortCode: this.businessShortCode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId
      };

      const response = await axios.post(
        `${this.baseUrl}/mpesa/stkpushquery/v1/query`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        resultCode: response.data.ResultCode,
        resultDesc: response.data.ResultDesc,
        merchantRequestId: response.data.MerchantRequestID,
        checkoutRequestId: response.data.CheckoutRequestID,
        responseCode: response.data.ResponseCode,
        responseDescription: response.data.ResponseDescription
      };
    } catch (error) {
      console.error('STK Push query error:', error.response?.data || error.message);
      
      return {
        success: false,
        errorCode: error.response?.data?.errorCode || 'QUERY_ERROR',
        errorMessage: error.response?.data?.errorMessage || error.message
      };
    }
  }

  /**
   * Process M-Pesa callback data
   */
  processCallback(callbackData) {
    try {
      const { Body } = callbackData;
      const stkCallback = Body.stkCallback;
      
      const result = {
        merchantRequestId: stkCallback.MerchantRequestID,
        checkoutRequestId: stkCallback.CheckoutRequestID,
        resultCode: stkCallback.ResultCode,
        resultDesc: stkCallback.ResultDesc
      };

      // If successful, extract additional data
      if (stkCallback.ResultCode === 0 && stkCallback.CallbackMetadata) {
        const metadata = stkCallback.CallbackMetadata.Item;
        
        metadata.forEach(item => {
          switch (item.Name) {
            case 'Amount':
              result.amount = item.Value;
              break;
            case 'MpesaReceiptNumber':
              result.mpesaReceiptNumber = item.Value;
              break;
            case 'TransactionDate':
              result.transactionDate = item.Value;
              break;
            case 'PhoneNumber':
              result.phoneNumber = item.Value;
              break;
          }
        });
      }

      return result;
    } catch (error) {
      console.error('Error processing M-Pesa callback:', error);
      throw new Error('Invalid callback data format');
    }
  }

  /**
   * Validate callback authenticity (basic validation)
   */
  validateCallback(callbackData) {
    try {
      const { Body } = callbackData;
      
      if (!Body || !Body.stkCallback) {
        return false;
      }

      const required = ['MerchantRequestID', 'CheckoutRequestID', 'ResultCode', 'ResultDesc'];
      return required.every(field => Body.stkCallback.hasOwnProperty(field));
    } catch (error) {
      return false;
    }
  }

  /**
   * Get transaction status text
   */
  getStatusText(resultCode) {
    const statusMap = {
      0: 'Success',
      1: 'Insufficient Funds',
      2: 'Less Than Minimum Transaction Value',
      3: 'More Than Maximum Transaction Value',
      4: 'Would Exceed Daily Transfer Limit',
      5: 'Would Exceed Minimum Balance',
      6: 'Unresolved Primary Party',
      7: 'Unresolved Receiver Party',
      8: 'Would Exceed Maximum Balance',
      11: 'Debit Account Invalid',
      12: 'Credit Account Invalid',
      13: 'Unresolved Debit Account',
      14: 'Unresolved Credit Account',
      15: 'Duplicate Detected',
      17: 'Internal Failure',
      20: 'Unresolved Initiator',
      26: 'Traffic Blocking Condition In Place',
      1001: 'Transaction Cancelled by User',
      1019: 'Transaction Failed',
      1032: 'Transaction Request Cancelled by User',
      1037: 'No Response from User (Timeout)'
    };

    return statusMap[resultCode] || `Unknown Status (${resultCode})`;
  }
}

module.exports = new MpesaService();
