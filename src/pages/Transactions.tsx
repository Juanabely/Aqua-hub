import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import ComponentCard from "../components/common/ComponentCard";
import Button from "../components/ui/button/Button";
import { DollarLineIcon, ArrowRightIcon } from "../icons";
import SimpleDonationModal from "../components/payments/SimpleDonationModal";

interface Transaction {
  _id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'success' | 'succeeded' | 'failed' | 'cancelled' | 'timeout';
  createdAt: string;
  // Optional fields that might be available
  paymentMethod?: string;
  phoneNumber?: string;
  mpesaReceiptNumber?: string;
  description?: string;
  updatedAt?: string;
  canRetry?: boolean;
}

interface PaymentStats {
  totalContributions: number;
  paymentCount: number;
  lastPaymentDate: string | null;
  monthlyContribution: number;
  successfulPayments: number;
  failedPayments: number;
  pendingPayments: number;
}

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<PaymentStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [retryingTransaction, setRetryingTransaction] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const fetchTransactionData = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

      // Fetch user payments (permanent records)
      const transactionsResponse = await fetch(`${API_BASE}/payments/history?page=${currentPage}&limit=10`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (transactionsResponse.ok) {
        const transactionsData = await transactionsResponse.json();
        const newTransactions = transactionsData.payments || [];
        
        if (currentPage === 1) {
          setTransactions(newTransactions);
        } else {
          setTransactions(prev => [...prev, ...newTransactions]);
        }
        
        setHasMore(transactionsData.pagination.page < transactionsData.pagination.pages);
      }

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
    } catch (error) {
      console.error('Error fetching transaction data:', error);
      toast.error('Failed to load transaction data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchTransactionData();
  }, [fetchTransactionData]);

  // Auto-refresh every 30 seconds to catch payment updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Only auto-refresh if there are pending transactions
      const hasPendingTransactions = transactions.some(t => t.status === 'pending');
      if (hasPendingTransactions) {
        console.log('Auto-refreshing transactions for pending payments...');
        fetchTransactionData(true);
      }
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [transactions, fetchTransactionData]);

  const handleRefresh = () => {
    setCurrentPage(1);
    fetchTransactionData(true);
  };

  const handleLoadMore = () => {
    setCurrentPage(prev => prev + 1);
  };

  const handleRetryPayment = async (transaction: Transaction) => {
    setRetryingTransaction(transaction._id);
    try {
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${API_BASE}/mpesa/stk-push`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          phoneNumber: transaction.phoneNumber,
          amount: transaction.amount,
          description: transaction.description || 'AquaHub Water Project Donation',
          category: 'donation'
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success('Payment retry initiated! Check your phone for M-Pesa prompt.');
        fetchTransactionData(true);
      } else {
        toast.error(result.error || 'Failed to retry payment');
      }
    } catch (error) {
      console.error('Error retrying payment:', error);
    } finally {
      setRetryingTransaction(null);
    }
  };

  const canRetryTransaction = (transaction: Transaction) => {
    // Allow retry for failed transactions, especially timeouts
    return ['failed', 'timeout', 'cancelled'].includes(transaction.status) && 
           transaction.paymentMethod === 'mpesa';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <div className="w-2 h-2 bg-green-500 rounded-full"></div>;
      case 'pending':
        return <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>;
      case 'failed':
      case 'timeout':
      case 'cancelled':
        return <div className="w-2 h-2 bg-red-500 rounded-full"></div>;
      default:
        return <div className="w-2 h-2 bg-gray-400 rounded-full"></div>;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'failed':
      case 'timeout':
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const formatAmount = (amount: number, currency = 'KES') => {
    // Convert from cents to actual currency value
    const actualAmount = amount / 100;
    
    if (currency === 'KES') {
      return `KES ${actualAmount.toLocaleString()}`;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(actualAmount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPhoneNumber = (phoneNumber?: string) => {
    if (!phoneNumber) return '';
    if (phoneNumber.startsWith('254')) {
      return '0' + phoneNumber.substring(3);
    }
    return phoneNumber;
  };

  if (isLoading && transactions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-lg text-gray-600">Loading transactions...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Transactions</h1>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            variant="outline"
            className="flex items-center justify-center gap-2 text-sm"
          >
            <ArrowRightIcon className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            onClick={() => setShowDonationModal(true)}
            className="flex items-center justify-center gap-2 text-sm"
          >
            <DollarLineIcon className="w-4 h-4" />
            New Donation
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Payment Statistics */}
        <ComponentCard title="Payment Statistics" className="lg:col-span-2">
          {stats ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              <div className="text-center p-3 sm:p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="text-lg sm:text-2xl font-bold text-green-600">
                  {formatAmount(stats.totalContributions, 'KES')}
                </div>
                <div className="text-xs sm:text-sm text-green-700">Total Contributions</div>
              </div>

              <div className="text-center p-3 sm:p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-lg sm:text-2xl font-bold text-blue-600">{stats.paymentCount}</div>
                <div className="text-xs sm:text-sm text-blue-700">Total Payments</div>
              </div>

              <div className="text-center p-3 sm:p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                <div className="text-lg sm:text-2xl font-bold text-emerald-600">{stats.successfulPayments || 0}</div>
                <div className="text-xs sm:text-sm text-emerald-700">Successful</div>
              </div>

              <div className="text-center p-3 sm:p-4 bg-red-50 rounded-lg border border-red-200">
                <div className="text-lg sm:text-2xl font-bold text-red-600">{stats.failedPayments || 0}</div>
                <div className="text-xs sm:text-sm text-red-700">Failed</div>
              </div>
            </div>
          ) : (
            <div className="animate-pulse">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-16 sm:h-20 bg-gray-200 rounded-lg"></div>
                ))}
              </div>
            </div>
          )}
        </ComponentCard>

        {/* Quick Actions */}
        <ComponentCard title="Quick Actions">
          <div className="space-y-3">
            <Button
              onClick={() => setShowDonationModal(true)}
              className="w-full flex items-center justify-center gap-2 text-sm"
            >
              <DollarLineIcon className="w-4 h-4" />
              Make Donation
            </Button>
            
            <div className="text-center text-xs sm:text-sm text-gray-500">
              Support clean water projects with M-Pesa
            </div>
          </div>
        </ComponentCard>
      </div>

      {/* Transaction History */}
      <ComponentCard title="Transaction History">
        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <DollarLineIcon className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions yet</h3>
            <p className="text-gray-500 mb-6">
              Start making a difference by donating to clean water projects
            </p>
            <Button
              onClick={() => setShowDonationModal(true)}
              className="flex items-center gap-2"
            >
              <DollarLineIcon className="w-4 h-4" />
              Make Your First Donation
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div
                key={transaction._id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  {getStatusIcon(transaction.status)}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <div className="font-semibold text-gray-900">
                        {formatAmount(transaction.amount, transaction.currency)}
                      </div>
                      <span className={`
                        px-2 py-1 text-xs font-medium rounded-full border
                        ${getStatusColor(transaction.status)}
                      `}>
                        {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-600">
                      {transaction.description || `${transaction.paymentMethod || 'Payment'} Transaction`}
                    </div>
                    
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span>{formatDate(transaction.createdAt)}</span>
                      {transaction.phoneNumber && (
                        <span>📱 {formatPhoneNumber(transaction.phoneNumber)}</span>
                      )}
                      {transaction.mpesaReceiptNumber && (
                        <span className="font-mono">#{transaction.mpesaReceiptNumber}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {canRetryTransaction(transaction) && (
                    <Button
                      onClick={() => handleRetryPayment(transaction)}
                      disabled={retryingTransaction === transaction._id}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      {retryingTransaction === transaction._id ? (
                        <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <ArrowRightIcon className="w-3 h-3" />
                      )}
                      Retry
                    </Button>
                  )}
                </div>
              </div>
            ))}

            {hasMore && (
              <div className="text-center pt-4">
                <Button
                  onClick={handleLoadMore}
                  variant="outline"
                  disabled={isLoading}
                  className="flex items-center gap-2"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'Load More'
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </ComponentCard>

      {/* M-Pesa Donation Modal */}
      <SimpleDonationModal
        isOpen={showDonationModal}
        onClose={() => setShowDonationModal(false)}
        onSuccess={() => {
          setShowDonationModal(false);
          toast.success('Donation successful! Thank you for your contribution.');
          handleRefresh();
        }}
      />
    </div>
  );
}
