import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { TravelWiseLogo } from '../components/common/TravelWiseLogo';
import {
  MapPin,
  Compass,
  ArrowRight,
  ShieldCheck,
  Globe,
  Star,
  Search,
  Check,
  Calendar,
  Wallet,
  Clock,
  Navigation,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const CURATED_JOURNEYS = [
  {
    name: 'Goa',
    region: 'Coastal India',
    tagline: 'Sun-drenched secluded coves, Portuguese heritage villas & coastal gastronomy',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
    duration: '5 Days',
    style: 'Coastal & Heritage',
    fromCost: '₹32,000',
    highlight: 'Private spice estate & sunset cruise',
  },
  {
    name: 'Kerala',
    region: 'South India',
    tagline: 'Misty tea sanctuaries, emerald backwaters & serene Ayurvedic wellness retreats',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
    duration: '6 Days',
    style: 'Slow Living & Nature',
    fromCost: '₹38,000',
    highlight: 'Heritage houseboat & cardamom hills',
  },
  {
    name: 'Darjeeling',
    region: 'Eastern Himalayas',
    tagline: 'Colonial tea estates, sunrise over Mt. Kanchenjunga & alpine train trails',
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
    duration: '4 Days',
    style: 'Mountain Serenity',
    fromCost: '₹26,000',
    highlight: 'Single-estate tea tastings & monastery walks',
  },
  {
    name: 'Jaipur',
    region: 'Rajasthan',
    tagline: 'Amber-hued palaces, royal astronomical observatories & artisanal textile bazaars',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80',
    duration: '4 Days',
    style: 'Royal Heritage',
    fromCost: '₹28,500',
    highlight: 'Private heritage palace walk & courtyard dining',
  },
];

const PILLARS = [
  {
    title: 'Intelligent Itinerary Curation',
    description: 'Bespoke daily schedules mathematically balanced for travel pace, opening hours, and personal inclinations.',
    badge: 'Precision',
  },
  {
    title: 'Geographic Route Optimization',
    description: 'Every activity is clustered logically across districts to preserve your time and eliminate transit friction.',
    badge: 'Clarity',
  },
  {
    title: 'Real-Time Travel Concierge',
    description: 'An AI-powered companion aware of your active itinerary, nearby culinary spots, and unexpected weather changes.',
    badge: 'Composure',
  },
  {
    title: 'Balanced Budget Architecture',
    description: 'Complete transparency into lodging, transport, dining, and admission with real-time expense calibration.',
    badge: 'Control',
  },
];

export const LandingPage: React.FC = () => {
  const [searchDestination, setSearchDestination] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchDestination.trim()) {
      navigate(`/create-trip?destination=${encodeURIComponent(searchDestination.trim())}`);
    } else {
      navigate('/create-trip');
    }
  };

  return (
    <div className="space-y-20 lg:space-y-28 pb-20">
      {/* 1. Hero Section - Luxury Editorial Treatment */}
      <section className="relative pt-6 sm:pt-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-3xl sm:rounded-[2rem] overflow-hidden bg-[#071F18] border border-[#0B3D2E] shadow-2xl min-h-[580px] lg:min-h-[640px] flex items-center">
          {/* Large Hero Background Image with Forest Overlay */}
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=85"
              alt="Luxury Coastal Escape"
              className="w-full h-full object-cover object-center filter brightness-90 transform scale-102 transition-transform duration-1000"
            />
            {/* Elegant dark forest green vignette overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#071F18]/95 via-[#071F18]/80 to-[#0B3D2E]/40" />
            <div className="absolute inset-0 bg-radial-at-c from-transparent via-[#071F18]/30 to-[#071F18]/90" />
          </div>

          {/* Hero Content */}
          <div className="relative z-10 max-w-3xl px-6 sm:px-12 lg:px-16 py-16 space-y-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B3D2E]/80 backdrop-blur-md border border-[#C8A96B]/40 text-[#C8A96B] text-xs font-medium tracking-widest uppercase">
                <TravelWiseLogo variant="emblem" size="xs" theme="dark" className="w-3.5 h-3.5" />
                <span>TravelWise Concierge</span>
              </div>

              <h1 className="font-serif-title text-4xl sm:text-6xl lg:text-7xl font-medium text-[#F7F5EF] tracking-tight leading-[1.08]">
                Travel smarter. <br />
                <span className="italic font-light text-[#DFCA9B]">Experience more.</span>
              </h1>
            </div>

            <p className="text-base sm:text-lg text-[#E3E7E2]/90 max-w-xl font-light leading-relaxed">
              Your intelligent travel companion for personalized journeys designed around you.
              Thoughtfully curated itineraries, effortless pace, and refined local discoveries.
            </p>

            {/* Concierge Search Bar */}
            <div className="space-y-3 pt-2">
              <form
                onSubmit={handleSearchSubmit}
                className="bg-[#FAF9F5] p-2 rounded-2xl border border-[#E3E7E2] shadow-xl flex flex-col sm:flex-row items-center gap-2 max-w-xl"
              >
                <div className="flex items-center gap-3 px-3.5 py-2.5 w-full flex-1">
                  <MapPin className="w-5 h-5 text-[#0B3D2E] shrink-0" />
                  <input
                    type="text"
                    value={searchDestination}
                    onChange={(e) => setSearchDestination(e.target.value)}
                    placeholder="Where will you go? (e.g. Goa, Kerala, Darjeeling...)"
                    className="w-full text-sm sm:text-base font-normal text-[#18221E] placeholder:text-[#66736C] bg-transparent outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#0B3D2E] hover:bg-[#176B50] text-[#F7F5EF] font-medium text-sm shadow-sm flex items-center justify-center gap-2 transition-all duration-200 active:scale-98 shrink-0"
                >
                  <TravelWiseLogo variant="emblem" size="xs" theme="dark" className="w-4 h-4" />
                  <span>Plan My Journey</span>
                </button>
              </form>

              {/* Popular Curations */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#E3E7E2]/80 pt-1">
                <span className="font-medium text-[#C8A96B]">Popular:</span>
                {['Goa', 'Kerala', 'Darjeeling', 'Jaipur', 'Sikkim'].map((city) => (
                  <button
                    type="button"
                    key={city}
                    onClick={() => navigate(`/create-trip?destination=${city}`)}
                    className="px-2.5 py-1 rounded-lg bg-[#0B3D2E]/60 hover:bg-[#176B50] text-[#F7F5EF] border border-[#C8A96B]/20 text-xs font-normal transition-colors"
                  >
                    {city}
                  </button>
                ))}
                <Link
                  to="/explore"
                  className="ml-auto text-xs text-[#DFCA9B] hover:text-white font-medium flex items-center gap-1 transition-colors"
                >
                  Explore destinations <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Section - Journeys Worth Taking */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-4 border-b border-[#E3E7E2]">
          <div className="space-y-1">
            <span className="text-xs font-medium text-[#C8A96B] uppercase tracking-widest">Curated Escapes</span>
            <h2 className="font-serif-title text-3xl sm:text-4xl text-[#0B3D2E]">
              Journeys Worth Taking
            </h2>
            <p className="text-sm text-[#66736C] font-light">
              Distinctive destinations crafted with thoughtful pacing and local immersion.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#0B3D2E] hover:text-[#176B50] transition-colors"
          >
            <span>View All Curations</span>
            <ArrowRight className="w-4 h-4 text-[#C8A96B]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CURATED_JOURNEYS.map((journey) => (
            <div
              key={journey.name}
              className="group bg-white rounded-2xl overflow-hidden border border-[#E3E7E2] hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={journey.image}
                  alt={journey.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071F18]/80 via-transparent to-transparent" />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#071F18]/80 backdrop-blur-md border border-[#C8A96B]/30 text-[#C8A96B] text-[11px] font-medium">
                  {journey.duration}
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <span className="text-[10px] uppercase tracking-widest text-[#DFCA9B] font-light block">
                    {journey.region}
                  </span>
                  <h3 className="font-serif-title text-2xl font-medium text-[#F7F5EF]">{journey.name}</h3>
                </div>
              </div>

              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <p className="text-xs text-[#66736C] font-light leading-relaxed">{journey.tagline}</p>

                <div className="space-y-3 pt-2 border-t border-[#E3E7E2]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#66736C]">Style</span>
                    <span className="font-medium text-[#18221E]">{journey.style}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#66736C]">Est. Investment</span>
                    <span className="font-semibold text-[#0B3D2E]">{journey.fromCost}</span>
                  </div>

                  <Link
                    to={`/create-trip?destination=${journey.name}`}
                    className="mt-2 w-full py-2.5 rounded-xl bg-[#F7F5EF] hover:bg-[#0B3D2E] hover:text-[#F7F5EF] text-[#0B3D2E] border border-[#E3E7E2] text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
                  >
                    <TravelWiseLogo variant="emblem" size="xs" className="w-3.5 h-3.5" />
                    <span>Plan This Journey</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Beyond the Ordinary - Hidden Gems & Concierge Standard */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0B3D2E] rounded-3xl p-8 sm:p-12 lg:p-16 text-[#F7F5EF] border border-[#07261D] relative overflow-hidden shadow-xl">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#176B50] text-[#DFCA9B] text-xs font-medium border border-[#C8A96B]/30">
                <TravelWiseLogo variant="emblem" size="xs" theme="dark" className="w-3.5 h-3.5" />
                <span>Beyond the Ordinary</span>
              </div>
              <h2 className="font-serif-title text-3xl sm:text-5xl font-medium tracking-tight text-[#F7F5EF] leading-tight">
                Places worth discovering. <br />
                <span className="text-[#C8A96B] italic font-normal">Moments designed to linger.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#E3E7E2] font-light leading-relaxed max-w-lg">
                TravelWise bypasses generic tourist checklists to curate exceptional heritage stays, private sunset
                viewpoints, and authentic culinary secrets vetted for memorable journeys.
              </p>
              <div className="pt-2">
                <Link
                  to="/create-trip"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#C8A96B] hover:bg-[#DFCA9B] text-[#071F18] font-semibold text-sm transition-colors shadow-md"
                >
                  <TravelWiseLogo variant="emblem" size="xs" className="w-4 h-4" />
                  <span>Begin Personal Curation</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PILLARS.map((pillar, idx) => (
                <div
                  key={idx}
                  className="bg-[#071F18]/80 backdrop-blur-md rounded-2xl p-5 border border-[#176B50]/60 space-y-2.5"
                >
                  <span className="text-[10px] font-medium tracking-widest uppercase px-2 py-0.5 rounded-md bg-[#0B3D2E] text-[#C8A96B] border border-[#C8A96B]/20 inline-block">
                    {pillar.badge}
                  </span>
                  <h3 className="font-serif-title text-lg font-medium text-[#F7F5EF]">{pillar.title}</h3>
                  <p className="text-xs text-[#8E9C95] font-light leading-relaxed">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Editorial Invitation Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="bg-white rounded-3xl p-10 sm:p-16 border border-[#E3E7E2] shadow-sm space-y-6 max-w-4xl mx-auto flex flex-col items-center">
          <TravelWiseLogo variant="full" size="md" />
          <div className="space-y-2">
            <h2 className="font-serif-title text-3xl sm:text-4xl text-[#0B3D2E] font-medium">
              Your next chapter is waiting.
            </h2>
            <p className="text-sm sm:text-base text-[#66736C] font-light max-w-lg mx-auto leading-relaxed">
              Experience the tranquility of bespoke travel planning tailored precisely to your schedule,
              budget, and taste.
            </p>
          </div>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/create-trip"
              className="px-7 py-3.5 rounded-xl bg-[#0B3D2E] hover:bg-[#176B50] text-[#F7F5EF] font-medium text-sm shadow-sm transition-all active:scale-98 flex items-center gap-2"
            >
              <TravelWiseLogo variant="emblem" size="xs" theme="dark" className="w-4 h-4" />
              <span>Plan My Journey</span>
            </Link>
            <Link
              to="/explore"
              className="px-6 py-3.5 rounded-xl bg-[#F7F5EF] hover:bg-[#E3E7E2] text-[#18221E] font-medium text-sm border border-[#E3E7E2] transition-colors"
            >
              <span>Explore Escapes</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
