import { useState, useEffect } from "react";
import ComponentCard from "../common/ComponentCard";
import { UserIcon, CheckCircleIcon, AlertIcon, InfoIcon } from "../../icons";

interface Member {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'sponsor' | 'admin';
  connectionStatus: 'active' | 'inactive' | 'pending';
  waterReachStatus: 'connected' | 'disconnected' | 'maintenance' | 'pending';
  joinDate: string;
  lastPayment: string;
  monthlyContribution: number;
  location: string;
}

interface Props {
  viewMode?: 'cards' | 'table';
}

export default function MemberManagement({ viewMode = 'cards' }: Props) {
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'pending'>('all');

  useEffect(() => {
    // Simulate API call - replace with actual API
    const fetchMembers = async () => {
      try {
        // Mock data - replace with actual API call
        const mockMembers: Member[] = [
          {
            id: "1",
            name: "John Doe",
            email: "john.doe@example.com",
            role: "user",
            connectionStatus: "active",
            waterReachStatus: "connected",
            joinDate: "2024-01-15",
            lastPayment: "2024-12-01",
            monthlyContribution: 25.00,
            location: "Block A, House 12"
          },
          {
            id: "2",
            name: "Jane Smith",
            email: "jane.smith@example.com",
            role: "sponsor",
            connectionStatus: "active",
            waterReachStatus: "connected",
            joinDate: "2024-02-20",
            lastPayment: "2024-12-01",
            monthlyContribution: 50.00,
            location: "Block B, House 8"
          },
          {
            id: "3",
            name: "Mike Johnson",
            email: "mike.johnson@example.com",
            role: "user",
            connectionStatus: "inactive",
            waterReachStatus: "maintenance",
            joinDate: "2024-03-10",
            lastPayment: "2024-11-01",
            monthlyContribution: 25.00,
            location: "Block C, House 5"
          },
          {
            id: "4",
            name: "Sarah Wilson",
            email: "sarah.wilson@example.com",
            role: "user",
            connectionStatus: "pending",
            waterReachStatus: "pending",
            joinDate: "2024-12-01",
            lastPayment: "2024-12-01",
            monthlyContribution: 25.00,
            location: "Block A, House 20"
          }
        ];
        
        setTimeout(() => {
          setMembers(mockMembers);
          setIsLoading(false);
        }, 1000);
      } catch (error) {
        console.error("Failed to fetch members:", error);
        setIsLoading(false);
      }
    };

    fetchMembers();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'connected':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'inactive':
      case 'disconnected':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'maintenance':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
      case 'connected':
        return <CheckCircleIcon className="w-4 h-4" />;
      case 'inactive':
      case 'disconnected':
        return <AlertIcon className="w-4 h-4" />;
      case 'pending':
        return <InfoIcon className="w-4 h-4" />;
      case 'maintenance':
        return <AlertIcon className="w-4 h-4" />;
      default:
        return <InfoIcon className="w-4 h-4" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'sponsor':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'user':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const filteredMembers = filterStatus === 'all' 
    ? members 
    : members.filter(member => member.connectionStatus === filterStatus);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <ComponentCard title="Member Management">
        <div className="flex items-center justify-center h-32">
          <div className="text-gray-500">Loading members...</div>
        </div>
      </ComponentCard>
    );
  }

  return (
    <ComponentCard title="Member Management">
      <div className="space-y-4">
        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
              filterStatus === 'all'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            All ({members.length})
          </button>
          <button
            onClick={() => setFilterStatus('active')}
            className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
              filterStatus === 'active'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            Active ({members.filter(m => m.connectionStatus === 'active').length})
          </button>
          <button
            onClick={() => setFilterStatus('inactive')}
            className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
              filterStatus === 'inactive'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            Inactive ({members.filter(m => m.connectionStatus === 'inactive').length})
          </button>
          <button
            onClick={() => setFilterStatus('pending')}
            className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
              filterStatus === 'pending'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            Pending ({members.filter(m => m.connectionStatus === 'pending').length})
          </button>
        </div>

        {/* Members List */}
        {viewMode === 'cards' ? (
          <div className="space-y-3">
            {filteredMembers.map((member) => (
              <div key={member.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-500 rounded-full flex items-center justify-center text-white font-medium">
                      {member.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-gray-900 dark:text-white">{member.name}</h4>
                        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(member.connectionStatus)}`}>
                          {getStatusIcon(member.connectionStatus)}
                          {member.connectionStatus.charAt(0).toUpperCase() + member.connectionStatus.slice(1)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getRoleColor(member.role)}`}>
                      <UserIcon className="w-3 h-3" />
                      {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Water Reach:</span>
                    <div className={`inline-flex items-center gap-1 px-2 py-1 mt-1 text-xs font-medium rounded-full ${getStatusColor(member.waterReachStatus)}`}>
                      {getStatusIcon(member.waterReachStatus)}
                      {member.waterReachStatus.charAt(0).toUpperCase() + member.waterReachStatus.slice(1)}
                    </div>
                  </div>

                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Monthly Contribution:</span>
                    <p className="font-medium text-gray-900 dark:text-white">${member.monthlyContribution.toFixed(2)}</p>
                  </div>

                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Location:</span>
                    <p className="font-medium text-gray-900 dark:text-white">{member.location}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Joined: {formatDate(member.joinDate)} • Last Payment: {formatDate(member.lastPayment)}
                  </div>
                  <div className="flex gap-2">
                    <button className="px-3 py-1 text-xs font-medium text-brand-600 bg-brand-50 rounded hover:bg-brand-100 dark:bg-brand-900/20 dark:text-brand-400">
                      Edit
                    </button>
                    <button className="px-3 py-1 text-xs font-medium text-gray-600 bg-gray-50 rounded hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400">
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Table View */
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-200 dark:border-gray-700 rounded-lg">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Member
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Water Reach
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Contribution
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-brand-500 rounded-full flex items-center justify-center text-white font-medium text-xs">
                          {member.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">{member.name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">{member.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(member.connectionStatus)}`}>
                        {getStatusIcon(member.connectionStatus)}
                        {member.connectionStatus.charAt(0).toUpperCase() + member.connectionStatus.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(member.waterReachStatus)}`}>
                        {getStatusIcon(member.waterReachStatus)}
                        {member.waterReachStatus.charAt(0).toUpperCase() + member.waterReachStatus.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getRoleColor(member.role)}`}>
                        <UserIcon className="w-3 h-3" />
                        {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      ${member.monthlyContribution.toFixed(2)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {member.location}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <button className="px-2 py-1 text-xs font-medium text-brand-600 bg-brand-50 rounded hover:bg-brand-100 dark:bg-brand-900/20 dark:text-brand-400">
                          Edit
                        </button>
                        <button className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-50 rounded hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400">
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filteredMembers.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No members found for the selected filter.
          </div>
        )}
      </div>
    </ComponentCard>
  );
}
