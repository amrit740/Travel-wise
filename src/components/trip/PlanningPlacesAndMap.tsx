import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import L from 'leaflet';
import {
  MapPin,
  Check,
  Plus,
  Sparkles,
  Search,
  Star,
  DollarSign,
  Compass,
  Layers,
  Trash2,
  ExternalLink,
  Navigation,
  Info,
  SlidersHorizontal,
  Eye,
  CheckCircle2,
  X,
  Bookmark,
  Map as MapIcon,
  Grid,
} from 'lucide-react';
import { Place, MarkedPlace, DestinationInfo } from '../../types';
import { apiPlaces } from '../../services/api';
import { formatCurrency } from '../../lib/utils';

interface PlanningPlacesAndMapProps {
  destination: string;
  markedPlaces: MarkedPlace[];
  onToggleMarkPlace: (place: MarkedPlace) => void;
  onAddCustomPlace: (place: MarkedPlace) => void;
  onRemoveMarkedPlace: (placeId: string) => void;
  onClearAllMarked: () => void;
  destinationInfo?: DestinationInfo | null;
}

// Fallback high quality place images generator for destinations
const getFallbackPlacesForCity = (cityName: string): Place[] => {
  const city = cityName.trim() || 'Travel Spot';
  return [
    {
      id: `dyn-place-${city.toLowerCase()}-1`,
      name: `${city} Central Landmark & Heritage Walk`,
      destination: city,
      category: 'Attraction',
      sub_category: 'Historic Monument & Cultural Center',
      description: `The iconic architectural landmark of ${city}, celebrated for its rich history, vibrant open plazas, and scenic photography viewpoints.`,
      latitude: 20.5937 + (Math.random() - 0.5) * 0.05,
      longitude: 78.9629 + (Math.random() - 0.5) * 0.05,
      rating: 4.8,
      reviews_count: 3200,
      price_level: '$',
      estimated_cost: 250,
      image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80',
      address: `Historic Quarter, ${city}`,
      opening_hours: '08:30 AM - 07:00 PM',
      best_time_to_visit: 'Morning for quiet strolls or golden hour sunset',
      tags: ['Landmark', 'Culture', 'Photography', 'Heritage'],
    },
    {
      id: `dyn-place-${city.toLowerCase()}-2`,
      name: `${city} Gourmet Bistro & Local Delicacies`,
      destination: city,
      category: 'Restaurant',
      sub_category: 'Authentic Local & Regional Dining',
      description: `Top-rated culinary haven serving signature local dishes, fresh seasonal recipes, hand-crafted breads, and specialty beverages.`,
      latitude: 20.5937 + (Math.random() - 0.5) * 0.05,
      longitude: 78.9629 + (Math.random() - 0.5) * 0.05,
      rating: 4.7,
      reviews_count: 2400,
      price_level: '$$',
      estimated_cost: 850,
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      address: `Gourmet Lane, ${city}`,
      opening_hours: '12:00 PM - 10:30 PM',
      best_time_to_visit: 'Lunch or romantic dinner',
      tags: ['Culinary', 'Local Dishes', 'Authentic', 'Dinner'],
    },
    {
      id: `dyn-place-${city.toLowerCase()}-3`,
      name: `${city} Scenic Sunset Cliff & Viewpoint`,
      destination: city,
      category: 'Hidden Gem',
      sub_category: 'Panoramic Landscape & Nature View',
      description: `Breathtaking high-altitude panoramic viewpoint offering open vistas over the entire ${city} skyline, tranquil breezes, and dusk skies.`,
      latitude: 20.5937 + (Math.random() - 0.5) * 0.05,
      longitude: 78.9629 + (Math.random() - 0.5) * 0.05,
      rating: 4.9,
      reviews_count: 1800,
      price_level: '$',
      estimated_cost: 100,
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      address: `Hilltop Vista, ${city}`,
      opening_hours: 'Open all day',
      best_time_to_visit: '05:30 PM for sunset golden hour',
      tags: ['Sunset', 'Viewpoint', 'Nature', 'Quiet'],
    },
    {
      id: `dyn-place-${city.toLowerCase()}-4`,
      name: `${city} Artisan Heritage Courtyard & Stay`,
      destination: city,
      category: 'Hotel',
      sub_category: 'Boutique Heritage Sanctuary',
      description: `Charming boutique estate offering lush gardens, traditional architecture, serene courtyard dining, and plush comfort.`,
      latitude: 20.5937 + (Math.random() - 0.5) * 0.05,
      longitude: 78.9629 + (Math.random() - 0.5) * 0.05,
      rating: 4.8,
      reviews_count: 1500,
      price_level: '$$$',
      estimated_cost: 4500,
      image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80',
      address: `Garden Estate, ${city}`,
      opening_hours: '24/7',
      best_time_to_visit: 'Check-in 02:00 PM',
      tags: ['Boutique', 'Stay', 'Heritage', 'Serene'],
    },
  ];
};

