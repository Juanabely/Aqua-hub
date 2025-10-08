import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import ComponentCard from "../common/ComponentCard";
import { DollarLineIcon, AlertIcon } from "../../icons";
import SimpleDonationModal from "../payments/SimpleDonationModal";

interface Transaction {
  _id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'success' | 'failed' | 'cancelled' | 'timeout';
  description: string;
  createdAt: string;
}

interface PaymentStats {
  totalContributions: number;
  paymentCount: number;
  pendingPayments: number;
  failedPayments: number;
}

export default function PendingPaymentsCard() {
  const [stats, setStats] = useState<PaymentStats | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDonationModal, setShowDonationModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPaymentData();
  }, []);

  // Auto-refresh every 30 seconds to catch payment updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Only auto-refresh if there are pending transactions
      const hasPendingTransactions = recentTransactions.some(t => t.status === 'pending');
      if (hasPendingTransactions) {
        console.log('Auto-refreshing payment data for pending payments...');
        fetchPaymentData();
      }
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [recentTransactions]);

  const fetchPaymentData = async () => {
    try {
      setIsLoading(true);
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

      // Fetch payment stats
      const statsResponse = await fetch(`${API_BASE}/payments/stats`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }

      // Fetch recent transactions (latest 2 for dashboard overview)
      const transactionsResponse = await fetch(`${API_BASE}/payments/history?page=1&limit=2`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (transactionsResponse.ok) {
        const transactionsData = await transactionsResponse.json();
        setRecentTransactions(transactionsData.payments || []);
      }
    } catch (error) {
      console.error("Failed to fetch payment data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'failed':
      case 'timeout':
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'success':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-KE', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAmount = (amount: number, currency = 'KES') => {
    if (currency === 'KES') {
      return `KES ${amount.toLocaleString()}`;
    }
    return `${currency} ${amount.toLocaleString()}`;
  };

  const handlePayNow = () => {
    setShowDonationModal(true);
  };

  const handleViewTransactions = () => {
    navigate('/transactions');
  };

  if (isLoading) {
    return (
      <ComponentCard title="Payment Overview">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </ComponentCard>
    );
  }

  const hasTransactions = recentTransactions.length > 0;
  const pendingCount = stats?.pendingPayments || 0;
  const failedCount = stats?.failedPayments || 0;

  return (
    <>
      <ComponentCard title="Payment Overview">
        {hasTransactions ? (
          <div className="space-y-4">
            {/* Stats Summary */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg text-center">
                <div className="text-lg font-bold text-green-600 dark:text-green-400">
                  {formatAmount(stats?.totalContributions || 0)}
                </div>
                <div className="text-xs text-green-700 dark:text-green-300">Total Contributed</div>
              </div>
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center">
                <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                  {stats?.paymentCount || 0}
                </div>
                <div className="text-xs text-blue-700 dark:text-blue-300">Total Payments</div>
              </div>
            </div>

            {/* Pending/Failed Alerts */}
            {(pendingCount > 0 || failedCount > 0) && (
              <div className="space-y-2">
                {pendingCount > 0 && (
                  <div className="flex items-center gap-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                    <AlertIcon className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm text-yellow-800 dark:text-yellow-300">
                      {pendingCount} pending payment{pendingCount > 1 ? 's' : ''}
                    </span>
                  </div>
                )}
                {failedCount > 0 && (
                  <div className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <AlertIcon className="w-4 h-4 text-red-600" />
                    <span className="text-sm text-red-800 dark:text-red-300">
                      {failedCount} failed payment{failedCount > 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Recent Transactions */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Recent Transactions</h4>
              {recentTransactions.slice(0, 2).map((transaction) => (
                <div key={transaction._id} className="flex items-center justify-between p-2 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {formatAmount(transaction.amount, transaction.currency)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(transaction.createdAt)}
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(transaction.status)}`}>
                    {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
              <button 
                onClick={handlePayNow}
                className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
              >
                Donate Now
              </button>
              <button 
                onClick={handleViewTransactions}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
              >
                View All
              </button>
            </div>
          </div>
        ) : (
          // Empty State
          <div className="flex flex-col items-center justify-center h-40 text-center">
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
              <DollarLineIcon className="w-6 h-6 text-gray-400" />
            </div>
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">No payments yet</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Start contributing to clean water projects
            </p>
            <button 
              onClick={handlePayNow}
              className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
            >
              Make Your First Donation
            </button>
          </div>
        )}
      </ComponentCard>

      {/* Donation Modal */}
      <SimpleDonationModal
        isOpen={showDonationModal}
        onClose={() => setShowDonationModal(false)}
        onSuccess={() => {
          setShowDonationModal(false);
          fetchPaymentData(); // Refresh data after successful payment
        }}
      />
    </>
  );
}
