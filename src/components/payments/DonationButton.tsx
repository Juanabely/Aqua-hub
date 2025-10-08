import React, { useState } from 'react';
import { PhoneIcon, HeartIcon } from '@heroicons/react/24/solid';
import MpesaPaymentModal from './MpesaPaymentModal';

interface DonationButtonProps {
  amount?: number;
  description?: string;
  category?: 'donation' | 'monthly_contribution' | 'one_time' | 'emergency';
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children?: React.ReactNode;
  className?: string;
  onSuccess?: (transaction: any) => void;
  onError?: (error: string) => void;
}

const DonationButton: React.FC<DonationButtonProps> = ({
  amount = 100,
  description = 'AquaHub Water Project Donation',
  category = 'donation',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  children,
  className = '',
  onSuccess,
  onError
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getVariantClasses = () => {
    switch (variant) {
      case 'primary':
        return 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500';
      case 'secondary':
        return 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500';
      case 'outline':
        return 'border-2 border-green-600 text-green-600 hover:bg-green-50 focus:ring-green-500';
      default:
        return 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-4 py-2 text-sm';
      case 'md':
        return 'px-6 py-3 text-base';
      case 'lg':
        return 'px-8 py-4 text-lg';
      default:
        return 'px-6 py-3 text-base';
    }
  };

  const handleSuccess = (transaction: any) => {
    setIsModalOpen(false);
    onSuccess?.(transaction);
  };

  const handleError = (error: string) => {
    setIsModalOpen(false);
    onError?.(error);
  };

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className={`
          group inline-flex items-center justify-center gap-2 font-semibold rounded-xl
          focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-300
          ${getVariantClasses()}
          ${getSizeClasses()}
          ${fullWidth ? 'w-full' : ''}
          ${className}
        `}
      >
        {children || (
          <>
            <PhoneIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
            Donate via M-Pesa
          </>
        )}
      </button>

      <MpesaPaymentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSuccess}
        onError={handleError}
        defaultAmount={amount}
        defaultDescription={description}
        category={category}
      />
    </>
  );
};

export default DonationButton;
