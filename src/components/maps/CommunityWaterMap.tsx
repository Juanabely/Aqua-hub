import { VectorMap } from "@react-jvectormap/core";
import { worldMill } from "@react-jvectormap/world";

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

interface CommunityWaterMapProps {
  userLocations: UserLocation[];
  userLocation?: { lat: number; lng: number } | null;
  onLocationClick?: (location: UserLocation) => void;
}

export default function CommunityWaterMap({ userLocations, userLocation, onLocationClick }: CommunityWaterMapProps) {
  // Convert user locations to markers
  const markers = [];

  // Add user locations
  userLocations.forEach((location) => {
    const [lng, lat] = location.location.coordinates;
    if (lng && lat && lng !== 0 && lat !== 0) {
      markers.push({
        latLng: [lat, lng],
        name: location.name,
        hasWaterAccess: location.hasWaterAccess,
        address: location.address,
        _id: location._id,
        style: {
          fill: location.hasWaterAccess ? "#10b981" : "#ef4444",
          borderWidth: 2,
          borderColor: "white",
          stroke: "#ffffff",
        } as any,
      });
    }
  });

  // Add current user location if available
  if (userLocation) {
    markers.push({
      latLng: [userLocation.lat, userLocation.lng],
      name: "Your Location",
      hasWaterAccess: true,
      address: "Your current location",
      _id: "current-user",
      style: {
        fill: "#3b82f6",
        borderWidth: 3,
        borderColor: "white",
        stroke: "#ffffff",
      } as any,
    });
  }

  // Add demo locations if no real data
  if (userLocations.length === 0) {
    markers.push(
      {
        latLng: [-1.2921, 36.8219], // Nairobi
        name: 'Nairobi Community',
        hasWaterAccess: true,
        address: 'Nairobi, Kenya',
        _id: 'demo-1',
        style: {
          fill: "#10b981",
          borderWidth: 2,
          borderColor: "white",
          stroke: "#ffffff",
        } as any,
      },
      {
        latLng: [-0.0917, 34.7617], // Kisumu
        name: 'Kisumu Community',
        hasWaterAccess: false,
        address: 'Kisumu, Kenya',
        _id: 'demo-2',
        style: {
          fill: "#ef4444",
          borderWidth: 2,
          borderColor: "white",
          stroke: "#ffffff",
        } as any,
      },
      {
        latLng: [-4.0435, 39.6682], // Mombasa
        name: 'Mombasa Community',
        hasWaterAccess: true,
        address: 'Mombasa, Kenya',
        _id: 'demo-3',
        style: {
          fill: "#10b981",
          borderWidth: 2,
          borderColor: "white",
          stroke: "#ffffff",
        } as any,
      }
    );
  }

  return (
    <div className="relative w-full h-full" style={{ minHeight: '500px' }}>
      <VectorMap
        map={worldMill}
        backgroundColor="transparent"
        zoomOnScroll={true}
        zoomMax={8}
        zoomMin={1}
        zoomAnimate={true}
        zoomStep={1.5}
        focusOn={{
          x: 0.5,
          y: 0.5,
          scale: 2,
          animate: true
        }}
        markerStyle={{
          initial: {
            fill: "#10b981",
            r: 6,
            stroke: "#ffffff",
            strokeWidth: 2,
          } as any,
          hover: {
            fill: "#059669",
            r: 8,
            cursor: "pointer",
          } as any,
          selected: {
            fill: "#047857",
            r: 8,
          } as any,
        }}
        markersSelectable={true}
        markers={markers}
        regionStyle={{
          initial: {
            fill: "#f1f5f9",
            fillOpacity: 0.8,
            stroke: "#cbd5e1",
            strokeWidth: 1,
            strokeOpacity: 1,
          },
          hover: {
            fill: "#e2e8f0",
            fillOpacity: 0.9,
            cursor: "default",
          },
          selected: {
            fill: "#cbd5e1",
          },
        }}
        regionLabelStyle={{
          initial: {
            fill: "#64748b",
            fontWeight: 500,
            fontSize: "11px",
            fontFamily: "system-ui, -apple-system, sans-serif",
          },
        }}
        series={{
          regions: [{
            values: {
              'KE': '#dbeafe', // Highlight Kenya
              'TZ': '#f1f5f9', // Tanzania
              'UG': '#f1f5f9', // Uganda
              'ET': '#f8fafc', // Ethiopia
              'SO': '#f8fafc', // Somalia
            },
            attribute: 'fill'
          }]
        }}
      />
      
      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white bg-opacity-95 rounded-lg shadow-lg p-4 border border-gray-200 backdrop-blur-sm">
        <h4 className="font-semibold text-gray-800 mb-3 text-sm">Water Access Status</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-sm"></div>
            <span className="text-xs text-gray-700">Has Water Access</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-sm"></div>
            <span className="text-xs text-gray-700">Needs Water Access</span>
          </div>
          {userLocation && (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-sm"></div>
              <span className="text-xs text-gray-700">Your Location</span>
            </div>
          )}
        </div>
        <div className="mt-3 pt-2 border-t border-gray-200">
          <div className="text-xs text-gray-600">
            Total Members: <span className="font-semibold">{userLocations.length || 3}</span>
          </div>
          <div className="text-xs text-gray-600">
            With Water: <span className="font-semibold text-green-600">
              {userLocations.length > 0 ? userLocations.filter(loc => loc.hasWaterAccess).length : 2}
            </span>
          </div>
          <div className="text-xs text-gray-600">
            Need Support: <span className="font-semibold text-red-600">
              {userLocations.length > 0 ? userLocations.filter(loc => !loc.hasWaterAccess).length : 1}
            </span>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="absolute top-4 right-4 bg-blue-50 border border-blue-200 rounded-lg p-3 max-w-xs backdrop-blur-sm">
        <div className="text-xs text-blue-800">
          <div className="font-semibold mb-1">🌍 Interactive World Map</div>
          <div>• Hover over markers for details</div>
          <div>• Click markers to interact</div>
          <div>• Scroll to zoom in/out</div>
          <div>• Drag to pan around</div>
        </div>
      </div>
    </div>
  );
}
