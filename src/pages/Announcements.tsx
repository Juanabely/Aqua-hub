import { useState, useEffect } from "react";
import ComponentCard from "../components/common/ComponentCard";
import { AlertIcon, TimeIcon, UserIcon } from "../icons";

interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
  category: 'maintenance' | 'updates' | 'achievements' | 'general';
}

export default function Announcements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setIsLoading(true);
      // Mock announcements data
      const mockAnnouncements: Announcement[] = [
        {
          id: '1',
          title: 'New Water Treatment Facility Opening',
          content: 'We are excited to announce the opening of our new water treatment facility in the downtown area. This facility will serve over 10,000 households and significantly improve water quality in the region.',
          author: 'Aqua Reach Hub Team',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          priority: 'high',
          category: 'updates'
        },
        {
          id: '2',
          title: 'Monthly Contribution Goal Achieved!',
          content: 'Thanks to our amazing community, we have exceeded our monthly contribution goal by 15%! These funds will go directly towards expanding our water infrastructure.',
          author: 'Community Manager',
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          priority: 'medium',
          category: 'achievements'
        },
        {
          id: '3',
          title: 'Scheduled Maintenance Notice',
          content: 'We will be performing routine maintenance on our main pipeline from 2 AM to 6 AM tomorrow. During this time, there may be temporary water service interruptions in the affected areas.',
          author: 'Maintenance Team',
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          priority: 'high',
          category: 'maintenance'
        },
        {
          id: '4',
          title: 'Water Conservation Tips',
          content: 'With the summer season approaching, here are some water conservation tips to help us all use water more efficiently and ensure sustainable access for everyone.',
          author: 'Sustainability Team',
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          priority: 'low',
          category: 'general'
        }
      ];

      setAnnouncements(mockAnnouncements);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
      case 'low':
        return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      default:
        return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredAnnouncements = selectedCategory === 'all'
    ? announcements
    : announcements.filter(announcement => announcement.category === selectedCategory);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading announcements...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Announcements</h1>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
              selectedCategory === 'all'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setSelectedCategory('updates')}
            className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
              selectedCategory === 'updates'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            Updates
          </button>
          <button
            onClick={() => setSelectedCategory('maintenance')}
            className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
              selectedCategory === 'maintenance'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            Maintenance
          </button>
          <button
            onClick={() => setSelectedCategory('achievements')}
            className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium ${
              selectedCategory === 'achievements'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            Achievements
          </button>
        </div>
      </div>

      {filteredAnnouncements.length === 0 ? (
        <ComponentCard title="No Announcements">
          <div className="text-center py-12">
            <AlertIcon className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No announcements</h3>
            <p className="text-gray-500 dark:text-gray-400">
              {selectedCategory === 'all'
                ? 'There are no announcements at the moment.'
                : `There are no ${selectedCategory} announcements at the moment.`
              }
            </p>
          </div>
        </ComponentCard>
      ) : (
        <div className="space-y-4">
          {filteredAnnouncements.map((announcement) => (
            <ComponentCard key={announcement.id} title={announcement.title}>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {announcement.content}
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-1">
                  <UserIcon className="w-4 h-4" />
                  <span>{announcement.author}</span>
                </div>

                <div className="flex items-center gap-1">
                  <TimeIcon className="w-4 h-4" />
                  <span>{formatDate(announcement.createdAt)}</span>
                </div>

                <span className={`px-2 py-1 rounded-full text-xs font-medium self-start ${getPriorityColor(announcement.priority)}`}>
                  {announcement.priority.toUpperCase()}
                </span>
              </div>
            </ComponentCard>
          ))}
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <ComponentCard title="High Priority">
          <div className="text-3xl font-bold text-red-600 text-center">
            {announcements.filter(a => a.priority === 'high').length}
          </div>
        </ComponentCard>

        <ComponentCard title="Medium Priority">
          <div className="text-3xl font-bold text-yellow-600 text-center">
            {announcements.filter(a => a.priority === 'medium').length}
          </div>
        </ComponentCard>

        <ComponentCard title="Low Priority">
          <div className="text-3xl font-bold text-green-600 text-center">
            {announcements.filter(a => a.priority === 'low').length}
          </div>
        </ComponentCard>
      </div>
    </div>
  );
}
