import React, { useState } from 'react';
import { DollarLineIcon } from '../../icons';
import SimpleDonationModal from './SimpleDonationModal';

interface SimpleDonationButtonProps {
  className?: string;
  children?: React.ReactNode;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
}

const SimpleDonationButton: React.FC<SimpleDonationButtonProps> = ({
  className = '',
  children,
  variant = 'primary',
  size = 'md'
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getVariantClasses = () => {
    switch (variant) {
      case 'primary':
        return 'bg-green-600 text-white hover:bg-green-700';
      case 'secondary':
        return 'border-2 border-green-600 text-green-600 hover:bg-green-50';
      default:
        return 'bg-green-600 text-white hover:bg-green-700';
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

  const handleSuccess = () => {
    // You can add success handling here (e.g., show toast, update UI)
    console.log('Donation successful!');
  };

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className={`
          inline-flex items-center justify-center gap-2 font-semibold rounded-xl
          transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2
          ${getVariantClasses()}
          ${getSizeClasses()}
          ${className}
        `}
      >
        {children || (
          <>
            <DollarLineIcon className="w-5 h-5" />
            Donate via M-Pesa
          </>
        )}
      </button>

      <SimpleDonationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSuccess}
      />
    </>
  );
};

export default SimpleDonationButton;
