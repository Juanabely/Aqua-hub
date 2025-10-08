import { useState, useEffect } from "react";
import ComponentCard from "../../components/common/ComponentCard";
import PageMeta from "../../components/common/PageMeta";
import { PlusIcon, UserIcon, TimeIcon } from "../../icons";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-hot-toast";

interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'updates' | 'maintenance' | 'achievements' | 'general';
  priority: 'low' | 'medium' | 'high';
  author: string;
  createdAt: string;
  isPublished: boolean;
}

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'updates' | 'maintenance' | 'achievements' | 'general'>('all');
  const { user } = useAuth();

  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    content: '',
    category: 'general' as 'updates' | 'maintenance' | 'achievements' | 'general',
    priority: 'medium' as 'low' | 'medium' | 'high'
  });

  useEffect(() => {
    // Simulate API call - replace with actual API
    const fetchAnnouncements = async () => {
      try {
        // Mock data - replace with actual API call
        const mockAnnouncements: Announcement[] = [
          {
            id: "1",
            title: "Water System Maintenance Scheduled",
            content: "We will be conducting routine maintenance on the water pumps this Saturday from 9 AM to 2 PM. Water service may be temporarily interrupted.",
            category: "maintenance",
            priority: "high",
            author: "Admin Team",
            createdAt: "2025-01-08T10:00:00Z",
            isPublished: true
          },
          {
            id: "2",
            title: "New Water Quality Test Results",
            content: "Great news! Our latest water quality tests show excellent results with 98% purity rating. All safety standards exceeded.",
            category: "updates",
            priority: "medium",
            author: "Water Quality Team",
            createdAt: "2025-01-07T14:30:00Z",
            isPublished: true
          },
          {
            id: "3",
            title: "Community Achievement: 1000 Members!",
            content: "We're excited to announce that our water project community has reached 1000 active members! Thank you for your continued support.",
            category: "achievements",
            priority: "medium",
            author: "Community Manager",
            createdAt: "2025-01-06T16:45:00Z",
            isPublished: true
          }
        ];
        
        setTimeout(() => {
          setAnnouncements(mockAnnouncements);
          setIsLoading(false);
        }, 1000);
      } catch (error) {
        console.error("Failed to fetch announcements:", error);
        setIsLoading(false);
      }
    };

    fetchAnnouncements();
  }, []);

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newAnnouncement.title.trim() || !newAnnouncement.content.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      // Simulate API call - replace with actual API
      const announcement: Announcement = {
        id: Date.now().toString(),
        title: newAnnouncement.title.trim(),
        content: newAnnouncement.content.trim(),
        category: newAnnouncement.category,
        priority: newAnnouncement.priority,
        author: user?.name || "Admin",
        createdAt: new Date().toISOString(),
        isPublished: true
      };

      setAnnouncements(prev => [announcement, ...prev]);
      setNewAnnouncement({
        title: '',
        content: '',
        category: 'general',
        priority: 'medium'
      });
      setShowAddForm(false);
      toast.success("Announcement created successfully!");
    } catch (error) {
      console.error("Failed to create announcement:", error);
      toast.error("Failed to create announcement");
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'maintenance':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'updates':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'achievements':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'general':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredAnnouncements = selectedCategory === 'all' 
    ? announcements 
    : announcements.filter(announcement => announcement.category === selectedCategory);

  if (isLoading) {
    return (
      <>
        <PageMeta
          title="Announcements Management | Aqua Reach Hub"
          description="Create and manage community announcements"
        />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-lg">Loading announcements...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageMeta
        title="Announcements Management | Aqua Reach Hub"
        description="Create and manage community announcements"
      />
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Announcements</h1>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600 transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            Add Announcement
          </button>
        </div>

        {/* Add Announcement Form */}
        {showAddForm && (
          <ComponentCard title="Create New Announcement">
            <form onSubmit={handleAddAnnouncement} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={newAnnouncement.title}
                  onChange={(e) => setNewAnnouncement(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                  placeholder="Enter announcement title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Content *
                </label>
                <textarea
                  value={newAnnouncement.content}
                  onChange={(e) => setNewAnnouncement(prev => ({ ...prev, content: e.target.value }))}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                  placeholder="Enter announcement content"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    value={newAnnouncement.category}
                    onChange={(e) => setNewAnnouncement(prev => ({ ...prev, category: e.target.value as 'updates' | 'maintenance' | 'achievements' | 'general' }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                  >
                    <option value="general">General</option>
                    <option value="updates">Updates</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="achievements">Achievements</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Priority
                  </label>
                  <select
                    value={newAnnouncement.priority}
                    onChange={(e) => setNewAnnouncement(prev => ({ ...prev, priority: e.target.value as 'low' | 'medium' | 'high' }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600 transition-colors"
                >
                  Create Announcement
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </ComponentCard>
        )}

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
              selectedCategory === 'all'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            All ({announcements.length})
          </button>
          <button
            onClick={() => setSelectedCategory('updates')}
            className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
              selectedCategory === 'updates'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            Updates ({announcements.filter(a => a.category === 'updates').length})
          </button>
          <button
            onClick={() => setSelectedCategory('maintenance')}
            className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
              selectedCategory === 'maintenance'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            Maintenance ({announcements.filter(a => a.category === 'maintenance').length})
          </button>
          <button
            onClick={() => setSelectedCategory('achievements')}
            className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
              selectedCategory === 'achievements'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            Achievements ({announcements.filter(a => a.category === 'achievements').length})
          </button>
        </div>

        {/* Announcements List */}
        <div className="space-y-4">
          {filteredAnnouncements.map((announcement) => (
            <ComponentCard key={announcement.id} title={announcement.title}>
              <div className="space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(announcement.category)}`}>
                    {announcement.category.charAt(0).toUpperCase() + announcement.category.slice(1)}
                  </span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(announcement.priority)}`}>
                    {announcement.priority.toUpperCase()} Priority
                  </span>
                </div>

                <p className="text-gray-600 dark:text-gray-400">
                  {announcement.content}
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700 gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <UserIcon className="w-4 h-4" />
                      <span>{announcement.author}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <TimeIcon className="w-4 h-4" />
                      <span>{formatDate(announcement.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-3 py-1 text-xs font-medium text-brand-600 bg-brand-50 rounded hover:bg-brand-100 dark:bg-brand-900/20 dark:text-brand-400">
                      Edit
                    </button>
                    <button className="px-3 py-1 text-xs font-medium text-red-600 bg-red-50 rounded hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400">
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </ComponentCard>
          ))}
        </div>

        {filteredAnnouncements.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No announcements found for the selected category.
          </div>
        )}
      </div>
    </>
  );
}
