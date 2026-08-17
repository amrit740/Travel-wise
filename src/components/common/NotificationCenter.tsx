import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Sparkles,
  AlertTriangle,
  CloudRain,
  DollarSign,
  Luggage,
  Info,
  X,
} from 'lucide-react';

export interface InAppNotification {
  id: string;
  title: string;
  message: string;
  type: 'trip' | 'budget' | 'weather' | 'system' | 'recommendation';
  read: boolean;
  timestamp: string;
  link?: string;
}

const STORAGE_NOTIF_KEY = 'travelwise_notifications_v1';

export const NotificationCenter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<InAppNotification[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_NOTIF_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return [
      {
        id: 'notif-1',
        title: 'Welcome to TravelWise Concierge ✨',
        message: 'Your bespoke AI travel itinerary and offline vault are active and synchronized.',
        type: 'system',
        read: false,
        timestamp: new Date().toISOString(),
      },
      {
        id: 'notif-2',
        title: 'Weather Advisory',
        message: 'Pack a light layer: evening breezes and mild tropical temperatures expected.',
        type: 'weather',
        read: false,
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 'notif-3',
        title: 'Budget Smart Tracker Active',
        message: 'All accommodation and dining estimates are monitored with live spending alerts.',
        type: 'budget',
        read: true,
        timestamp: new Date(Date.now() - 86400000).toISOString(),
      },
    ];
  });

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTIF_KEY, JSON.stringify(notifications));
    } catch {}
  }, [notifications]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const getIcon = (type: InAppNotification['type']) => {
    switch (type) {
      case 'budget':
        return <DollarSign className="w-4 h-4 text-[#C8A96B]" />;
      case 'weather':
        return <CloudRain className="w-4 h-4 text-sky-500" />;
      case 'trip':
        return <Luggage className="w-4 h-4 text-[#0B3D2E]" />;
      case 'recommendation':
        return <Sparkles className="w-4 h-4 text-[#C8A96B]" />;
      default:
        return <Info className="w-4 h-4 text-emerald-600" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
        className="relative p-2 rounded-full text-[#66736C] hover:text-[#0B3D2E] hover:bg-[#E3E7E2]/50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/20"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-orange-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-[#E3E7E2] overflow-hidden z-50"
          >
            {/* Header */}
            <div className="p-4 bg-[#F7F5EF] border-b border-[#E3E7E2] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h4 className="font-serif-title text-base font-semibold text-[#0B3D2E]">
                  Notifications
                </h4>
                {unreadCount > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#0B3D2E] text-[#F7F5EF]">
                    {unreadCount} new
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="text-xs text-[#0B3D2E] hover:underline font-medium px-2 py-1 flex items-center gap-1"
                    title="Mark all as read"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Read all</span>
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-xs text-[#8A9790] hover:text-rose-600 p-1 rounded-lg"
                    title="Clear all notifications"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Notification List */}
            <div className="max-h-[380px] overflow-y-auto divide-y divide-[#E3E7E2]/60">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-[#8A9790] space-y-2">
                  <Bell className="w-8 h-8 mx-auto text-[#C8A96B]/50" />
                  <p className="text-xs font-light">You’re all caught up! No notifications.</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => markAsRead(n.id)}
                    className={`p-4 transition-colors cursor-pointer flex items-start gap-3 ${
                      !n.read ? 'bg-[#0B3D2E]/5 hover:bg-[#0B3D2E]/8' : 'hover:bg-[#F7F5EF]'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-white border border-[#E3E7E2] shadow-xs flex items-center justify-center shrink-0 mt-0.5">
                      {getIcon(n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h5 className={`text-xs font-semibold truncate ${!n.read ? 'text-[#0B3D2E]' : 'text-[#2D3A34]'}`}>
                          {n.title}
                        </h5>
                        {!n.read && (
                          <span className="w-2 h-2 rounded-full bg-orange-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-[#66736C] font-light mt-0.5 line-clamp-2 leading-relaxed">
                        {n.message}
                      </p>
                      <span className="text-[10px] text-[#A2B3AA] mt-1 inline-block">
                        {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
