import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, MapPin, Compass, Calendar, Luggage, MessageSquare, Heart, Sparkles, Loader2 } from 'lucide-react';
import { CommunityService } from '../../services/communityService';
import { PublicUserProfile, CommunityPost } from '../../types';

interface PublicUserProfileModalProps {
  userId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectPost?: (post: CommunityPost) => void;
}

export const PublicUserProfileModal: React.FC<PublicUserProfileModalProps> = ({
  userId,
  isOpen,
  onClose,
  onSelectPost,
}) => {
  const [profile, setProfile] = useState<PublicUserProfile | null>(null);
  const [userPosts, setUserPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !userId) return;

    let isMounted = true;
    setLoading(true);

    Promise.all([
      CommunityService.getPublicProfile(userId),
      CommunityService.getPosts({ author_id: userId }),
    ])
      .then(([prof, postsRes]) => {
        if (isMounted) {
          setProfile(prof);
          setUserPosts(postsRes.posts || []);
        }
      })
      .catch((err) => {
        console.error('Error fetching public profile:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, userId]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#E3E7E2] overflow-hidden my-8"
        >
          {/* Top Banner */}
          <div className="h-28 bg-gradient-to-r from-[#0B3D2E] to-[#18221E] relative p-4 flex justify-end">
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Profile Card Body */}
          <div className="px-6 pb-6 pt-0 relative -mt-12">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-7 h-7 animate-spin text-[#0B3D2E]" />
                <p className="text-xs text-[#66736C]">Loading travel profile...</p>
              </div>
            ) : profile ? (
              <div className="space-y-5">
                {/* Avatar & Header */}
                <div className="flex items-end justify-between">
                  <div className="flex items-end gap-3.5">
                    <div className="w-20 h-20 rounded-2xl border-4 border-white shadow-md overflow-hidden bg-[#F7F5EF]">
                      <img
                        src={
                          profile.profile_image ||
                          `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80`
                        }
                        alt={profile.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="pb-1">
                      <h3 className="text-lg font-serif font-bold text-[#18221E]">{profile.name}</h3>
                      <p className="text-xs text-[#66736C] flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#C8A96B]" />
                        Member since {new Date(profile.created_at || Date.now()).getFullYear()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bio */}
                {profile.bio && (
                  <p className="text-xs text-[#18221E] bg-[#F7F5EF] p-3 rounded-xl border border-[#E3E7E2] leading-relaxed">
                    "{profile.bio}"
                  </p>
                )}

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-[#F7F5EF] rounded-xl border border-[#E3E7E2] flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-100 text-[#0B3D2E] flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-base font-bold text-[#18221E]">{profile.posts_count || userPosts.length}</span>
                      <span className="text-[11px] text-[#66736C] block">Community Posts</span>
                    </div>
                  </div>
                  <div className="p-3 bg-[#F7F5EF] rounded-xl border border-[#E3E7E2] flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-100 text-[#C8A96B] flex items-center justify-center">
                      <Luggage className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-base font-bold text-[#18221E]">{profile.trips_count || 0}</span>
                      <span className="text-[11px] text-[#66736C] block">Trips Created</span>
                    </div>
                  </div>
                </div>

                {/* Travel Style Tags */}
                {profile.travel_style && profile.travel_style.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold text-[#18221E] block mb-2">Travel Interests</span>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.travel_style.map((style, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-full bg-[#0B3D2E]/10 text-[#0B3D2E] text-xs font-medium"
                        >
                          {style}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Public Posts Section */}
                <div>
                  <h4 className="text-xs font-semibold text-[#18221E] uppercase tracking-wider mb-2.5">
                    Public Posts ({userPosts.length})
                  </h4>

                  {userPosts.length === 0 ? (
                    <div className="p-6 text-center bg-[#F7F5EF] rounded-xl border border-[#E3E7E2]">
                      <p className="text-xs text-[#66736C]">This traveler has not published any public posts yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {userPosts.map((post) => (
                        <div
                          key={post.id}
                          onClick={() => {
                            if (onSelectPost) {
                              onSelectPost(post);
                              onClose();
                            }
                          }}
                          className="p-3 rounded-xl border border-[#E3E7E2] bg-white hover:border-[#0B3D2E] hover:shadow-sm transition-all cursor-pointer flex items-center justify-between"
                        >
                          <div className="space-y-1">
                            <span className="text-xs font-bold text-[#18221E] line-clamp-1">{post.title}</span>
                            <div className="flex items-center gap-2 text-[11px] text-[#66736C]">
                              <span className="flex items-center gap-0.5 text-[#0B3D2E]">
                                <MapPin className="w-3 h-3 text-[#C8A96B]" /> {post.destination}
                              </span>
                              <span>•</span>
                              <span>{new Date(post.created_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-[#66736C]">
                            <span className="flex items-center gap-1">
                              <Heart className="w-3.5 h-3.5 text-rose-500" /> {post.likes_count || 0}
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="w-3.5 h-3.5" /> {post.comments_count || 0}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-[#66736C]">User not found.</div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
