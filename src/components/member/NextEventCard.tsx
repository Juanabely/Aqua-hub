import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import ComponentCard from "../common/ComponentCard";
import { CalenderIcon, UserIcon } from "../../icons";

interface NextEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  type: 'meeting' | 'maintenance' | 'community';
}

export default function NextEventCard() {
  const [nextEvent, setNextEvent] = useState<NextEvent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNextEvent();
  }, []);

  const fetchNextEvent = async () => {
    try {
      setIsLoading(true);
      // For now, we'll show empty state since there's no events API
      // In the future, this would fetch from /api/events/next
      setTimeout(() => {
        setNextEvent(null); // No events for now
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error("Failed to fetch next event:", error);
      setIsLoading(false);
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'meeting':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'maintenance':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'community':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-KE', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleViewAnnouncements = () => {
    navigate('/announcements');
  };

  if (isLoading) {
    return (
      <ComponentCard title="Community Updates">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </ComponentCard>
    );
  }

  return (
    <ComponentCard title="Community Updates">
      {nextEvent ? (
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                {nextEvent.title}
              </h3>
              <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${getEventTypeColor(nextEvent.type)}`}>
                {nextEvent.type.charAt(0).toUpperCase() + nextEvent.type.slice(1)}
              </span>
            </div>
            <CalenderIcon className="w-6 h-6 text-brand-500" />
          </div>

          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <CalenderIcon className="w-4 h-4" />
              <span>{formatDate(nextEvent.date)} at {nextEvent.time}</span>
            </div>
            <div className="flex items-center gap-2">
              <UserIcon className="w-4 h-4" />
              <span>{nextEvent.location}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <button 
              onClick={handleViewAnnouncements}
              className="w-full px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600 transition-colors"
            >
              View Details
            </button>
          </div>
        </div>
      ) : (
        // Enhanced Empty State
        <div className="flex flex-col items-center justify-center h-40 text-center">
          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
            <CalenderIcon className="w-6 h-6 text-gray-400" />
          </div>
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">No upcoming events</h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            Stay tuned for community announcements and events
          </p>
          <button 
            onClick={handleViewAnnouncements}
            className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/30 transition-colors"
          >
            View Announcements
          </button>
        </div>
      )}
    </ComponentCard>
  );
}
