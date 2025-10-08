import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import ComponentCard from '../components/common/ComponentCard';
import Button from '../components/ui/button/Button';
import ReliableWaterMap from '../components/maps/ReliableWaterMap';
import { UserIcon, ArrowRightIcon } from '../icons';

interface UserLocation {
  _id: string;
  name: string;
  location: {
    type: string;
    coordinates: [number, number]; // [longitude, latitude]
  };
  address?: string;
  hasWaterAccess: boolean;
  connectionStatus: 'connected' | 'disconnected' | 'pending';
  lastUpdated: string;
}

export default function Maps() {
  const [userLocations, setUserLocations] = useState<UserLocation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [hasWaterAccess, setHasWaterAccess] = useState<boolean | null>(null);
  const [isUpdatingLocation, setIsUpdatingLocation] = useState(false);
  const [showWaterAccessModal, setShowWaterAccessModal] = useState(false);

  useEffect(() => {
    fetchUserLocations();
    getCurrentLocation();
  }, []);

  const fetchUserLocations = async () => {
    try {
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${API_BASE}/users/locations`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUserLocations(data.locations || []);
      }
    } catch (error) {
      console.error('Error fetching user locations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Unable to get your location. Please enable location services.');
        }
      );
    } else {
      toast.error('Geolocation is not supported by this browser.');
    }
  };

  const updateUserLocation = async () => {
    if (!userLocation) {
      toast.error('Location not available. Please allow location access.');
      return;
    }

    setIsUpdatingLocation(true);
    try {
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${API_BASE}/users/location`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          longitude: userLocation.lng,
          latitude: userLocation.lat,
          hasWaterAccess: hasWaterAccess
        }),
      });

      if (response.ok) {
        toast.success('Location and water access status updated!');
        setShowWaterAccessModal(false);
        fetchUserLocations(); // Refresh the map
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to update location');
      }
    } catch (error) {
      console.error('Error updating location:', error);
      toast.error('Failed to update location');
    } finally {
      setIsUpdatingLocation(false);
    }
  };

  const handleUpdateLocation = () => {
    if (!userLocation) {
      getCurrentLocation();
      return;
    }
    setShowWaterAccessModal(true);
  };

  const getWaterAccessStats = () => {
    const total = userLocations.length;
    const withWater = userLocations.filter(loc => loc.hasWaterAccess).length;
    const withoutWater = total - withWater;
    
    return {
      total,
      withWater,
      withoutWater,
      percentage: total > 0 ? Math.round((withWater / total) * 100) : 0
    };
  };

  const handleLocationClick = (location: UserLocation) => {
    toast.success(`Clicked on ${location.name} - ${location.hasWaterAccess ? 'Has water access' : 'Needs water access'}`);
  };

  const stats = getWaterAccessStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-lg text-gray-600">Loading community map...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Community Water Access Map</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">
            Visualize water access across our community
          </p>
        </div>
        <Button
          onClick={handleUpdateLocation}
          disabled={isUpdatingLocation}
          className="flex items-center justify-center gap-2 text-sm"
        >
          <ArrowRightIcon className="w-4 h-4" />
          {isUpdatingLocation ? 'Updating...' : 'Update My Location'}
        </Button>
      </div>

      {/* Water Access Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-4">
        <ComponentCard title="Total Community Members">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-xs sm:text-sm text-gray-600">Members Mapped</div>
          </div>
        </ComponentCard>

        <ComponentCard title="With Water Access">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-green-600">{stats.withWater}</div>
            <div className="text-xs sm:text-sm text-gray-600">Connected</div>
          </div>
        </ComponentCard>

        <ComponentCard title="Without Water Access">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-red-600">{stats.withoutWater}</div>
            <div className="text-xs sm:text-sm text-gray-600">Need Support</div>
          </div>
        </ComponentCard>

        <ComponentCard title="Access Rate">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-purple-600">{stats.percentage}%</div>
            <div className="text-xs sm:text-sm text-gray-600">Community Coverage</div>
          </div>
        </ComponentCard>
      </div>

      {/* Map Container */}
      <ComponentCard title="Community Water Access Map" className="lg:col-span-3">
        <div className="relative">
          <ReliableWaterMap 
            userLocations={userLocations}
            userLocation={userLocation}
            onLocationClick={handleLocationClick}
          />
        </div>
      </ComponentCard>

      {/* Community Members List */}
      <ComponentCard title="Community Members">
        {userLocations.length === 0 ? (
          <div className="text-center py-8">
            <UserIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No Community Members Yet</h3>
            <p className="text-gray-500 text-sm">
              Be the first to share your location and water access status!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {userLocations.map((location) => (
              <div
                key={location._id}
                className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${
                    location.hasWaterAccess ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <div>
                    <h4 className="font-medium text-gray-900">{location.name}</h4>
                    {location.address && (
                      <p className="text-sm text-gray-600">{location.address}</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                    location.hasWaterAccess 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {location.hasWaterAccess ? 'Connected' : 'Needs Water'}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">
                    Updated {new Date(location.lastUpdated).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </ComponentCard>

      {/* Water Access Status Modal */}
      {showWaterAccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Update Your Water Access Status
            </h3>
            <p className="text-gray-600 mb-6">
              Help us map water access in your area. Do you currently have access to clean water?
            </p>
            
            <div className="space-y-3 mb-6">
              <button
                onClick={() => setHasWaterAccess(true)}
                className={`w-full p-3 rounded-lg border-2 transition-colors ${
                  hasWaterAccess === true
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-green-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  <div className="text-left">
                    <div className="font-medium">Yes, I have water access</div>
                    <div className="text-sm text-gray-600">Clean water is available in my area</div>
                  </div>
                </div>
              </button>
              
              <button
                onClick={() => setHasWaterAccess(false)}
                className={`w-full p-3 rounded-lg border-2 transition-colors ${
                  hasWaterAccess === false
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 hover:border-red-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                  <div className="text-left">
                    <div className="font-medium">No, I need water access</div>
                    <div className="text-sm text-gray-600">Clean water is not available in my area</div>
                  </div>
                </div>
              </button>
            </div>
            
            <div className="flex gap-3">
              <Button
                onClick={() => setShowWaterAccessModal(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={updateUserLocation}
                disabled={hasWaterAccess === null || isUpdatingLocation}
                className="flex-1"
              >
                {isUpdatingLocation ? 'Updating...' : 'Update Location'}
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Water Access Status Modal */}
      {showWaterAccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Update Water Access Status</h3>
            <p className="text-gray-600 mb-6">
              Please let us know about your current water access situation to help us better serve the community.
            </p>
            
            <div className="space-y-4">
              <button
                onClick={() => {
                  setHasWaterAccess(true);
                  handleUpdateLocation();
                }}
                className="w-full p-4 text-left border-2 border-green-200 rounded-lg hover:border-green-400 hover:bg-green-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  <div>
                    <div className="font-semibold text-green-800">I have water access</div>
                    <div className="text-sm text-green-600">Reliable access to clean water</div>
                  </div>
                </div>
              </button>
              
              <button
                onClick={() => {
                  setHasWaterAccess(false);
                  handleUpdateLocation();
                }}
                className="w-full p-4 text-left border-2 border-red-200 rounded-lg hover:border-red-400 hover:bg-red-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                  <div>
                    <div className="font-semibold text-red-800">I need water access</div>
                    <div className="text-sm text-red-600">Limited or no access to clean water</div>
                  </div>
                </div>
              </button>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowWaterAccessModal(false)}
                className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
