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

interface BasicWaterMapProps {
  userLocations: UserLocation[];
  userLocation?: { lat: number; lng: number } | null;
  onLocationClick?: (location: UserLocation) => void;
}

export default function BasicWaterMap({ userLocations, userLocation, onLocationClick }: BasicWaterMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    // Clear any existing content
    mapRef.current.innerHTML = '';

    // Create a simple SVG-based map of Kenya
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', '0 0 800 600');
    svg.style.background = 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)';
    svg.style.borderRadius = '12px';
    svg.style.border = '1px solid #e2e8f0';

    // Kenya approximate bounds for coordinate conversion
    const kenyaBounds = {
      minLng: 33.5,
      maxLng: 42.0,
      minLat: -4.8,
      maxLat: 5.5
    };

    // Convert lat/lng to SVG coordinates
    const latLngToSVG = (lng: number, lat: number) => {
      const x = ((lng - kenyaBounds.minLng) / (kenyaBounds.maxLng - kenyaBounds.minLng)) * 700 + 50;
      const y = ((kenyaBounds.maxLat - lat) / (kenyaBounds.maxLat - kenyaBounds.minLat)) * 500 + 50;
      return { x: Math.max(50, Math.min(750, x)), y: Math.max(50, Math.min(550, y)) };
    };

    // Add Kenya outline (simplified rectangle with rounded corners)
    const kenyaOutline = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    kenyaOutline.setAttribute('x', '60');
    kenyaOutline.setAttribute('y', '80');
    kenyaOutline.setAttribute('width', '680');
    kenyaOutline.setAttribute('height', '440');
    kenyaOutline.setAttribute('rx', '20');
    kenyaOutline.setAttribute('fill', '#f8fafc');
    kenyaOutline.setAttribute('stroke', '#cbd5e1');
    kenyaOutline.setAttribute('stroke-width', '2');
    kenyaOutline.setAttribute('stroke-dasharray', '8,4');
    svg.appendChild(kenyaOutline);

    // Add title
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    title.setAttribute('x', '400');
    title.setAttribute('y', '35');
    title.setAttribute('text-anchor', 'middle');
    title.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
    title.setAttribute('font-size', '20');
    title.setAttribute('font-weight', '600');
    title.setAttribute('fill', '#1e293b');
    title.textContent = 'Kenya - Community Water Access Map';
    svg.appendChild(title);

    // Add some geographical reference points
    const addReferencePoint = (x: number, y: number, name: string) => {
      const point = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      point.setAttribute('cx', x.toString());
      point.setAttribute('cy', y.toString());
      point.setAttribute('r', '3');
      point.setAttribute('fill', '#64748b');
      svg.appendChild(point);

      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', (x + 8).toString());
      label.setAttribute('y', (y + 4).toString());
      label.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
      label.setAttribute('font-size', '11');
      label.setAttribute('fill', '#64748b');
      label.textContent = name;
      svg.appendChild(label);
    };

    // Add major cities as reference
    addReferencePoint(400, 320, 'Nairobi');
    addReferencePoint(200, 200, 'Kisumu');
    addReferencePoint(650, 380, 'Mombasa');

    // Add current user location if available
    if (userLocation) {
      const userPos = latLngToSVG(userLocation.lng, userLocation.lat);
      
      // Pulsing animation circle
      const pulseCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      pulseCircle.setAttribute('cx', userPos.x.toString());
      pulseCircle.setAttribute('cy', userPos.y.toString());
      pulseCircle.setAttribute('r', '15');
      pulseCircle.setAttribute('fill', '#3b82f6');
      pulseCircle.setAttribute('fill-opacity', '0.3');
      
      const pulseAnimation = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
      pulseAnimation.setAttribute('attributeName', 'r');
      pulseAnimation.setAttribute('values', '15;25;15');
      pulseAnimation.setAttribute('dur', '2s');
      pulseAnimation.setAttribute('repeatCount', 'indefinite');
      pulseCircle.appendChild(pulseAnimation);
      svg.appendChild(pulseCircle);

      // Main user marker
      const userMarker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      userMarker.setAttribute('cx', userPos.x.toString());
      userMarker.setAttribute('cy', userPos.y.toString());
      userMarker.setAttribute('r', '10');
      userMarker.setAttribute('fill', '#3b82f6');
      userMarker.setAttribute('stroke', '#ffffff');
      userMarker.setAttribute('stroke-width', '3');
      userMarker.style.cursor = 'pointer';
      svg.appendChild(userMarker);

      // User label
      const userLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      userLabel.setAttribute('x', (userPos.x + 15).toString());
      userLabel.setAttribute('y', (userPos.y - 10).toString());
      userLabel.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
      userLabel.setAttribute('font-size', '12');
      userLabel.setAttribute('font-weight', '600');
      userLabel.setAttribute('fill', '#3b82f6');
      userLabel.textContent = 'You are here';
      svg.appendChild(userLabel);
    }

    // Add community member locations
    const locationsToShow = userLocations.length > 0 ? userLocations : [
      // Demo locations for Kenya if no real data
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

    locationsToShow.forEach((location) => {
      const [lng, lat] = location.location.coordinates;
      
      // Skip invalid coordinates
      if (!lng || !lat || lng === 0 || lat === 0) return;
      
      const pos = latLngToSVG(lng, lat);
      
      // Create marker group
      const markerGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      markerGroup.style.cursor = 'pointer';
      
      // Main marker
      const marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      marker.setAttribute('cx', pos.x.toString());
      marker.setAttribute('cy', pos.y.toString());
      marker.setAttribute('r', '8');
      marker.setAttribute('fill', location.hasWaterAccess ? '#10b981' : '#ef4444');
      marker.setAttribute('stroke', '#ffffff');
      marker.setAttribute('stroke-width', '2');
      marker.setAttribute('data-location-id', location._id);
      
      // Add hover effects
      marker.addEventListener('mouseenter', () => {
        marker.setAttribute('r', '10');
        showTooltip(pos.x, pos.y, location);
      });
      
      marker.addEventListener('mouseleave', () => {
        marker.setAttribute('r', '8');
        hideTooltip();
      });
      
      // Add click handler
      marker.addEventListener('click', () => {
        if (onLocationClick) {
          onLocationClick(location);
        }
      });
      
      markerGroup.appendChild(marker);
      svg.appendChild(markerGroup);
    });

    // Tooltip element
    let tooltip: HTMLDivElement | null = null;

    const showTooltip = (x: number, y: number, location: UserLocation) => {
      hideTooltip(); // Remove existing tooltip
      
      tooltip = document.createElement('div');
      tooltip.className = 'absolute bg-gray-900 text-white text-xs rounded-lg py-2 px-3 pointer-events-none z-10 shadow-lg';
      tooltip.style.left = `${x + 10}px`;
      tooltip.style.top = `${y - 10}px`;
      tooltip.innerHTML = `
        <div class="font-semibold">${location.name}</div>
        <div class="text-gray-300">${location.hasWaterAccess ? '✅ Has Water Access' : '❌ Needs Water Access'}</div>
        ${location.address ? `<div class="text-gray-400 text-xs mt-1">${location.address}</div>` : ''}
      `;
      
      mapRef.current?.appendChild(tooltip);
    };

    const hideTooltip = () => {
      if (tooltip && tooltip.parentNode) {
        tooltip.parentNode.removeChild(tooltip);
        tooltip = null;
      }
    };

    mapRef.current.appendChild(svg);

    // Cleanup function
    return () => {
      hideTooltip();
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
      <div className="absolute bottom-4 left-4 bg-white bg-opacity-95 rounded-lg shadow-lg p-4 border border-gray-200">
        <h4 className="font-semibold text-gray-800 mb-3 text-sm">Water Access Status</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-sm"></div>
            <span className="text-xs text-gray-700">Has Water Access</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-sm"></div>
            <span className="text-xs text-gray-700">Needs Water Access</span>
          </div>
          {userLocation && (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 bg-blue-500 rounded-full border-2 border-white shadow-sm"></div>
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
      <div className="absolute top-4 right-4 bg-blue-50 border border-blue-200 rounded-lg p-3 max-w-xs">
        <div className="text-xs text-blue-800">
          <div className="font-semibold mb-1">🗺️ Community Map</div>
          <div>• Hover over markers for details</div>
          <div>• Click markers to interact</div>
          <div>• Kenya region visualization</div>
        </div>
      </div>
    </div>
  );
}
