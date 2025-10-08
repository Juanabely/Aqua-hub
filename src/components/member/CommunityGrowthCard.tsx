import { useState, useEffect } from "react";
import ComponentCard from "../common/ComponentCard";
import { UserIcon, ArrowUpIcon } from "../../icons";

interface CommunityStats {
  totalMembers: number;
  newMembersThisMonth: number;
  activeProjects: number;
  waterQualityScore: number;
  monthlyGrowthRate: number;
}

export default function CommunityGrowthCard() {
  const [stats, setStats] = useState<CommunityStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate API call - replace with actual API
    const fetchCommunityStats = async () => {
      try {
        // Mock data - replace with actual API call
        const mockStats: CommunityStats = {
          totalMembers: 847,
          newMembersThisMonth: 23,
          activeProjects: 5,
          waterQualityScore: 92,
          monthlyGrowthRate: 2.8
        };
        
        setTimeout(() => {
          setStats(mockStats);
          setIsLoading(false);
        }, 1000);
      } catch (error) {
        console.error("Failed to fetch community stats:", error);
        setIsLoading(false);
      }
    };

    fetchCommunityStats();
  }, []);

  if (isLoading) {
    return (
      <ComponentCard title="Community Growth">
        <div className="flex items-center justify-center h-32">
          <div className="text-gray-500">Loading community stats...</div>
        </div>
      </ComponentCard>
    );
  }

  if (!stats) {
    return (
      <ComponentCard title="Community Growth">
        <div className="flex items-center justify-center h-32 text-gray-500">
          <p>Unable to load community stats</p>
        </div>
      </ComponentCard>
    );
  }

  return (
    <ComponentCard title="Community Growth">
      <div className="space-y-4">
        {/* Main Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <UserIcon className="w-6 h-6 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {stats.totalMembers.toLocaleString()}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Total Members</div>
          </div>

          <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <ArrowUpIcon className="w-6 h-6 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              +{stats.newMembersThisMonth}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">New This Month</div>
          </div>
        </div>

        {/* Additional Stats */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Active Projects</span>
            <span className="font-semibold text-gray-900 dark:text-white">{stats.activeProjects}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Water Quality Score</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-900 dark:text-white">{stats.waterQualityScore}%</span>
              <div className="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                <div 
                  className="h-2 bg-green-500 rounded-full" 
                  style={{ width: `${stats.waterQualityScore}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Monthly Growth</span>
            <span className="font-semibold text-green-600 dark:text-green-400">
              +{stats.monthlyGrowthRate}%
            </span>
          </div>
        </div>

        {/* Growth Indicator */}
        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-gray-600 dark:text-gray-400">
              Community is growing steadily
            </span>
          </div>
        </div>
      </div>
    </ComponentCard>
  );
}
