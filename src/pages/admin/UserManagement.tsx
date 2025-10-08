import { useState } from "react";
import MemberManagement from "../../components/admin/MemberManagement";
import PageMeta from "../../components/common/PageMeta";
import ComponentCard from "../../components/common/ComponentCard";

export default function UserManagement() {
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  return (
    <>
      <PageMeta
        title="User Management | Aqua Reach Hub"
        description="Manage water project community members and their status"
      />
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h1>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => setViewMode('cards')}
                className={`flex-1 px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Cards
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`flex-1 px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Table
              </button>
            </div>
            <button className="px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600 transition-colors">
              Add New Member
            </button>
          </div>
        </div>

        {/* User Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <ComponentCard title="Total Members">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">847</div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Registered users</p>
            </div>
          </ComponentCard>

          <ComponentCard title="Active Members">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">823</div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Currently active</p>
            </div>
          </ComponentCard>

          <ComponentCard title="Inactive Members">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600 dark:text-red-400 mb-2">24</div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Need attention</p>
            </div>
          </ComponentCard>

          <ComponentCard title="Pending Members">
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">15</div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Awaiting approval</p>
            </div>
          </ComponentCard>
        </div>
        
        <MemberManagement viewMode={viewMode} />
      </div>
    </>
  );
}
