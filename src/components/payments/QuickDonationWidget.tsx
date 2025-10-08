import React, { useState } from 'react';
import { HeartIcon, UserGroupIcon, DropletIcon } from '@heroicons/react/24/solid';
import DonationButton from './DonationButton';

interface QuickDonationWidgetProps {
  className?: string;
  onSuccess?: (transaction: any) => void;
  onError?: (error: string) => void;
}

const QuickDonationWidget: React.FC<QuickDonationWidgetProps> = ({
  className = '',
  onSuccess,
  onError
}) => {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');

  const presetAmounts = [
    { amount: 50, label: 'KES 50', description: '1 day of clean water' },
    { amount: 100, label: 'KES 100', description: '2 days of clean water' },
    { amount: 500, label: 'KES 500', description: '1 week of clean water' },
    { amount: 1000, label: 'KES 1,000', description: '2 weeks of clean water' },
    { amount: 2500, label: 'KES 2,500', description: '1 month of clean water' },
    { amount: 5000, label: 'KES 5,000', description: '2 months of clean water' },
  ];

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomAmount(value);
    if (value) {
      setSelectedAmount(parseInt(value) || null);
    } else {
      setSelectedAmount(null);
    }
  };

  const getAmountDescription = (amount: number) => {
    if (amount >= 5000) return 'Major impact on community water access';
    if (amount >= 2500) return 'Significant contribution to water projects';
    if (amount >= 1000) return 'Meaningful support for clean water';
    if (amount >= 500) return 'Great help for water initiatives';
    if (amount >= 100) return 'Important contribution to the cause';
    return 'Every donation makes a difference';
  };

  return (
    <div className={`bg-white rounded-2xl shadow-lg border border-gray-100 p-6 ${className}`}>
      {/* Header */}
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <DropletIcon className="w-8 h-8 text-blue-600" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Support Clean Water</h3>
        <p className="text-gray-600">
          Your donation helps provide clean water access to communities in need
        </p>
      </div>

      {/* Preset Amounts */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {presetAmounts.map((preset) => (
          <button
            key={preset.amount}
            onClick={() => handleAmountSelect(preset.amount)}
            className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
              selectedAmount === preset.amount
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            <div className="font-semibold text-gray-900">{preset.label}</div>
            <div className="text-xs text-gray-500 mt-1">{preset.description}</div>
          </button>
        ))}
      </div>

      {/* Custom Amount */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Custom Amount (KES)
        </label>
        <input
          type="number"
          value={customAmount}
          onChange={handleCustomAmountChange}
          placeholder="Enter amount..."
          min="1"
          max="70000"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Selected Amount Display */}
      {selectedAmount && (
        <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-3">
            <HeartIcon className="w-6 h-6 text-red-500" />
            <div>
              <div className="font-semibold text-gray-900">
                KES {selectedAmount.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">
                {getAmountDescription(selectedAmount)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Donation Button */}
      <DonationButton
        amount={selectedAmount || 100}
        description="AquaHub Clean Water Project"
        category="donation"
        variant="primary"
        size="lg"
        fullWidth
        onSuccess={onSuccess}
        onError={onError}
        className={!selectedAmount ? 'opacity-50 cursor-not-allowed' : ''}
      >
        <HeartIcon className="w-5 h-5" />
        {selectedAmount 
          ? `Donate KES ${selectedAmount.toLocaleString()}`
          : 'Select Amount to Donate'
        }
      </DonationButton>

      {/* Impact Stats */}
      <div className="mt-6 pt-6 border-t border-gray-100">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">2,847</div>
            <div className="text-xs text-gray-500">People Helped</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">15</div>
            <div className="text-xs text-gray-500">Communities</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-600">98%</div>
            <div className="text-xs text-gray-500">Success Rate</div>
          </div>
        </div>
      </div>

      {/* Security Notice */}
      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">
          🔒 Secure payments powered by M-Pesa
        </p>
      </div>
    </div>
  );
};

export default QuickDonationWidget;
