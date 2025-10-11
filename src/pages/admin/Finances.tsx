import { useState, useEffect } from "react";
import ComponentCard from "../../components/common/ComponentCard";
import PageMeta from "../../components/common/PageMeta";
import { DollarLineIcon, AlertIcon, CheckCircleIcon } from "../../icons";
import adminService from "../../services/adminService";

interface FinancialData {
  totalRevenue: number;
  monthlyRevenue: number;
  pendingPayments: number;
  overduePayments: number;
  totalMembers: number;
  activeMembers: number;
}

interface PaymentRecord {
  _id: string;
  user : {
    _id: string;
    name: string;
    email: string;
  };
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
  category: 'monthly' | 'maintenance' | 'special';
}

export default function Finances() {
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [recentPayments, setRecentPayments] = useState<PaymentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate API call - replace with actual API
    const fetchFinancialData = async () => {
      
      const calculateTotalRevenue = (payments: PaymentRecord[]) => {
        return payments.reduce((total, payment) => total + payment.amount, 0);
      }
      try {
        const response = await adminService.getAllPayments();
        if (!response.success) {
          throw new Error(response.error || 'Failed to fetch financial data');
        }else{
          const financeData: FinancialData = {
            totalRevenue: calculateTotalRevenue(response.data.payments),
            monthlyRevenue: calculateTotalRevenue(response.data.payments.filter((p: PaymentRecord) => {
              const dueDate = new Date(p.dueDate);
              const now = new Date();
              return dueDate.getMonth() === now.getMonth() && dueDate.getFullYear() === now.getFullYear();
            })),
            pendingPayments: response.data.payments.filter((p: PaymentRecord) => p.status === 'pending').length,
            overduePayments: response.data.payments.filter((p: PaymentRecord) => p.status === 'overdue').length,
            totalMembers: response.data.totalMembers,
            activeMembers: response.data.activeMembers
          };
           setFinancialData(financeData);
          setRecentPayments(response.data.payments);
          setIsLoading(false);
        }
   
      } catch (error) {
        console.error("Failed to fetch financial data:", error);
        setIsLoading(false);
      }
    };

    fetchFinancialData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'overdue':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircleIcon className="w-4 h-4" />;
      case 'pending':
        return <DollarLineIcon className="w-4 h-4" />;
      case 'overdue':
        return <AlertIcon className="w-4 h-4" />;
      default:
        return <DollarLineIcon className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <>
        <PageMeta
          title="Finances | Aqua Reach Hub"
          description="Financial management and payment tracking for water project"
        />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-lg">Loading financial data...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageMeta
        title="Finances | Aqua Reach Hub"
        description="Financial management and payment tracking for water project"
      />
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Finances</h1>
          <div className="flex flex-col sm:flex-row gap-2">
            <button className="px-4 py-2 text-sm font-medium text-brand-600 bg-brand-50 rounded-lg hover:bg-brand-100 dark:bg-brand-900/20 dark:text-brand-400">
              Export Report
            </button>
            <button className="px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600 transition-colors">
              Add Payment
            </button>
          </div>
        </div>

        {/* Financial Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <ComponentCard title="Total Revenue">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                ${financialData?.totalRevenue.toLocaleString()}
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">All time revenue</p>
            </div>
          </ComponentCard>

          <ComponentCard title="Monthly Revenue">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                ${financialData?.monthlyRevenue.toLocaleString()}
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">This month</p>
            </div>
          </ComponentCard>

          <ComponentCard title="Pending Payments">
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">
                {financialData?.pendingPayments}
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Awaiting payment</p>
            </div>
          </ComponentCard>

          <ComponentCard title="Overdue Payments">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600 dark:text-red-400 mb-2">
                {financialData?.overduePayments}
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Past due date</p>
            </div>
          </ComponentCard>
        </div>

        {/* Recent Payments */}
        <ComponentCard title="Recent Payments">
          <div className="space-y-3">
            {recentPayments.map((payment) => (
              <div key={payment._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-brand-500 rounded-full flex items-center justify-center text-white font-medium text-sm">
                    {payment.user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{payment.user.name}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {payment.category.charAt(0).toUpperCase() + payment.category.slice(1)} Payment
                    </p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="text-left sm:text-right">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      ${payment.amount.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Due: {formatDate(payment.dueDate)}
                    </p>
                  </div>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(payment.status)}`}>
                    {getStatusIcon(payment.status)}
                    {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </ComponentCard>

        {/* Payment Collection Rate */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ComponentCard title="Collection Rate">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Active Members</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {financialData?.activeMembers}/{financialData?.totalMembers}
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ 
                    width: `${((financialData?.activeMembers || 0) / (financialData?.totalMembers || 1)) * 100}%` 
                  }}
                />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {(((financialData?.activeMembers || 0) / (financialData?.totalMembers || 1)) * 100).toFixed(1)}% collection rate
              </p>
            </div>
          </ComponentCard>

          <ComponentCard title="Quick Actions">
            <div className="space-y-3">
              <button className="w-full px-4 py-2 text-sm font-medium text-brand-600 bg-brand-50 rounded-lg hover:bg-brand-100 dark:bg-brand-900/20 dark:text-brand-400 transition-colors">
                Send Payment Reminders
              </button>
              <button className="w-full px-4 py-2 text-sm font-medium text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400 transition-colors">
                Generate Monthly Report
              </button>
              <button className="w-full px-4 py-2 text-sm font-medium text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400 transition-colors">
                View Payment History
              </button>
            </div>
          </ComponentCard>
        </div>
      </div>
    </>
  );
}