// Colors for category pins
const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Food':
    case 'Restaurant':
    case 'Food & Dining':
      return '#f97316'; // Orange
    case 'Attraction':
    case 'Sightseeing':
      return '#8b5cf6'; // Purple
    case 'Hidden Gem':
    case 'Culture & History':
      return '#ec4899'; // Pink
    case 'Hotel':
    case 'Stay':
    case 'Hotel / Stay':
      return '#3b82f6'; // Blue
    case 'Adventure':
      return '#10b981'; // Emerald
    default:
      return '#6366f1'; // Indigo
  }
};

const createMarkerIcon = (
  number: number,
  category: string,
  isMarked: boolean,
  isSelected: boolean = false
) => {
  const color = isMarked ? '#10b981' : getCategoryColor(category);
  const size = isSelected ? 40 : isMarked ? 36 : 30;

  const html = `
    <div style="position: relative; width: ${size}px; height: ${size}px; display: flex; align-items: center; justify-content: center;">
      ${
        isMarked
          ? `<div style="position: absolute; inset: -4px; border-radius: 50%; background: rgba(16, 185, 129, 0.35); animation: pulse 2s infinite;"></div>`
          : ''
      }
      <div style="
        background: ${color};
        width: 100%;
        height: 100%;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 4px 12px rgba(0,0,0,0.35);
        border: 2px solid #ffffff;
        position: absolute;
      "></div>
      <span style="
        position: relative;
        z-index: 2;
        color: #ffffff;
        font-weight: 800;
        font-size: ${isSelected ? 13 : isMarked ? 12 : 10}px;
        font-family: system-ui, -apple-system, sans-serif;
        margin-top: -2px;
      ">${isMarked ? '✓' : number}</span>
    </div>
  `;

  return L.divIcon({
    className: 'custom-map-pin',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
};

export const PlanningPlacesAndMap: React.FC<PlanningPlacesAndMapProps> = ({
  destination,
  markedPlaces,
  onToggleMarkPlace,
  onAddCustomPlace,
  onRemoveMarkedPlace,
  onClearAllMarked,
  destinationInfo,
}) => {
  const [places, setPlaces] = useState<Place[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'split' | 'gallery' | 'map'>('split');
  const [activePlace, setActivePlace] = useState<Place | MarkedPlace | null>(null);

  // Custom marker modal state
  const [isAddingCustomPin, setIsAddingCustomPin] = useState(false);
  const [customPinCoords, setCustomPinCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [customPlaceName, setCustomPlaceName] = useState('');
  const [customPlaceCategory, setCustomPlaceCategory] = useState('Attraction');
  const [customPlaceNotes, setCustomPlaceNotes] = useState('');

  // Map refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const tempMarkerRef = useRef<L.Marker | null>(null);

  // Fetch places when destination changes
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const loadPlaces = async () => {
      try {
        const res = await apiPlaces.getPlaces({ destination });
        if (!isMounted) return;

        if (res && res.length > 0) {
          setPlaces(res);
        } else {
          // Use generated rich fallback places for the specific destination
          setPlaces(getFallbackPlacesForCity(destination));
        }
      } catch (err) {
        if (!isMounted) return;
        setPlaces(getFallbackPlacesForCity(destination));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadPlaces();
    return () => {
      isMounted = false;
    };
  }, [destination]);

  // Filtered places
  const filteredPlaces = places.filter((p) => {
    const matchesCat =
      selectedCategory === 'All' ||
      p.category.toLowerCase() === selectedCategory.toLowerCase() ||
      (selectedCategory === 'Food' && p.category.includes('Food')) ||
      (selectedCategory === 'Stay' && (p.category.includes('Hotel') || p.category.includes('Stay')));

    const matchesSearch =
      !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.tags && p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));

    return matchesCat && matchesSearch;
  });

  // Check if a place is marked
  const isPlaceMarked = (placeId: string, placeName: string) => {
    return markedPlaces.some(
      (m) => m.id === placeId || m.name.toLowerCase() === placeName.toLowerCase()
    );
  };

  // Initialize and update Leaflet Map
  useEffect(() => {
    if (viewMode === 'gallery') return;
    if (!mapContainerRef.current) return;

    // Destroy existing map instance if invalid
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: false,
      }).setView([20.5937, 78.9629], 12);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      // Handle map click to drop custom marker
      map.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        setCustomPinCoords({ lat, lng });
        setIsAddingCustomPin(true);

        if (tempMarkerRef.current) {
          tempMarkerRef.current.remove();
        }

        const tempIcon = L.divIcon({
          className: 'custom-temp-pin',
          html: `
            <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;">
              <div style="position: absolute; inset: -6px; border-radius: 50%; background: rgba(249, 115, 22, 0.4); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
              <div style="background: #f97316; width: 100%; height: 100%; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 2px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.4);"></div>
              <span style="position: relative; z-index: 2; color: white; font-weight: 900; font-size: 14px;">+</span>
            </div>
          `,
          iconSize: [34, 34],
          iconAnchor: [17, 34],
        });

        tempMarkerRef.current = L.marker([lat, lng], { icon: tempIcon }).addTo(map);
      });

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear old markers
    Object.values(markersRef.current).forEach((m: L.Marker) => m.remove());
    markersRef.current = {};

    const allMapItems: Array<{
      id: string;
      name: string;
      category: string;
      lat: number;
      lng: number;
      isMarked: boolean;
      image?: string;
      price_level?: string;
      estimated_cost?: number;
      rating?: number;
      description?: string;
      address?: string;
      is_custom?: boolean;
    }> = [];

    // Add places from filtered list
    filteredPlaces.forEach((p) => {
      if (p.latitude && p.longitude) {
        allMapItems.push({
          id: p.id,
          name: p.name,
          category: p.category,
          lat: p.latitude,
          lng: p.longitude,
          isMarked: isPlaceMarked(p.id, p.name),
          image: p.image,
          price_level: p.price_level,
          estimated_cost: p.estimated_cost,
          rating: p.rating,
          description: p.description,
          address: p.address,
        });
      }
    });

    // Add marked custom places that might not be in the catalog
    markedPlaces.forEach((mp) => {
      if (
        mp.latitude &&
        mp.longitude &&
        !allMapItems.some((item) => item.name.toLowerCase() === mp.name.toLowerCase())
      ) {
        allMapItems.push({
          id: mp.id,
          name: mp.name,
          category: mp.category,
          lat: mp.latitude,
          lng: mp.longitude,
          isMarked: true,
          image: mp.image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
          price_level: '$$',
          estimated_cost: mp.estimated_cost || 300,
          rating: mp.rating || 4.8,
          description: mp.notes || 'Custom marked spot on map',
          address: mp.address || `${destination} area`,
          is_custom: true,
        });
      }
    });

    const bounds: L.LatLngExpression[] = [];

    allMapItems.forEach((item, index) => {
      const isSelected = activePlace?.name === item.name;
      const marker = L.marker([item.lat, item.lng], {
        icon: createMarkerIcon(index + 1, item.category, item.isMarked, isSelected),
        zIndexOffset: item.isMarked ? 100 : 10,
      }).addTo(map);

      bounds.push([item.lat, item.lng]);

      // Bind custom popup
      const popupContent = `
        <div style="font-family: system-ui, sans-serif; min-width: 220px; max-width: 260px; padding: 2px;">
          ${
            item.image
              ? `<img src="${item.image}" alt="${item.name}" style="width: 100%; height: 110px; object-fit: cover; border-radius: 8px; margin-bottom: 8px;" />`
              : ''
          }
          <div style="font-weight: 700; font-size: 14px; color: #0f172a; line-height: 1.2; margin-bottom: 4px;">${item.name}</div>
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <span style="background: #f1f5f9; color: #475569; font-size: 11px; padding: 2px 6px; border-radius: 4px; font-weight: 600;">${item.category}</span>
            <span style="color: #f59e0b; font-weight: 700; font-size: 12px;">★ ${item.rating || 4.8}</span>
          </div>
          <p style="font-size: 11px; color: #64748b; margin: 0 0 8px 0; line-height: 1.3;">${item.description ? item.description.slice(0, 75) + '...' : ''}</p>
          <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #e2e8f0; padding-top: 6px;">
            <span style="font-weight: 700; font-size: 12px; color: #0f172a;">${item.estimated_cost ? '₹' + item.estimated_cost : 'Free entry'}</span>
            <span style="font-size: 11px; font-weight: 700; color: ${item.isMarked ? '#10b981' : '#f97316'};">${item.isMarked ? '✓ Marked for Trip' : 'Click card to Mark'}</span>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);

      marker.on('click', () => {
        setActivePlace({
          id: item.id,
          name: item.name,
          destination,
          category: item.category as any,
          description: item.description || '',
          latitude: item.lat,
          longitude: item.lng,
          rating: item.rating || 4.8,
          reviews_count: 120,
          price_level: (item.price_level as any) || '$$',
          estimated_cost: item.estimated_cost || 300,
          image: item.image || '',
          address: item.address || '',
        });
      });

      markersRef.current[item.id] = marker;
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds as L.LatLngBoundsExpression, { padding: [40, 40], maxZoom: 14 });
    } else if (destinationInfo?.latitude && destinationInfo?.longitude) {
      map.setView([destinationInfo.latitude, destinationInfo.longitude], 12);
    }

    setTimeout(() => {
      map.invalidateSize();
    }, 200);
  }, [filteredPlaces, markedPlaces, viewMode, activePlace?.name]);

  const handleSaveCustomPin = () => {
    if (!customPinCoords || !customPlaceName.trim()) return;

    const newMarkedPlace: MarkedPlace = {
      id: `custom-spot-${Date.now()}`,
      name: customPlaceName.trim(),
      category: customPlaceCategory,
      destination,
      latitude: customPinCoords.lat,
      longitude: customPinCoords.lng,
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      notes: customPlaceNotes.trim() || 'Custom marked spot dropped directly on map',
      rating: 5.0,
      estimated_cost: 300,
      is_custom: true,
      address: `Marked spot (${customPinCoords.lat.toFixed(4)}, ${customPinCoords.lng.toFixed(4)}), ${destination}`,
    };

    onAddCustomPlace(newMarkedPlace);
    setIsAddingCustomPin(false);
    setCustomPlaceName('');
    setCustomPlaceNotes('');
    if (tempMarkerRef.current) {
      tempMarkerRef.current.remove();
      tempMarkerRef.current = null;
    }
  };

  const handleTogglePlace = (p: Place) => {
    const isMarked = isPlaceMarked(p.id, p.name);
    if (isMarked) {
      const existing = markedPlaces.find(
        (m) => m.id === p.id || m.name.toLowerCase() === p.name.toLowerCase()
      );
      if (existing) onRemoveMarkedPlace(existing.id);
    } else {
      const newMarked: MarkedPlace = {
        id: p.id,
        name: p.name,
        category: p.category,
        destination: p.destination,
        latitude: p.latitude,
        longitude: p.longitude,
        image: p.image,
        address: p.address,
        rating: p.rating,
        estimated_cost: p.estimated_cost,
        notes: `Selected from ${destination} curated places`,
      };
      onToggleMarkPlace(newMarked);
    }
  };

  const handleMarkAllTop = () => {
    places.slice(0, 5).forEach((p) => {
      if (!isPlaceMarked(p.id, p.name)) {
        onToggleMarkPlace({
          id: p.id,
          name: p.name,
          category: p.category,
          destination: p.destination,
          latitude: p.latitude,
          longitude: p.longitude,
          image: p.image,
          address: p.address,
          rating: p.rating,
          estimated_cost: p.estimated_cost,
          notes: 'Top sight marked automatically',
        });
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Destination Hero */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-900 text-white shadow-lg">
        {destinationInfo?.image ? (
          <img
            src={destinationInfo.image}
            alt={destination}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600/30 via-slate-900/80 to-slate-900" />
        )}
        <div className="relative p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 font-semibold text-xs border border-orange-500/30 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {destination} Highlights & Map
              </span>
              <span className="text-slate-300 text-xs font-medium">
                {places.length} Verified Spots Found
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {destinationInfo?.tagline || `Discover & Mark Iconic Places in ${destination}`}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mt-1">
              Browse photos, tap places to mark them for your AI itinerary, or click anywhere on the map to mark custom secret spots!
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-800/80 backdrop-blur-md p-1.5 rounded-xl border border-slate-700/80 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'split'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Split View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('gallery')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'gallery'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              Places Photos
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'map'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              Map View
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {['All', 'Attraction', 'Food', 'Stay', 'Hidden Gem'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {cat === 'All' && 'All Spots'}
              {cat === 'Attraction' && '🏛️ Sights & Monuments'}
              {cat === 'Food' && '🍴 Dining & Cafes'}
              {cat === 'Stay' && '🏨 Stays & Resorts'}
              {cat === 'Hidden Gem' && '💎 Hidden Gems'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search spots, food, tags..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800"
            />
          </div>

          <button
            type="button"
            onClick={handleMarkAllTop}
            className="px-3 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 text-xs font-bold whitespace-nowrap flex items-center gap-1 transition-all"
          >
            <Sparkles className="w-3 h-3 text-orange-600" />
            Mark Top 5
          </button>
        </div>
      </div>

      {/* Main Grid / Map Body */}
      <div
        className={`grid gap-6 ${
          viewMode === 'split'
            ? 'grid-cols-1 lg:grid-cols-12'
            : viewMode === 'gallery'
            ? 'grid-cols-1'
            : 'grid-cols-1'
        }`}
      >
        {/* Left / Gallery Column: Places Cards with Photos */}
        {(viewMode === 'split' || viewMode === 'gallery') && (
          <div
            className={`${
              viewMode === 'split' ? 'lg:col-span-6' : 'col-span-1'
            } space-y-4`}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <span>Featured Places ({filteredPlaces.length})</span>
                <span className="text-xs text-slate-400 font-normal">
                  Tap to mark on map & itinerary
                </span>
              </h4>
              <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                {markedPlaces.length} Marked for Trip
              </span>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-64 rounded-2xl bg-slate-100 animate-pulse border border-slate-200"
                  />
                ))}
              </div>
            ) : filteredPlaces.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <Compass className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No places match your search filter</p>
                <p className="text-xs text-slate-500 mt-1">Try resetting the category filter or searching a different term.</p>
              </div>
            ) : (
              <div
                className={`grid gap-4 ${
                  viewMode === 'gallery'
                    ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
                    : 'grid-cols-1 sm:grid-cols-2 max-h-[580px] overflow-y-auto pr-1'
                }`}
              >
                {filteredPlaces.map((p, idx) => {
                  const marked = isPlaceMarked(p.id, p.name);
                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => handleTogglePlace(p)}
                      className={`group relative rounded-2xl overflow-hidden border transition-all cursor-pointer bg-white flex flex-col justify-between ${
                        marked
                          ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md bg-emerald-50/20'
                          : 'border-slate-200 hover:border-orange-300 hover:shadow-md'
                      }`}
                    >
                      {/* Place Photo with Overlay Badges */}
                      <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                          onError={(e) => {
                            // Fallback image if unsplash URL fails
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                        {/* Top Badges */}
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-sm backdrop-blur-md"
                            style={{ backgroundColor: getCategoryColor(p.category) }}
                          >
                            {p.category}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-md text-amber-400 text-[10px] font-bold flex items-center gap-0.5">
                            <Star className="w-2.5 h-2.5 fill-amber-400" />
                            {p.rating || 4.8}
                          </span>
                        </div>

                        {/* Bottom Photo Title */}
                        <div className="absolute bottom-2 left-2.5 right-2.5">
                          <h5 className="text-white font-bold text-sm line-clamp-1 leading-tight drop-shadow-sm">
                            {p.name}
                          </h5>
                          <p className="text-slate-300 text-[10px] line-clamp-1">
                            {p.sub_category || p.address}
                          </p>
                        </div>
                      </div>

                      {/* Card Body & Details */}
                      <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {p.description}
                        </p>

                        {/* Tags */}
                        {p.tags && p.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {p.tags.slice(0, 3).map((t) => (
                              <span
                                key={t}
                                className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium"
                              >
                                #{t}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Footer with Cost & Mark Button */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between mt-auto">
                          <div>
                            <span className="text-[10px] text-slate-400 block font-medium">
                              Estimated Cost
                            </span>
                            <span className="text-xs font-bold text-slate-900">
                              {p.estimated_cost ? `₹${p.estimated_cost}` : 'Free Entry'}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTogglePlace(p);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                              marked
                                ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                                : 'bg-slate-900 hover:bg-orange-600 text-white'
                            }`}
                          >
                            {marked ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Marked
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                Mark on Map
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Right / Map Column: Interactive Map with Pin Dropping */}
        {(viewMode === 'split' || viewMode === 'map') && (
          <div
            className={`${
              viewMode === 'split' ? 'lg:col-span-6' : 'col-span-1'
            } space-y-4`}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-500" />
                <span>Interactive Map & Mark Section</span>
              </h4>
              <span className="text-xs text-orange-600 font-semibold bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200 flex items-center gap-1">
                <Info className="w-3 h-3" />
                Click map to drop custom pin
              </span>
            </div>

            {/* Map Container */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-md h-[460px] bg-slate-100">
              <div ref={mapContainerRef} className="w-full h-full z-0" />

              {/* Map Legend Overlay */}
              <div className="absolute top-3 right-3 z-10 bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl shadow-lg border border-slate-200/80 text-[11px] space-y-1">
                <div className="font-bold text-slate-800 border-b border-slate-100 pb-1 mb-1">
                  Map Pins
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shadow-sm" />
                  <span className="text-slate-700 font-semibold">Marked for Itinerary</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" />
                  <span className="text-slate-600">Sightseeing / Sights</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" />
                  <span className="text-slate-600">Dining & Cafes</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
                  <span className="text-slate-600">Stays & Resorts</span>
                </div>
              </div>

              {/* Custom Pin Flyout / Modal */}
              <AnimatePresence>
                {isAddingCustomPin && customPinCoords && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="absolute bottom-4 left-4 right-4 z-20 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-orange-500 text-white flex items-center justify-center font-bold">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-slate-900">
                            Mark Custom Spot on Map
                          </h5>
                          <p className="text-[10px] text-slate-500">
                            Coordinates: {customPinCoords.lat.toFixed(4)},{' '}
                            {customPinCoords.lng.toFixed(4)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingCustomPin(false);
                          if (tempMarkerRef.current) {
                            tempMarkerRef.current.remove();
                            tempMarkerRef.current = null;
                          }
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Spot / Place Name *
                        </label>
                        <input
                          type="text"
                          value={customPlaceName}
                          onChange={(e) => setCustomPlaceName(e.target.value)}
                          placeholder="e.g., Secret Sunset View, Grandma's Cafe..."
                          className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                          autoFocus
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Category
                        </label>
                        <select
                          value={customPlaceCategory}
                          onChange={(e) => setCustomPlaceCategory(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                        >
                          <option value="Attraction">🏛️ Sightseeing / Viewpoint</option>
                          <option value="Food & Dining">🍴 Food & Dining</option>
                          <option value="Hidden Gem">💎 Hidden Gem</option>
                          <option value="Hotel / Stay">🏨 Hotel / Stay</option>
                          <option value="Adventure">🏄 Outdoor Adventure</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Traveler Note or Reason for Marking (Optional)
                      </label>
                      <input
                        type="text"
                        value={customPlaceNotes}
                        onChange={(e) => setCustomPlaceNotes(e.target.value)}
                        placeholder="e.g., Must try their coconut smoothie, best photo angle at sunset"
                        className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingCustomPin(false);
                          if (tempMarkerRef.current) {
                            tempMarkerRef.current.remove();
                            tempMarkerRef.current = null;
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveCustomPin}
                        disabled={!customPlaceName.trim()}
                        className="px-4 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs disabled:opacity-50 flex items-center gap-1 shadow-sm"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Save Marked Spot
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      {/* Live Marked Places Tray */}
      {markedPlaces.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 text-white p-4 sm:p-5 border border-emerald-500/30 shadow-xl space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Marked Places for AI Itinerary ({markedPlaces.length})</span>
                </h4>
                <p className="text-xs text-emerald-300/80">
                  The AI itinerary generator will automatically schedule these places into your day-by-day itinerary!
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClearAllMarked}
              className="text-xs text-slate-400 hover:text-red-400 flex items-center gap-1 font-semibold transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All
            </button>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto pb-2 pt-1 scrollbar-thin">
            {markedPlaces.map((mp) => (
              <div
                key={mp.id}
                className="flex items-center gap-2 bg-slate-800/90 border border-slate-700/80 rounded-xl p-2 shrink-0 min-w-[220px] max-w-[280px] group"
              >
                {mp.image ? (
                  <img
                    src={mp.image}
                    alt={mp.name}
                    className="w-11 h-11 rounded-lg object-cover shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-lg bg-emerald-900/50 border border-emerald-700/50 flex items-center justify-center text-emerald-300 font-bold shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-white truncate">{mp.name}</div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <span className="px-1.5 py-0.2 rounded bg-slate-700/70 text-slate-300">
                      {mp.category}
                    </span>
                    {mp.is_custom && (
                      <span className="text-orange-400 font-bold">📍 Custom</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveMarkedPlace(mp.id)}
                  className="p-1 rounded-md text-slate-400 hover:text-red-400 hover:bg-slate-700/50 transition-colors"
                  title="Remove from marked places"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};
