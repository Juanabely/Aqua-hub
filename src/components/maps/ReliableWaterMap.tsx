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

interface ReliableWaterMapProps {
  userLocations: UserLocation[];
  userLocation?: { lat: number; lng: number } | null;
  onLocationClick?: (location: UserLocation) => void;
}

export default function ReliableWaterMap({ userLocations, userLocation, onLocationClick }: ReliableWaterMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing content
    mapRef.current.innerHTML = '';

    // Create a reliable CSS-based world map
    const mapContainer = document.createElement('div');
    mapContainer.className = 'relative w-full h-full bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-gray-200 overflow-hidden';
    mapContainer.style.minHeight = '500px';

    // Create world map background with CSS
    mapContainer.innerHTML = `
      <div class="absolute inset-0 bg-gradient-to-br from-slate-100 to-slate-200">
        <!-- World Map Background -->
        <div class="absolute inset-0 opacity-20">
          <svg viewBox="0 0 1000 500" class="w-full h-full">
            <!-- Simplified world continents -->
            <!-- Africa -->
            <path d="M480 150 L520 140 L540 160 L530 200 L520 250 L500 280 L480 270 L470 240 L475 200 L480 150 Z" 
                  fill="#cbd5e1" stroke="#94a3b8" stroke-width="1"/>
            <!-- Europe -->
            <path d="M460 120 L500 110 L520 120 L510 140 L480 145 L460 135 Z" 
                  fill="#cbd5e1" stroke="#94a3b8" stroke-width="1"/>
            <!-- Asia -->
            <path d="M520 100 L650 90 L680 120 L670 160 L640 180 L600 170 L580 150 L520 140 Z" 
                  fill="#cbd5e1" stroke="#94a3b8" stroke-width="1"/>
            <!-- North America -->
            <path d="M200 100 L350 90 L380 120 L370 160 L340 180 L300 170 L250 150 L200 140 Z" 
                  fill="#cbd5e1" stroke="#94a3b8" stroke-width="1"/>
            <!-- South America -->
            <path d="M300 200 L350 190 L370 220 L360 280 L340 320 L320 310 L310 270 L300 230 Z" 
                  fill="#cbd5e1" stroke="#94a3b8" stroke-width="1"/>
            <!-- Australia -->
            <path d="M650 300 L720 295 L740 310 L730 330 L700 335 L670 330 Z" 
                  fill="#cbd5e1" stroke="#94a3b8" stroke-width="1"/>
          </svg>
        </div>

        <!-- Kenya Highlight -->
        <div class="absolute" style="left: 52%; top: 35%; width: 3%; height: 4%;">
          <div class="w-full h-full bg-blue-200 border-2 border-blue-400 rounded opacity-60"></div>
          <div class="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-semibold text-blue-700">
            Kenya
          </div>
        </div>

        <!-- Grid Lines -->
        <div class="absolute inset-0 opacity-10">
          ${Array.from({length: 10}, (_, i) => `
            <div class="absolute border-l border-gray-400" style="left: ${i * 10}%; height: 100%;"></div>
          `).join('')}
          ${Array.from({length: 5}, (_, i) => `
            <div class="absolute border-t border-gray-400" style="top: ${i * 20}%; width: 100%;"></div>
          `).join('')}
        </div>
      </div>

      <!-- Title -->
      <div class="absolute top-4 left-1/2 transform -translate-x-1/2 text-lg font-bold text-gray-700 bg-white bg-opacity-90 px-4 py-2 rounded-lg shadow-sm">
        🌍 Community Water Access Map
      </div>
    `;

    // Add demo markers
    const demoLocations = userLocations.length > 0 ? userLocations : [
      {
        _id: 'demo-1',
        name: 'Nairobi Community',
        location: { type: 'Point', coordinates: [36.8219, -1.2921] as [number, number] },
        address: 'Nairobi, Kenya',
        hasWaterAccess: true,
        connectionStatus: 'connected' as const,
        lastUpdated: new Date().toISOString()
      },
      {
        _id: 'demo-2',
        name: 'Kisumu Community',
        location: { type: 'Point', coordinates: [34.7617, -0.0917] as [number, number] },
        address: 'Kisumu, Kenya',
        hasWaterAccess: false,
        connectionStatus: 'pending' as const,
        lastUpdated: new Date().toISOString()
      },
      {
        _id: 'demo-3',
        name: 'Mombasa Community',
        location: { type: 'Point', coordinates: [39.6682, -4.0435] as [number, number] },
        address: 'Mombasa, Kenya',
        hasWaterAccess: true,
        connectionStatus: 'connected' as const,
        lastUpdated: new Date().toISOString()
      }
    ];

    // Add markers for Kenya region
    const kenyaMarkers = [
      { name: 'Nairobi', x: 52, y: 37, hasWater: true },
      { name: 'Kisumu', x: 49, y: 36, hasWater: false },
      { name: 'Mombasa', x: 55, y: 42, hasWater: true }
    ];

    kenyaMarkers.forEach((marker, index) => {
      const markerEl = document.createElement('div');
      markerEl.className = 'absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 hover:scale-125';
      markerEl.style.left = `${marker.x}%`;
      markerEl.style.top = `${marker.y}%`;
      
      markerEl.innerHTML = `
        <div class="relative">
          <div class="w-4 h-4 rounded-full border-2 border-white shadow-lg ${
            marker.hasWater ? 'bg-green-500' : 'bg-red-500'
          }"></div>
          <div class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 hover:opacity-100 transition-opacity whitespace-nowrap">
            ${marker.name}<br>
            <span class="text-gray-300">${marker.hasWater ? '✅ Has Water' : '❌ Needs Water'}</span>
          </div>
        </div>
      `;

      // Add click handler
      markerEl.addEventListener('click', () => {
        const location = demoLocations[index];
        if (location && onLocationClick) {
          onLocationClick(location);
        }
      });

      mapContainer.appendChild(markerEl);
    });

    // Add user location if available
    if (userLocation) {
      const userMarker = document.createElement('div');
      userMarker.className = 'absolute transform -translate-x-1/2 -translate-y-1/2';
      userMarker.style.left = '52%'; // Default to Kenya region
      userMarker.style.top = '37%';
      
      userMarker.innerHTML = `
        <div class="relative">
          <div class="w-6 h-6 rounded-full border-3 border-white shadow-lg bg-blue-500 animate-pulse"></div>
          <div class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-blue-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
            You are here
          </div>
        </div>
      `;
      
      mapContainer.appendChild(userMarker);
    }

    mapRef.current.appendChild(mapContainer);

    // Cleanup
    return () => {
      if (mapRef.current) {
        mapRef.current.innerHTML = '';
      }
    };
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
          <div className="font-semibold mb-1">🗺️ Community Map</div>
          <div>• Hover over markers for details</div>
          <div>• Click markers to interact</div>
          <div>• Kenya region highlighted</div>
          <div>• Reliable CSS-based rendering</div>
        </div>
      </div>
    </div>
  );
}
