import React, { useState, useEffect } from 'react';
import { CheckCircleIcon, CloseIcon, AlertIcon, DollarLineIcon } from '../../icons';
import mpesaService from '../../services/mpesaService';

interface MpesaPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (transaction: any) => void;
  onError?: (error: string) => void;
  defaultAmount?: number;
  defaultDescription?: string;
  category?: 'donation' | 'monthly_contribution' | 'one_time' | 'emergency';
}

const MpesaPaymentModal: React.FC<MpesaPaymentModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onError,
  defaultAmount = 100,
  defaultDescription = 'AquaHub Water Project Donation',
  category = 'donation'
}) => {
  const [step, setStep] = useState<'form' | 'processing' | 'success' | 'error'>('form');
  const [formData, setFormData] = useState({
    phoneNumber: '',
    amount: defaultAmount,
    description: defaultDescription
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [transactionData, setTransactionData] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Reset modal state when opened
  useEffect(() => {
    if (isOpen) {
      setStep('form');
      setErrors({});
      setErrorMessage('');
      setTransactionData(null);
      setFormData({
        phoneNumber: '',
        amount: defaultAmount,
        description: defaultDescription
      });
    }
  }, [isOpen, defaultAmount, defaultDescription]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Phone number validation
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!/^(254|0)[17]\d{8}$/.test(formData.phoneNumber.replace(/\s/g, ''))) {
      newErrors.phoneNumber = 'Enter a valid Kenyan phone number (e.g., 0712345678)';
    }

    // Amount validation
    if (!formData.amount || formData.amount < 1) {
      newErrors.amount = 'Amount must be at least KES 1';
    } else if (formData.amount > 70000) {
      newErrors.amount = 'Amount cannot exceed KES 70,000';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const formatPhoneInput = (value: string) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    // Format as XXX XXX XXX
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneInput(e.target.value);
    setFormData(prev => ({ ...prev, phoneNumber: formatted }));
    if (errors.phoneNumber) {
      setErrors(prev => ({ ...prev, phoneNumber: '' }));
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 0;
    setFormData(prev => ({ ...prev, amount: value }));
    if (errors.amount) {
      setErrors(prev => ({ ...prev, amount: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    setStep('processing');

    try {
      // Clean phone number for API
      const cleanPhone = formData.phoneNumber.replace(/\s/g, '');
      
      const result = await mpesaService.initiatePayment({
        phoneNumber: cleanPhone,
        amount: formData.amount,
        description: formData.description,
        category
      });

      if (result.success) {
        setTransactionData(result.data);
        
        // Poll for transaction status
        const statusResult = await mpesaService.pollTransactionStatus(
          result.data.transactionId,
          30, // 30 attempts
          2000 // 2 seconds interval
        );

        if (statusResult.success && statusResult.data.status === 'success') {
          setStep('success');
          onSuccess?.(statusResult.data);
        } else {
          setStep('error');
          setErrorMessage(statusResult.data?.statusText || 'Payment was not completed');
          onError?.(statusResult.data?.statusText || 'Payment failed');
        }
      } else {
        setStep('error');
        setErrorMessage(result.error || 'Failed to initiate payment');
        onError?.(result.error || 'Payment failed');
      }
    } catch (error) {
      setStep('error');
      setErrorMessage('An unexpected error occurred');
      onError?.('Payment failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (step === 'processing') return; // Prevent closing during processing
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={handleClose} />
        
        <div className="relative transform overflow-hidden rounded-2xl bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <PhoneIcon className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">M-Pesa Payment</h3>
                <p className="text-sm text-gray-500">Pay via M-Pesa STK Push</p>
              </div>
            </div>
            {step !== 'processing' && (
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Form Step */}
          {step === 'form' && (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Phone Number Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <PhoneIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={handlePhoneChange}
                    placeholder="0712 345 678"
                    className={`block w-full pl-10 pr-3 py-3 border rounded-xl text-lg font-mono focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                      errors.phoneNumber ? 'border-red-300' : 'border-gray-300'
                    }`}
                    maxLength={13}
                  />
                </div>
                {errors.phoneNumber && (
                  <p className="mt-1 text-sm text-red-600">{errors.phoneNumber}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Enter your Safaricom number (07XX XXX XXX or 01XX XXX XXX)
                </p>
              </div>

              {/* Amount Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (KES)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CurrencyDollarIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={handleAmountChange}
                    placeholder="100"
                    min="1"
                    max="70000"
                    className={`block w-full pl-10 pr-3 py-3 border rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                      errors.amount ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                </div>
                {errors.amount && (
                  <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Minimum: KES 1 | Maximum: KES 70,000
                </p>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Water project donation"
                  className="block w-full px-3 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  maxLength={100}
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-green-600 text-white py-3 px-4 rounded-xl font-semibold text-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Pay KES {formData.amount.toLocaleString()}
              </button>
            </form>
          )}

          {/* Processing Step */}
          {step === 'processing' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing Payment</h3>
              <p className="text-gray-600 mb-4">
                Please check your phone for the M-Pesa prompt and enter your PIN
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Amount:</strong> KES {formData.amount.toLocaleString()}<br />
                  <strong>Phone:</strong> {mpesaService.formatPhoneDisplay(formData.phoneNumber.replace(/\s/g, ''))}
                </p>
              </div>
              <p className="text-xs text-gray-500 mt-4">
                This may take up to 60 seconds to complete
              </p>
            </div>
          )}

          {/* Success Step */}
          {step === 'success' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircleIcon className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Payment Successful!</h3>
              <p className="text-gray-600 mb-4">
                Your donation has been processed successfully
              </p>
              {transactionData?.mpesaReceiptNumber && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-green-800">
                    <strong>Receipt:</strong> {transactionData.mpesaReceiptNumber}
                  </p>
                </div>
              )}
              <button
                onClick={handleClose}
                className="w-full bg-green-600 text-white py-3 px-4 rounded-xl font-semibold hover:bg-green-700 transition-colors"
              >
                Done
              </button>
            </div>
          )}

          {/* Error Step */}
          {step === 'error' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ExclamationTriangleIcon className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Payment Failed</h3>
              <p className="text-gray-600 mb-4">{errorMessage}</p>
              <div className="space-y-3">
                <button
                  onClick={() => setStep('form')}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                >
                  Try Again
                </button>
                <button
                  onClick={handleClose}
                  className="w-full bg-gray-200 text-gray-800 py-3 px-4 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MpesaPaymentModal;
