import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import ComponentCard from "../components/common/ComponentCard";
import Button from "../components/ui/button/Button";
import { UserIcon } from "../icons";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  connectionStatus: string;
  isActive: boolean;
  totalContributions: number;
  monthlyContribution: number;
}

export default function AdminUsers() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeactivateUser = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/deactivate`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        setUsers(prev => prev.map(u =>
          u.id === userId ? { ...u, isActive: false } : u
        ));
      }
    } catch (error) {
      console.error('Error deactivating user:', error);
    }
  };

  const handleActivateUser = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/activate`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        setUsers(prev => prev.map(u =>
          u.id === userId ? { ...u, isActive: true } : u
        ));
      }
    } catch (error) {
      console.error('Error activating user:', error);
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (user?.role !== 'admin') {
    return <div>Access denied. Admin privileges required.</div>;
  }

  if (isLoading) {
    return <div>Loading users...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h1>
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-brand-500 focus:border-brand-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <ComponentCard title="Total Users">
          <div className="text-3xl font-bold text-brand-600 text-center">{users.length}</div>
        </ComponentCard>
        <ComponentCard title="Active Users">
          <div className="text-3xl font-bold text-green-600 text-center">
            {users.filter(u => u.isActive).length}
          </div>
        </ComponentCard>
        <ComponentCard title="Total Contributions">
          <div className="text-3xl font-bold text-blue-600 text-center">
            ${users.reduce((sum, u) => sum + u.totalContributions, 0).toFixed(2)}
          </div>
        </ComponentCard>
      </div>

      <ComponentCard title="All Users">
        <div className="space-y-4">
          {filteredUsers.map((user) => (
            <div key={user.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg dark:border-gray-700">
              <div className="flex items-center gap-3">
                <UserIcon className="w-8 h-8 text-gray-400" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">{user.name}</div>
                  <div className="text-sm text-gray-500">{user.email}</div>
                  <div className="text-sm text-gray-500">Role: {user.role} | Status: {user.connectionStatus}</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm text-gray-600">Monthly: ${user.monthlyContribution}</div>
                  <div className="text-sm text-gray-600">Total: ${user.totalContributions.toFixed(2)}</div>
                </div>

                <Button
                  onClick={() => user.isActive ? handleDeactivateUser(user.id) : handleActivateUser(user.id)}
                  variant={user.isActive ? "outline" : "primary"}
                  size="sm"
                >
                  {user.isActive ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </ComponentCard>
    </div>
  );
}
