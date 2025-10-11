import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router";
import NextEventCard from "../../components/member/NextEventCard";
import PendingPaymentsCard from "../../components/member/PendingPaymentsCard";
import CommunityGrowthCard from "../../components/member/CommunityGrowthCard";
import EcommerceMetrics from "../../components/ecommerce/EcommerceMetrics";
import MonthlySalesChart from "../../components/ecommerce/MonthlySalesChart";
import StatisticsChart from "../../components/ecommerce/StatisticsChart";
import MonthlyTarget from "../../components/ecommerce/MonthlyTarget";
import RecentOrders from "../../components/ecommerce/RecentOrders";
import DemographicCard from "../../components/ecommerce/DemographicCard";
import PageMeta from "../../components/common/PageMeta";
import ComponentCard from "../../components/common/ComponentCard";
import adminService from "../../services/adminService";
import { useEffect, useState } from "react";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isMember = user?.role === 'user' || user?.role === 'sponsor';

  const [recentTransactions, setRecentTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  type UsersStats = {
    total?: number;
    [key: string]: any;
  };
  const [users, setUsers] = useState<UsersStats>({});
  const [payments, setPayments] = useState({});

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const statsResponse = await adminService.getAllStats();
      if (statsResponse.success) {
        // Handle stats data if needed
        setRecentTransactions(statsResponse.data.recentPayments || []);
        setUsers(statsResponse.data.users || {});
        setPayments(statsResponse.data.payments || {});
      }
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      console.error('Error fetching stats:', error);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <>
      <PageMeta
        title={`${isMember ? 'Member' : 'Admin'} Dashboard | Aqua Reach Hub`}
        description={`${isMember ? 'Member' : 'Admin'} dashboard for Aqua Reach Hub water project management`}
      />
      
      {isMember ? (
        // Member Dashboard
        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-12">
          {/* Welcome Card */}
          <div className="md:col-span-2 lg:col-span-12">
            <ComponentCard title={`Welcome back, ${user?.name?.split(' ')[0] || 'Member'}!`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <p className="text-gray-600 dark:text-gray-400 mb-3 text-sm sm:text-base">
                    Stay updated with your water project community
                  </p>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs sm:text-sm">
                    <span className="text-green-600 dark:text-green-400">
                      ● Water Status: Connected
                    </span>
                    <span className="text-blue-600 dark:text-blue-400">
                      Account: Active
                    </span>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-1">Your Role</p>
                  <span className="inline-block px-2 sm:px-3 py-1 text-xs sm:text-sm font-medium bg-brand-100 text-brand-700 rounded-full dark:bg-brand-900 dark:text-brand-300">
                    {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
                  </span>
                </div>
              </div>
            </ComponentCard>
          </div>

          {/* Next Event & Pending Payments */}
          <div className="md:col-span-1 lg:col-span-6">
            <NextEventCard />
          </div>
          <div className="md:col-span-1 lg:col-span-6">
            <PendingPaymentsCard />
          </div>

          {/* Community Growth */}
          <div className="md:col-span-2 lg:col-span-8">
            <CommunityGrowthCard />
          </div>

          {/* Quick Actions */}
          <div className="md:col-span-2 lg:col-span-4">
            <ComponentCard title="Quick Actions">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <button 
                  onClick={() => navigate('/transactions')}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-medium text-brand-600 bg-brand-50 rounded-lg hover:bg-brand-100 dark:bg-brand-900/20 dark:text-brand-400 dark:hover:bg-brand-900/30 transition-colors"
                >
                  View Transactions
                </button>
                <button 
                  onClick={() => navigate('/profile')}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-medium text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
                >
                  Update Profile
                </button>
                <button 
                  onClick={() => navigate('/announcements')}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-medium text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
                >
                  View Announcements
                </button>
              </div>
            </ComponentCard>
          </div>
        </div>
      ) : (
        // Admin Dashboard
       isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="loader ease-linear rounded-full border-8 border-t-8 border-gray-200 h-16 w-16"></div>
        </div>
       ) : (
         <div className="grid grid-cols-12 gap-4 md:gap-6">
          {/* Admin Welcome Card */}
          <div className="col-span-12">
            <ComponentCard title={`Admin Dashboard - Welcome ${user?.name?.split(' ')[0] || 'Admin'}!`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <p className="text-gray-600 dark:text-gray-400 mb-3">
                    Manage your water project community and monitor system performance
                  </p>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm">
                    <span className="text-green-600 dark:text-green-400">
                      ● System Status: Operational
                    </span>
                    <span className="text-blue-600 dark:text-blue-400">
                      Total Registered Members: {users.total  || 0}
                    </span>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Access Level</p>
                  <span className="inline-block px-3 py-1 text-sm font-medium bg-purple-100 text-purple-700 rounded-full dark:bg-purple-900 dark:text-purple-300">
                    Administrator
                  </span>
                </div>
              </div>
            </ComponentCard>
          </div>

          {/* Quick Overview */}
          <div className="col-span-12">
            <ComponentCard title="System Overview">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">Operational</div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">System Status</p>
                </div>
               
                <div>
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">1 : Kapkisengin</div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Active Projects</p>
                </div>
              </div>
            </ComponentCard>
          </div>

          {/* Admin Analytics */}
          <div className="col-span-12 space-y-6 xl:col-span-7">
            <EcommerceMetrics users={users}  />
            <MonthlySalesChart recentPayments={recentTransactions} />

          </div>

          <div className="col-span-12 xl:col-span-5">
            <MonthlyTarget payments={payments} />
          </div>

          

          <div className="col-span-12 xl:col-span-5">
            <DemographicCard />
          </div>

          <div className="col-span-12 xl:col-span-7">
            <RecentOrders recentPayments={recentTransactions} />
          </div>
        </div>
       )
      )}
    </>
  );
}
