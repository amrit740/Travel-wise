import React from 'react';
import { Link } from 'react-router-dom';
import { TravelWiseLogo } from '../common/TravelWiseLogo';
import { Globe, Compass, Shield, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#071F18] text-[#E3E7E2] border-t border-[#0B3D2E] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Col 1: Brand & Tagline */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-block focus:outline-none">
              <TravelWiseLogo variant="horizontal" size="lg" theme="dark" />
            </Link>
            <p className="text-sm text-[#8E9C95] max-w-sm leading-relaxed font-light">
              Travel smarter. Experience more. Your intelligent travel companion for bespoke journeys designed around you with tailored itineraries and refined concierge guidance.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2 text-xs text-[#8E9C95]">
              <span className="inline-flex items-center gap-1.5 bg-[#0B2A20] px-3 py-1 rounded-full text-[#C8A96B] border border-[#C8A96B]/30">
                <TravelWiseLogo variant="emblem" size="xs" theme="dark" className="w-3.5 h-3.5" /> Intelligent Concierge
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[#0B2A20] px-3 py-1 rounded-full text-[#E3E7E2] border border-[#176B50]">
                <Globe className="w-3.5 h-3.5 text-[#208766]" /> Global Curations
              </span>
            </div>
          </div>

          {/* Col 2: Top Destinations */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C8A96B] mb-4">Curated Escapes</h4>
            <ul className="space-y-2.5 text-sm text-[#8E9C95]">
              <li>
                <Link to="/explore?dest=Goa" className="hover:text-[#F7F5EF] transition-colors">
                  Goa • Coastal Serenity
                </Link>
              </li>
              <li>
                <Link to="/explore?dest=Kerala" className="hover:text-[#F7F5EF] transition-colors">
                  Kerala • Backwaters & Hills
                </Link>
              </li>
              <li>
                <Link to="/explore?dest=Darjeeling" className="hover:text-[#F7F5EF] transition-colors">
                  Darjeeling • Tea & Himalayas
                </Link>
              </li>
              <li>
                <Link to="/explore?dest=Jaipur" className="hover:text-[#F7F5EF] transition-colors">
                  Jaipur • Royal Heritage
                </Link>
              </li>
              <li>
                <Link to="/explore?dest=Kolkata" className="hover:text-[#F7F5EF] transition-colors">
                  Kolkata • Culture & Cuisine
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Features */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C8A96B] mb-4">The Experience</h4>
            <ul className="space-y-2.5 text-sm text-[#8E9C95]">
              <li>
                <Link to="/create-trip" className="hover:text-[#F7F5EF] transition-colors">
                  Plan My Journey
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-[#F7F5EF] transition-colors">
                  Beyond the Ordinary
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#F7F5EF] transition-colors">
                  Personal Concierge
                </Link>
              </li>
              <li>
                <Link to="/saved" className="hover:text-[#F7F5EF] transition-colors">
                  Curated Bookmarks
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="hover:text-[#F7F5EF] transition-colors">
                  Journey Insights
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Quick Start */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C8A96B] mb-4">Start Planning</h4>
            <p className="text-xs text-[#8E9C95] mb-4 leading-relaxed">
              Your next chapter is waiting to be crafted with thoughtful detail.
            </p>
            <Link
              to="/create-trip"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#176B50] hover:bg-[#208766] text-[#F7F5EF] text-xs font-medium border border-[#C8A96B]/30 shadow-md transition-colors"
            >
              <TravelWiseLogo variant="emblem" size="xs" theme="dark" className="w-3.5 h-3.5" />
              Plan My Journey
            </Link>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#0B3D2E] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E9C95]">
          <p>© {new Date().getFullYear()} Travel Wise. Travel smarter. Experience more.</p>
          <div className="flex items-center gap-6">
            <span>Crafted for discerning travelers</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
