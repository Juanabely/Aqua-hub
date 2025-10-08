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

interface InteractiveMapProps {
  userLocations: UserLocation[];
  userLocation?: { lat: number; lng: number } | null;
  onLocationClick?: (location: UserLocation) => void;
}

export default function InteractiveMap({ userLocations, userLocation, onLocationClick }: InteractiveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    // Simple map implementation without external dependencies
    // This is a placeholder that shows locations as dots on a Kenya-centered view
    if (!mapRef.current) return;

    const mapContainer = mapRef.current;
    mapContainer.innerHTML = ''; // Clear previous content

    // Create SVG map
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', '0 0 800 600');
    svg.style.background = '#f0f9ff';
    svg.style.border = '1px solid #e5e7eb';
    svg.style.borderRadius = '8px';

    // Kenya approximate bounds: 33.9°E to 41.9°E, 5.0°N to -4.7°S
    const kenyaBounds = {
      minLng: 33.9,
      maxLng: 41.9,
      minLat: -4.7,
      maxLat: 5.0
    };

    // Convert lat/lng to SVG coordinates
    const latLngToSVG = (lng: number, lat: number) => {
      const x = ((lng - kenyaBounds.minLng) / (kenyaBounds.maxLng - kenyaBounds.minLng)) * 800;
      const y = ((kenyaBounds.maxLat - lat) / (kenyaBounds.maxLat - kenyaBounds.minLat)) * 600;
      return { x, y };
    };

    // Add Kenya outline (simplified)
    const kenyaOutline = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    kenyaOutline.setAttribute('x', '50');
    kenyaOutline.setAttribute('y', '50');
    kenyaOutline.setAttribute('width', '700');
    kenyaOutline.setAttribute('height', '500');
    kenyaOutline.setAttribute('fill', 'none');
    kenyaOutline.setAttribute('stroke', '#9ca3af');
    kenyaOutline.setAttribute('stroke-width', '2');
    kenyaOutline.setAttribute('stroke-dasharray', '5,5');
    svg.appendChild(kenyaOutline);

    // Add title
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    title.setAttribute('x', '400');
    title.setAttribute('y', '30');
    title.setAttribute('text-anchor', 'middle');
    title.setAttribute('font-family', 'Arial, sans-serif');
    title.setAttribute('font-size', '18');
    title.setAttribute('font-weight', 'bold');
    title.setAttribute('fill', '#374151');
    title.textContent = 'Kenya - Community Water Access Map';
    svg.appendChild(title);

    // Add current user location if available
    if (userLocation) {
      const userPos = latLngToSVG(userLocation.lng, userLocation.lat);
      if (userPos.x >= 50 && userPos.x <= 750 && userPos.y >= 50 && userPos.y <= 550) {
        const userMarker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        userMarker.setAttribute('cx', userPos.x.toString());
        userMarker.setAttribute('cy', userPos.y.toString());
        userMarker.setAttribute('r', '8');
        userMarker.setAttribute('fill', '#3b82f6');
        userMarker.setAttribute('stroke', '#ffffff');
        userMarker.setAttribute('stroke-width', '3');
        userMarker.style.cursor = 'pointer';
        
        // Add pulsing animation
        const animate = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
        animate.setAttribute('attributeName', 'r');
        animate.setAttribute('values', '8;12;8');
        animate.setAttribute('dur', '2s');
        animate.setAttribute('repeatCount', 'indefinite');
        userMarker.appendChild(animate);
        
        svg.appendChild(userMarker);

        // Add "You are here" label
        const userLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        userLabel.setAttribute('x', (userPos.x + 15).toString());
        userLabel.setAttribute('y', (userPos.y + 5).toString());
        userLabel.setAttribute('font-family', 'Arial, sans-serif');
        userLabel.setAttribute('font-size', '12');
        userLabel.setAttribute('font-weight', 'bold');
        userLabel.setAttribute('fill', '#3b82f6');
        userLabel.textContent = 'You are here';
        svg.appendChild(userLabel);
      }
    }

    // Add community member locations
    userLocations.forEach((location, index) => {
      const [lng, lat] = location.location.coordinates;
      const pos = latLngToSVG(lng, lat);
      
      // Only show markers within Kenya bounds
      if (pos.x >= 50 && pos.x <= 750 && pos.y >= 50 && pos.y <= 550) {
        const marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        marker.setAttribute('cx', pos.x.toString());
        marker.setAttribute('cy', pos.y.toString());
        marker.setAttribute('r', '6');
        marker.setAttribute('fill', location.hasWaterAccess ? '#10b981' : '#ef4444');
        marker.setAttribute('stroke', '#ffffff');
        marker.setAttribute('stroke-width', '2');
        marker.style.cursor = 'pointer';
        marker.setAttribute('data-location-id', location._id);
        
        // Add hover effect
        marker.addEventListener('mouseenter', () => {
          marker.setAttribute('r', '8');
        });
        marker.addEventListener('mouseleave', () => {
          marker.setAttribute('r', '6');
        });
        
        // Add click handler
        marker.addEventListener('click', () => {
          if (onLocationClick) {
            onLocationClick(location);
          }
        });
        
        svg.appendChild(marker);

        // Add tooltip on hover
        const tooltip = document.createElement('div');
        tooltip.className = 'absolute bg-gray-900 text-white text-xs rounded py-1 px-2 pointer-events-none opacity-0 transition-opacity z-10';
        tooltip.innerHTML = `
          <div class="font-semibold">${location.name}</div>
          <div>${location.hasWaterAccess ? '✅ Has Water Access' : '❌ Needs Water Access'}</div>
          ${location.address ? `<div class="text-gray-300">${location.address}</div>` : ''}
        `;
        
        marker.addEventListener('mouseenter', (e) => {
          tooltip.style.opacity = '1';
          tooltip.style.left = `${pos.x + 10}px`;
          tooltip.style.top = `${pos.y - 10}px`;
          mapContainer.appendChild(tooltip);
        });
        
        marker.addEventListener('mouseleave', () => {
          tooltip.style.opacity = '0';
          setTimeout(() => {
            if (tooltip.parentNode) {
              tooltip.parentNode.removeChild(tooltip);
            }
          }, 200);
        });
      }
    });

    // Add legend
    const legendGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    
    // Legend background
    const legendBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    legendBg.setAttribute('x', '20');
    legendBg.setAttribute('y', '480');
    legendBg.setAttribute('width', '200');
    legendBg.setAttribute('height', '100');
    legendBg.setAttribute('fill', 'rgba(255, 255, 255, 0.9)');
    legendBg.setAttribute('stroke', '#e5e7eb');
    legendBg.setAttribute('rx', '8');
    legendGroup.appendChild(legendBg);

    // Legend title
    const legendTitle = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    legendTitle.setAttribute('x', '30');
    legendTitle.setAttribute('y', '500');
    legendTitle.setAttribute('font-family', 'Arial, sans-serif');
    legendTitle.setAttribute('font-size', '14');
    legendTitle.setAttribute('font-weight', 'bold');
    legendTitle.setAttribute('fill', '#374151');
    legendTitle.textContent = 'Water Access Status';
    legendGroup.appendChild(legendTitle);

    // Green dot for water access
    const greenDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    greenDot.setAttribute('cx', '40');
    greenDot.setAttribute('cy', '520');
    greenDot.setAttribute('r', '6');
    greenDot.setAttribute('fill', '#10b981');
    greenDot.setAttribute('stroke', '#ffffff');
    greenDot.setAttribute('stroke-width', '2');
    legendGroup.appendChild(greenDot);

    const greenLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    greenLabel.setAttribute('x', '55');
    greenLabel.setAttribute('y', '525');
    greenLabel.setAttribute('font-family', 'Arial, sans-serif');
    greenLabel.setAttribute('font-size', '12');
    greenLabel.setAttribute('fill', '#374151');
    greenLabel.textContent = 'Has Water Access';
    legendGroup.appendChild(greenLabel);

    // Red dot for no water access
    const redDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    redDot.setAttribute('cx', '40');
    redDot.setAttribute('cy', '545');
    redDot.setAttribute('r', '6');
    redDot.setAttribute('fill', '#ef4444');
    redDot.setAttribute('stroke', '#ffffff');
    redDot.setAttribute('stroke-width', '2');
    legendGroup.appendChild(redDot);

    const redLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    redLabel.setAttribute('x', '55');
    redLabel.setAttribute('y', '550');
    redLabel.setAttribute('font-family', 'Arial, sans-serif');
    redLabel.setAttribute('font-size', '12');
    redLabel.setAttribute('fill', '#374151');
    redLabel.textContent = 'Needs Water Access';
    legendGroup.appendChild(redLabel);

    // Blue dot for current user
    if (userLocation) {
      const blueDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      blueDot.setAttribute('cx', '40');
      blueDot.setAttribute('cy', '565');
      blueDot.setAttribute('r', '6');
      blueDot.setAttribute('fill', '#3b82f6');
      blueDot.setAttribute('stroke', '#ffffff');
      blueDot.setAttribute('stroke-width', '2');
      legendGroup.appendChild(blueDot);

      const blueLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      blueLabel.setAttribute('x', '55');
      blueLabel.setAttribute('y', '570');
      blueLabel.setAttribute('font-family', 'Arial, sans-serif');
      blueLabel.setAttribute('font-size', '12');
      blueLabel.setAttribute('fill', '#374151');
      blueLabel.textContent = 'Your Location';
      legendGroup.appendChild(blueLabel);
    }

    svg.appendChild(legendGroup);
    mapContainer.appendChild(svg);

    // Store map instance
    mapInstanceRef.current = svg;

    return () => {
      if (mapContainer) {
        mapContainer.innerHTML = '';
      }
    };
  }, [userLocations, userLocation, onLocationClick]);

  return (
    <div 
      ref={mapRef} 
      className="w-full h-full relative"
      style={{ minHeight: '500px' }}
    />
  );
}
