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

interface KenyaWaterMapProps {
  userLocations: UserLocation[];
  userLocation?: { lat: number; lng: number } | null;
  onLocationClick?: (location: UserLocation) => void;
}

export default function KenyaWaterMap({ userLocations, userLocation, onLocationClick }: KenyaWaterMapProps) {
  // Convert user locations to markers for the map
  const markers = userLocations.map((location) => ({
    latLng: [location.location.coordinates[1], location.location.coordinates[0]], // [lat, lng]
    name: location.name,
    hasWaterAccess: location.hasWaterAccess,
    connectionStatus: location.connectionStatus,
    address: location.address,
    _id: location._id,
    style: {
      fill: location.hasWaterAccess ? "#10b981" : "#ef4444", // Green for water access, red for no access
      borderWidth: 2,
      borderColor: "white",
      stroke: "#ffffff",
      r: 6, // Radius
    } as any,
  }));

  // Add current user location if available
  if (userLocation) {
    markers.push({
      latLng: [userLocation.lat, userLocation.lng],
      name: "Your Location",
      hasWaterAccess: true, // Placeholder
      connectionStatus: 'connected' as const,
      address: "Your current location",
      _id: "current-user",
      style: {
        fill: "#3b82f6", // Blue for current user
        borderWidth: 3,
        borderColor: "white",
        stroke: "#ffffff",
        r: 8,
      } as any,
    });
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
          scale: 4,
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
        onMarkerClick={(_event: any, index: number) => {
          const marker = markers[index];
          if (marker._id !== "current-user" && onLocationClick) {
            const location = userLocations.find(loc => loc._id === marker._id);
            if (location) {
              onLocationClick(location);
            }
          }
        }}
        onMarkerTipShow={(_event: any, label: any, index: number) => {
          const marker = markers[index];
          const statusText = marker._id === "current-user" 
            ? "Your Location" 
            : marker.hasWaterAccess 
              ? "✅ Has Water Access" 
              : "❌ Needs Water Access";
          
          label.html(`
            <div class="bg-gray-900 text-white text-xs rounded py-2 px-3 shadow-lg">
              <div class="font-semibold">${marker.name}</div>
              <div class="text-gray-300">${statusText}</div>
              ${marker.address ? `<div class="text-gray-400 text-xs mt-1">${marker.address}</div>` : ''}
            </div>
          `);
        }}
        regionStyle={{
          initial: {
            fill: "#e5e7eb",
            fillOpacity: 0.8,
            stroke: "#d1d5db",
            strokeWidth: 1,
            strokeOpacity: 1,
          },
          hover: {
            fillOpacity: 0.6,
            cursor: "default",
          },
          selected: {
            fill: "#9ca3af",
          },
        }}
        regionLabelStyle={{
          initial: {
            fill: "#374151",
            fontWeight: 500,
            fontSize: "12px",
            fontFamily: "Arial, sans-serif",
          },
        }}
      />
      
      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white bg-opacity-95 rounded-lg shadow-lg p-4 border">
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
            Total Members: <span className="font-semibold">{userLocations.length}</span>
          </div>
          <div className="text-xs text-gray-600">
            With Water: <span className="font-semibold text-green-600">
              {userLocations.filter(loc => loc.hasWaterAccess).length}
            </span>
          </div>
          <div className="text-xs text-gray-600">
            Need Support: <span className="font-semibold text-red-600">
              {userLocations.filter(loc => !loc.hasWaterAccess).length}
            </span>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="absolute top-4 right-4 bg-blue-50 border border-blue-200 rounded-lg p-3 max-w-xs">
        <div className="text-xs text-blue-800">
          <div className="font-semibold mb-1">🗺️ Interactive Map</div>
          <div>• Click markers to see member details</div>
          <div>• Scroll to zoom in/out</div>
          <div>• Drag to pan around</div>
        </div>
      </div>
    </div>
  );
}
