import { useEffect, useRef } from 'react';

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

interface WorldWaterMapProps {
  userLocations: UserLocation[];
  userLocation?: { lat: number; lng: number } | null;
  onLocationClick?: (location: UserLocation) => void;
}

export default function WorldWaterMap({ userLocations, userLocation, onLocationClick }: WorldWaterMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Dynamically import jvectormap to avoid SSR issues
    const loadMap = async () => {
      try {
        // Import jvectormap dynamically
        const { VectorMap } = await import('@react-jvectormap/core');
        const { worldMill } = await import('@react-jvectormap/world');
        const React = await import('react');
        const ReactDOM = await import('react-dom/client');

        if (!mapRef.current) return;

        // Clear existing content
        mapRef.current.innerHTML = '';

        // Convert user locations to markers
        const markers = userLocations.map((location) => ({
          latLng: [location.location.coordinates[1], location.location.coordinates[0]], // [lat, lng]
          name: location.name,
          hasWaterAccess: location.hasWaterAccess,
          address: location.address,
          _id: location._id,
        }));

        // Add current user location if available
        if (userLocation) {
          markers.push({
            latLng: [userLocation.lat, userLocation.lng],
            name: "Your Location",
            hasWaterAccess: true,
            address: "Your current location",
            _id: "current-user",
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
            },
            {
              latLng: [-0.0917, 34.7617], // Kisumu
              name: 'Kisumu Community',
              hasWaterAccess: false,
              address: 'Kisumu, Kenya',
              _id: 'demo-2',
            },
            {
              latLng: [-4.0435, 39.6682], // Mombasa
              name: 'Mombasa Community',
              hasWaterAccess: true,
              address: 'Mombasa, Kenya',
              _id: 'demo-3',
            }
          );
        }

        // Create map container
        const mapContainer = document.createElement('div');
        mapContainer.style.width = '100%';
        mapContainer.style.height = '100%';
        mapContainer.style.minHeight = '500px';
        mapRef.current.appendChild(mapContainer);

        // Create React root and render VectorMap
        const root = ReactDOM.createRoot(mapContainer);
        
        const MapComponent = React.createElement(VectorMap, {
          map: worldMill,
          backgroundColor: 'transparent',
          zoomOnScroll: true,
          zoomMax: 8,
          zoomMin: 1,
          zoomAnimate: true,
          zoomStep: 1.5,
          focusOn: {
            x: 0.5,
            y: 0.5,
            scale: 2,
            animate: true
          },
          markers: markers,
          markersSelectable: true,
          onMarkerClick: (event: any, index: number) => {
            const marker = markers[index];
            if (marker._id !== "current-user" && onLocationClick) {
              const location = userLocations.find(loc => loc._id === marker._id);
              if (location) {
                onLocationClick(location);
              }
            }
          },
          onMarkerTipShow: (event: any, label: any, index: number) => {
            const marker = markers[index];
            const statusText = marker._id === "current-user" 
              ? "Your Location" 
              : marker.hasWaterAccess 
                ? "✅ Has Water Access" 
                : "❌ Needs Water Access";
            
            label.html(`
              <div style="background: #1f2937; color: white; padding: 8px 12px; border-radius: 6px; font-size: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); max-width: 200px;">
                <div style="font-weight: 600; margin-bottom: 4px;">${marker.name}</div>
                <div style="color: #d1d5db; margin-bottom: 2px;">${statusText}</div>
                ${marker.address ? `<div style="color: #9ca3af; font-size: 11px;">${marker.address}</div>` : ''}
              </div>
            `);
          },
          markerStyle: {
            initial: {
              fill: '#10b981',
              stroke: '#ffffff',
              'stroke-width': 2,
              r: 6
            },
            hover: {
              fill: '#059669',
              r: 8,
              cursor: 'pointer'
            },
            selected: {
              fill: '#047857',
              r: 8
            }
          },
          regionStyle: {
            initial: {
              fill: '#f1f5f9',
              fillOpacity: 0.8,
              stroke: '#cbd5e1',
              strokeWidth: 1,
              strokeOpacity: 1,
            },
            hover: {
              fill: '#e2e8f0',
              fillOpacity: 0.9,
              cursor: 'default',
            },
            selected: {
              fill: '#cbd5e1',
            },
          },
          regionLabelStyle: {
            initial: {
              fill: '#64748b',
              fontWeight: 500,
              fontSize: '11px',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            },
          },
          series: {
            regions: [{
              values: {
                'KE': 1, // Highlight Kenya
                'TZ': 0.8, // Tanzania
                'UG': 0.8, // Uganda
                'ET': 0.6, // Ethiopia
                'SO': 0.4, // Somalia
              },
              scale: ['#f1f5f9', '#dbeafe', '#bfdbfe', '#93c5fd', '#60a5fa'],
              normalizeFunction: 'polynomial'
            }]
          }
        });

        root.render(MapComponent);

        // Cleanup function
        return () => {
          root.unmount();
        };

      } catch (error) {
        console.error('Failed to load map:', error);
        // Fallback to simple message
        if (mapRef.current) {
          mapRef.current.innerHTML = `
            <div style="
              display: flex; 
              align-items: center; 
              justify-content: center; 
              height: 500px; 
              background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
              border-radius: 12px;
              border: 1px solid #e2e8f0;
              color: #64748b;
              font-family: system-ui, -apple-system, sans-serif;
            ">
              <div style="text-align: center;">
                <div style="font-size: 48px; margin-bottom: 16px;">🗺️</div>
                <div style="font-size: 18px; font-weight: 600; margin-bottom: 8px;">Interactive World Map</div>
                <div style="font-size: 14px;">Loading community water access data...</div>
                <div style="font-size: 12px; margin-top: 16px; color: #94a3b8;">
                  ${userLocations.length || 3} community members • ${userLocations.filter(l => l.hasWaterAccess).length || 2} with water access
                </div>
              </div>
            </div>
          `;
        }
      }
    };

    loadMap();
  }, [userLocations, userLocation, onLocationClick]);

  return (
    <div className="relative w-full h-full" style={{ minHeight: '500px' }}>
      <div 
        ref={mapRef} 
        className="w-full h-full relative"
        style={{ minHeight: '500px' }}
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
