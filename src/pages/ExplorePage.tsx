import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Star,
  Bookmark,
  Sparkles,
  ArrowRight,
  Filter,
  Compass,
  Check,
  Plus,
  Info,
  Utensils,
  ShieldAlert,
} from 'lucide-react';
import { Place, DestinationInfo } from '../types';
import { apiPlaces } from '../services/api';
import { useCurrentTrip } from '../contexts/TripContext';
import { DESTINATIONS_KNOWLEDGE, scorePlaceForTrip } from '../lib/tripPersonalization';
import { formatCurrency } from '../lib/utils';

export const ExplorePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentTrip, addSpotToDay, selectedDayNumber } = useCurrentTrip();

  const [destinations, setDestinations] = useState<DestinationInfo[]>([]);
  const [places, setPlaces] = useState<Place[]>([]);
  const [savedPlaceIds, setSavedPlaceIds] = useState<string[]>([]);
  const [selectedDestination, setSelectedDestination] = useState<string>(
    searchParams.get('dest') || (currentTrip ? currentTrip.destination : 'Goa')
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [addingPlaceId, setAddingPlaceId] = useState<string | null>(null);

  useEffect(() => {
    const fetchInitial = async () => {
      setIsLoading(true);
      try {
        const dests = await apiPlaces.getDestinations();
        setDestinations(dests);
        const pList = await apiPlaces.getPlaces({
          destination: selectedDestination,
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
        });
        setPlaces(pList);
        const saved = await apiPlaces.getSavedPlaces();
        setSavedPlaceIds(saved.map((s) => s.place_id));
      } catch (err) {
        console.warn('Explore load error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitial();
  }, [selectedDestination, selectedCategory]);

  const toggleSavePlace = async (placeId: string) => {
    const isSaved = savedPlaceIds.includes(placeId);
    if (isSaved) {
      setSavedPlaceIds((prev) => prev.filter((id) => id !== placeId));
      await apiPlaces.removeSavedPlace(placeId).catch(() => {});
    } else {
      setSavedPlaceIds((prev) => [...prev, placeId]);
      await apiPlaces.savePlace(placeId).catch(() => {});
    }
  };

  const handleAddToActiveTrip = async (place: Place) => {
    if (!currentTrip) {
      navigate(`/create-trip?destination=${place.destination}`);
      return;
    }

    setAddingPlaceId(place.id);
    const day =
      currentTrip.itinerary_days?.find((d) => d.day_number === selectedDayNumber) ||
      currentTrip.itinerary_days?.[0];

    if (day) {
      await addSpotToDay(day.id, {
        id: place.id,
        name: place.name,
        category: place.category,
        description: place.description,
        image: place.image || '',
        rating: place.rating,
        reviews_count: place.reviews_count,
        estimated_cost: place.estimated_cost,
        address: place.address,
        tags: place.tags,
        destination: place.destination,
      });
    }
    setAddingPlaceId(null);
  };

  const categories = ['All', 'Attraction', 'Restaurant', 'Hotel', 'Hidden Gem'];

  const filteredPlaces = places.filter((p) => {
    if (!searchQuery) return true;
    return (
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const activeDestInfo = destinations.find(
    (d) => d.name.toLowerCase() === selectedDestination.toLowerCase()
  );

  const destinationMeta = DESTINATIONS_KNOWLEDGE[selectedDestination] || null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Title & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">Discovery Hub</span>
          <h1 className="text-3xl font-extrabold text-slate-900 font-display">
            Explore Destinations & Places
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse authentic landmarks, culinary secrets, local culture, and scored spots.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search attractions, food, hotels..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-xs font-semibold focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Destination Selector Tabs */}
      <div className="space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
          Select Destination:
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {destinations.map((d) => {
            const isSelected = selectedDestination.toLowerCase() === d.name.toLowerCase();
            return (
              <button
                type="button"
                key={d.name}
                onClick={() => setSelectedDestination(d.name)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all shrink-0 flex items-center gap-2 border ${
                  isSelected
                    ? 'border-orange-600 bg-orange-600 text-white shadow-md shadow-orange-600/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{d.name}, {d.country}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Destination Hero Banner */}
      {activeDestInfo && (
        <div className="relative rounded-3xl overflow-hidden shadow-md bg-slate-900 text-white p-6 sm:p-8">
          <div className="absolute inset-0 -z-10">
            <img
              src={activeDestInfo.cover_image}
              alt={activeDestInfo.name}
              className="w-full h-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-transparent" />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <span className="text-xs uppercase font-bold text-orange-400">Destination Guide</span>
              <h2 className="text-2xl sm:text-3xl font-bold font-display">
                {activeDestInfo.name}, {activeDestInfo.country}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{activeDestInfo.tagline}</p>
              <div className="flex flex-wrap gap-3 pt-2 text-xs text-slate-300">
                <span>🗓️ Best Time: <strong>{activeDestInfo.best_time}</strong></span>
                <span>💰 Avg Budget: <strong>{activeDestInfo.avg_budget}</strong></span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate(`/create-trip?destination=${activeDestInfo.name}`)}
              className="px-5 py-3 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-lg flex items-center gap-2 self-start sm:self-auto shrink-0 transition-transform active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-yellow-200" />
              <span>Plan AI Trip to {activeDestInfo.name}</span>
            </button>
          </div>
        </div>
      )}

      {/* Destination Knowledge & Must Try Food Highlights */}
      {destinationMeta && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <Utensils className="w-4 h-4 text-amber-600" />
              <span>Must-Try Local Delicacies</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {destinationMeta.must_try_foods.join(', ')}
            </p>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <Info className="w-4 h-4 text-emerald-600" />
              <span>Local Etiquette & Advice</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {destinationMeta.local_etiquette[0] || 'Respect local customs and dress codes.'}
            </p>
          </div>

          <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
              <ShieldAlert className="w-4 h-4 text-blue-600" />
              <span>Emergency Contacts</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Police: {destinationMeta.emergency_contacts.police} • Ambulance: {destinationMeta.emergency_contacts.ambulance}
            </p>
          </div>
        </div>
      )}

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            type="button"
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedCategory === cat
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {cat === 'All' ? '🌟 All Highlights' : cat}
          </button>
        ))}
      </div>

      {/* Places Grid */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-400 font-semibold text-xs">
          Loading places...
        </div>
      ) : filteredPlaces.length === 0 ? (
        <div className="py-16 text-center text-slate-500 font-semibold text-xs">
          No places found matching your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlaces.map((place) => {
            const isSaved = savedPlaceIds.includes(place.id);
            const isAdding = addingPlaceId === place.id;

            // Score with current trip if matches
            const scored = currentTrip
              ? scorePlaceForTrip(place, currentTrip)
              : null;

            return (
              <div
                key={place.id}
                className="group bg-white rounded-3xl border border-slate-200/80 overflow-hidden hover:shadow-xl transition-all flex flex-col justify-between"
              >
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img
                    src={
                      place.image ||
                      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80'
                    }
                    alt={place.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold">
                    {place.category}
                  </span>

                  {scored?.matchScore && (
                    <span className="absolute top-3 right-12 px-2.5 py-1 rounded-lg bg-orange-600/90 backdrop-blur-md text-white text-[10px] font-extrabold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-orange-200" />
                      <span>{scored.matchScore}% Match</span>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleSavePlace(place.id)}
                    className="absolute top-3 right-3 p-2 rounded-xl bg-white/90 backdrop-blur-md text-slate-700 hover:text-orange-600 transition-colors shadow-xs"
                    title={isSaved ? 'Saved in Bookmarks' : 'Bookmark Place'}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-orange-600 text-orange-600' : ''}`} />
                  </button>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
                    <span className="flex items-center gap-1 font-bold bg-amber-500/90 px-2 py-0.5 rounded-md">
                      <Star className="w-3 h-3 fill-white text-white" />
                      {place.rating}
                    </span>
                    <span className="font-bold">
                      {place.estimated_cost === 0 ? 'Free' : formatCurrency(place.estimated_cost, 'INR')}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-base text-slate-900 line-clamp-1">{place.name}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {place.description}
                    </p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-orange-500 shrink-0" />
                      <span className="truncate">{place.address}</span>
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {place.tags.slice(0, 2).map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-600">
                          {t}
                        </span>
                      ))}
                    </div>

                    {currentTrip ? (
                      <button
                        type="button"
                        onClick={() => handleAddToActiveTrip(place)}
                        disabled={isAdding}
                        className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1 shrink-0 active:scale-95"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{isAdding ? 'Adding...' : `Add to Day ${selectedDayNumber}`}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate(`/create-trip?destination=${place.destination}`)}
                        className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Plan Trip</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
