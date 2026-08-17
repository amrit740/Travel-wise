import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { checkIsAdmin } from '../../lib/adminService';
import { TravelWiseLogo } from '../common/TravelWiseLogo';
import { Home, Compass, Luggage, User, Shield } from 'lucide-react';

export const MobileNav: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const isAdmin = checkIsAdmin(user);

  const isActive = (path: string) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F7F5EF]/95 backdrop-blur-lg border-t border-[#E3E7E2] px-3 py-2 shadow-lg no-print">
      <div className="flex items-center justify-around">
        <Link
          to="/"
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-xs font-medium ${
            isActive('/') ? 'text-[#0B3D2E] font-semibold' : 'text-[#66736C] hover:text-[#18221E]'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Discover</span>
        </Link>

        <Link
          to="/explore"
          className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-xs font-medium ${
            isActive('/explore') ? 'text-[#0B3D2E] font-semibold' : 'text-[#66736C] hover:text-[#18221E]'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span>Explore</span>
        </Link>

        <Link
          to="/create-trip"
          className="flex flex-col items-center -mt-5"
        >
          <div className="w-12 h-12 rounded-full bg-white text-[#0B3D2E] flex items-center justify-center border-2 border-[#C8A96B] shadow-md active:scale-95 transition-transform p-1.5">
            <TravelWiseLogo variant="emblem" size="xs" className="w-7 h-7" />
          </div>
          <span className="text-[10px] font-semibold text-[#0B3D2E] mt-0.5">Plan</span>
        </Link>

        {isAuthenticated ? (
          <>
            <Link
              to="/dashboard"
              className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-xs font-medium ${
                isActive('/dashboard') ? 'text-[#0B3D2E] font-semibold' : 'text-[#66736C] hover:text-[#18221E]'
              }`}
            >
              <Luggage className="w-5 h-5" />
              <span>Trips</span>
            </Link>

            {isAdmin ? (
              <Link
                to="/admin"
                className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-xs font-medium ${
                  isActive('/admin') ? 'text-[#0B3D2E] font-semibold' : 'text-[#66736C] hover:text-[#18221E]'
                }`}
              >
                <Shield className="w-5 h-5 text-[#C8A96B]" />
                <span>Admin</span>
              </Link>
            ) : (
              <Link
                to="/profile"
                className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-xs font-medium ${
                  isActive('/profile') ? 'text-[#0B3D2E] font-semibold' : 'text-[#66736C] hover:text-[#18221E]'
                }`}
              >
                <User className="w-5 h-5" />
                <span>Profile</span>
              </Link>
            )}
          </>
        ) : (
          <Link
            to="/login"
            className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-xs font-medium ${
              isActive('/login') ? 'text-[#0B3D2E] font-semibold' : 'text-[#66736C] hover:text-[#18221E]'
            }`}
          >
            <User className="w-5 h-5" />
            <span>Login</span>
          </Link>
        )}
      </div>
    </div>
  );
};
