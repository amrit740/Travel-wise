import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Activity } from '../../types';

interface InteractiveMapProps {
  activities: Activity[];
  destination?: string;
  selectedActivityId?: string;
  onSelectActivity?: (activity: Activity) => void;
  className?: string;
}

// Marker Pin Colors by Standard TravelWise Category:
// Green = Marked for Itinerary / Adventure
// Purple = Sightseeing / Sights / Culture
// Orange = Dining & Cafes / Food
// Blue = Stays & Resorts
const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Food & Dining':
    case 'Dining & Cafes':
    case 'Restaurant':
      return '#f97316'; // Orange = Dining & Cafes
    case 'Sightseeing':
    case 'Sights':
    case 'Culture & History':
    case 'Attraction':
      return '#9333ea'; // Purple = Sightseeing / Sights
    case 'Hotel / Stay':
    case 'Stays & Resorts':
    case 'Hotel':
      return '#2563eb'; // Blue = Stays & Resorts
    case 'Marked for Itinerary':
    case 'Adventure':
    case 'Relaxation':
    case 'Shopping':
    case 'Nightlife':
    default:
      return '#10b981'; // Green = Marked for Itinerary
  }
};

const createCustomPinIcon = (number: number, category: string, isSelected: boolean = false) => {
  const color = getCategoryColor(category);
  const size = isSelected ? 36 : 28;

  const svgHtml = `
    <div style="position: relative; width: ${size}px; height: ${size}px; display: flex; align-items: center; justify-content: center;">
      <div style="
        background-color: ${color};
        width: 100%;
        height: 100%;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        border: 2px solid #ffffff;
        position: absolute;
      "></div>
      <span style="
        position: relative;
        z-index: 2;
        color: #ffffff;
        font-weight: 800;
        font-size: ${isSelected ? 13 : 11}px;
        font-family: sans-serif;
        margin-top: -2px;
      ">${number}</span>
    </div>
  `;

  return L.divIcon({
    className: 'custom-leaflet-pin',
    html: svgHtml,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  activities,
  destination,
  selectedActivityId,
  onSelectActivity,
  className = 'h-[420px]',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const polylineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize map if not yet initialized
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: false,
      }).setView([20.5937, 78.9629], 5);

      // OpenStreetMap clean tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear existing markers & polyline
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    const validActivities = activities.filter(
      (a) => typeof a.latitude === 'number' && typeof a.longitude === 'number' && !isNaN(a.latitude) && !isNaN(a.longitude)
    );

    if (validActivities.length > 0) {
      const latLngs: L.LatLngTuple[] = [];

      validActivities.forEach((act, idx) => {
        const isSelected = act.id === selectedActivityId;
        const icon = createCustomPinIcon(idx + 1, act.category, isSelected);

        const marker = L.marker([act.latitude, act.longitude], { icon }).addTo(map);

        const googleMapsDirUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
          act.name + ', ' + (act.location || destination || '')
        )}`;

        const popupContent = `
          <div style="font-family: system-ui, -apple-system, sans-serif; min-width: 200px; padding: 4px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
              <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; background: ${getCategoryColor(act.category)}20; color: ${getCategoryColor(act.category)}; padding: 2px 6px; border-radius: 4px;">
                ${act.category}
              </span>
              <span style="font-weight: 700; font-size: 11px; color: #0B3D2E;">₹${act.estimated_cost}</span>
            </div>
            <h4 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; color: #0f172a; line-height: 1.2;">
              ${idx + 1}. ${act.name}
            </h4>
            <div style="font-size: 11px; color: #64748b; margin-bottom: 6px;">
              ⏰ ${act.start_time || 'Flexible'} • 📍 ${act.location || destination || ''}
            </div>
            <a href="${googleMapsDirUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; font-size: 11px; font-weight: 700; color: #ffffff; background: #0B3D2E; padding: 4px 8px; border-radius: 6px; text-decoration: none; text-align: center; width: 100%; box-sizing: border-box;">
              Get Directions ↗
            </a>
          </div>
        `;

        marker.bindPopup(popupContent);

        marker.on('click', () => {
          if (onSelectActivity) {
            onSelectActivity(act);
          }
        });

        markersRef.current.push(marker);
        latLngs.push([act.latitude, act.longitude]);
      });

      // Draw chronological connecting path
      if (latLngs.length > 1) {
        polylineRef.current = L.polyline(latLngs, {
          color: '#0B3D2E',
          weight: 3.5,
          opacity: 0.85,
          dashArray: '6, 8',
        }).addTo(map);
      }

      // Auto-fit bounds
      const bounds = L.latLngBounds(latLngs);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    } else {
      // Default view if no coordinates
      map.setView([15.2993, 74.124], 10);
    }
  }, [activities, selectedActivityId, destination, onSelectActivity]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative rounded-3xl overflow-hidden border border-[#E3E7E2] shadow-xs">
      <div ref={mapContainerRef} className={`w-full ${className} z-10`} />

      {/* Map Legend Floating Overlay with designated colors */}
      <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 shadow-md border border-[#E3E7E2] text-[11px] font-semibold text-[#2D3A34] hidden sm:flex items-center gap-3">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Marked for Itinerary
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-600" /> Sightseeing / Sights
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> Dining & Cafes
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Stays & Resorts
        </span>
      </div>
    </div>
  );
};
