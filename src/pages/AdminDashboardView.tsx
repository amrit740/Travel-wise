import React, { useState, useEffect } from 'react';
import { TravelWiseLogo } from '../components/common/TravelWiseLogo';
import {
  Users,
  Shield,
  FileText,
  Calendar,
  Search,
  Eye,
  Download,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Trash2,
  Luggage,
  X,
  FileQuestion,
  UserCheck,
  UserX,
  Edit2,
  Sliders,
  MapPin,
  ExternalLink,
  ShieldAlert,
  FolderGit2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  ADMIN_UID,
  checkIsAdmin,
  getAdminUsersAndFiles,
  AdminUserRecord,
  AdminUserFile,
  updateUserRoleAsAdmin,
  updateUserStatusAsAdmin,
  deleteUserAsAdmin,
  getUserTripsForAdmin,
  deleteTripAsAdmin,
  deleteFileAsAdmin,
} from '../lib/adminService';
import { Trip } from '../types';
import { formatDate, formatCurrency } from '../lib/utils';

export const AdminDashboardView: React.FC = () => {
  const { user } = useAuth();
  const [usersList, setUsersList] = useState<AdminUserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<AdminUserRecord | null>(null);
  const [selectedUserTrips, setSelectedUserTrips] = useState<Trip[]>([]);
  const [isLoadingTrips, setIsLoadingTrips] = useState(false);
  const [previewFile, setPreviewFile] = useState<AdminUserFile | null>(null);
  const [activeTab, setActiveTab] = useState<'files' | 'trips' | 'security'>('files');

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const records = await getAdminUsersAndFiles(user);
      setUsersList(records);
      if (selectedUser) {
        const updated = records.find((u) => u.id === selectedUser.id);
        if (updated) setSelectedUser(updated);
      }
    } catch (err: any) {
      console.error('Error fetching admin directory:', err);
      setError(err.message || 'Failed to retrieve user registry and files.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user?.id, user?.email]);

  useEffect(() => {
    if (selectedUser) {
      loadUserTrips(selectedUser.id);
    } else {
      setSelectedUserTrips([]);
    }
  }, [selectedUser?.id]);

  const loadUserTrips = async (userId: string) => {
    setIsLoadingTrips(true);
    try {
      const trips = await getUserTripsForAdmin(userId, user);
      setSelectedUserTrips(trips);
    } catch (err) {
      console.warn('Failed to load trips for user:', err);
    } finally {
      setIsLoadingTrips(false);
    }
  };

  const notifySuccess = (msg: string) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(null), 4000);
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await updateUserRoleAsAdmin(userId, newRole, user);
      setUsersList((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
      if (selectedUser?.id === userId) {
        setSelectedUser((prev) => (prev ? { ...prev, role: newRole } : null));
      }
      notifySuccess(`Updated user role to ${newRole.toUpperCase()}.`);
    } catch (err: any) {
      alert(err.message || 'Failed to update user role.');
    }
  };

  const handleStatusChange = async (userId: string, status: 'active' | 'suspended') => {
    try {
      await updateUserStatusAsAdmin(userId, status, user);
      setUsersList((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, status } : u))
      );
      if (selectedUser?.id === userId) {
        setSelectedUser((prev) => (prev ? { ...prev, status } : null));
      }
      notifySuccess(`Account marked as ${status.toUpperCase()}.`);
    } catch (err: any) {
      alert(err.message || 'Failed to change user status.');
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (userId === ADMIN_UID || userId === 'usr-admin-001') {
      alert('Cannot delete primary system Administrator.');
      return;
    }
    if (!window.confirm(`Are you sure you want to completely delete ${userName}'s account and all their trips/files?`)) {
      return;
    }
    try {
      await deleteUserAsAdmin(userId, user);
      setUsersList((prev) => prev.filter((u) => u.id !== userId));
      if (selectedUser?.id === userId) {
        setSelectedUser(null);
      }
      notifySuccess(`User ${userName} deleted successfully.`);
    } catch (err: any) {
      alert(err.message || 'Failed to delete user.');
    }
  };

  const handleDeleteTrip = async (tripId: string, tripTitle: string) => {
    if (!window.confirm(`Delete trip "${tripTitle}" as Administrator?`)) return;
    try {
      await deleteTripAsAdmin(tripId, user);
      setSelectedUserTrips((prev) => prev.filter((t) => t.id !== tripId));
      setUsersList((prev) =>
        prev.map((u) =>
          u.id === selectedUser?.id
            ? { ...u, tripsCount: Math.max(0, u.tripsCount - 1) }
            : u
        )
      );
      notifySuccess(`Trip "${tripTitle}" deleted.`);
    } catch (err: any) {
      alert(err.message || 'Failed to delete trip.');
    }
  };

  const handleDeleteFile = async (file: AdminUserFile) => {
    if (!selectedUser) return;
    if (!window.confirm(`Delete file "${file.name}" for this user?`)) return;
    try {
      await deleteFileAsAdmin(file, selectedUser.id, user);
      setSelectedUser((prev) =>
        prev
          ? {
              ...prev,
              files: prev.files.filter((f) => f.id !== file.id),
              filesCount: Math.max(0, prev.filesCount - 1),
            }
          : null
      );
      setUsersList((prev) =>
        prev.map((u) =>
          u.id === selectedUser.id
            ? {
                ...u,
                files: u.files.filter((f) => f.id !== file.id),
                filesCount: Math.max(0, u.filesCount - 1),
              }
            : u
        )
      );
      notifySuccess(`File "${file.name}" removed.`);
    } catch (err: any) {
      alert(err.message || 'Failed to delete file.');
    }
  };

  const isCurrentAdmin = checkIsAdmin(user);

  if (!isCurrentAdmin) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="inline-flex p-4 rounded-2xl bg-rose-50 text-rose-600 mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Restricted Admin Access</h2>
        <p className="text-sm text-slate-500 mt-2">
          Your account does not have administrative privileges for this console.
        </p>
      </div>
    );
  }

  const filteredUsers = usersList.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.id.toLowerCase().includes(q)
    );
  });

  const totalFilesAllUsers = usersList.reduce((acc, u) => acc + u.filesCount, 0);
  const totalTripsAllUsers = usersList.reduce((acc, u) => acc + u.tripsCount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Toast Notification */}
      {actionSuccess && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B3D2E] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-semibold">{actionSuccess}</span>
        </div>
      )}

      {/* Top Banner / Admin Identifier */}
      <div className="bg-gradient-to-r from-[#0B3D2E] to-[#176B50] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center p-2 shrink-0 shadow-md">
              <TravelWiseLogo variant="emblem" size="sm" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1.5">
                <span className="px-3 py-1 rounded-full bg-[#C8A96B] text-[#0B3D2E] text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                  <Shield className="w-3.5 h-3.5 fill-current" />
                  ADMIN CONTROL CENTER
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-white/90 text-xs font-mono">
                  UID: {ADMIN_UID.slice(0, 12)}...
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display">
                User Management & Data Administration
              </h1>
              <p className="text-emerald-100 text-sm mt-1 max-w-2xl">
                Full administrator control over traveler accounts, roles, itineraries, and uploaded Firestore media assets.
              </p>
            </div>
          </div>

          <button
            onClick={loadData}
            disabled={isLoading}
            className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm transition-all border border-white/20 active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh Directory
          </button>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="bg-white/10 rounded-2xl p-3 sm:p-4 backdrop-blur-sm">
            <p className="text-emerald-200 text-xs font-medium">Registered Users</p>
            <p className="text-2xl sm:text-3xl font-black text-white mt-1">{usersList.length}</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3 sm:p-4 backdrop-blur-sm">
            <p className="text-emerald-200 text-xs font-medium">Total Platform Trips</p>
            <p className="text-2xl sm:text-3xl font-black text-white mt-1">{totalTripsAllUsers}</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3 sm:p-4 backdrop-blur-sm">
            <p className="text-emerald-200 text-xs font-medium">Total User Files</p>
            <p className="text-2xl sm:text-3xl font-black text-[#C8A96B] mt-1">{totalFilesAllUsers}</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3 sm:p-4 backdrop-blur-sm">
            <p className="text-emerald-200 text-xs font-medium">Security Access</p>
            <p className="text-xs font-bold text-white mt-2 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Full Admin Privileges
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* User Table / Directory */}
        <div className={selectedUser ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <div className="bg-white rounded-3xl border border-[#E3E7E2] shadow-sm overflow-hidden">
            {/* Table Header & Search */}
            <div className="p-5 sm:p-6 border-b border-[#E3E7E2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#18221E] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#0B3D2E]" />
                  Registered Travelers Directory
                </h2>
                <p className="text-xs text-[#66736C] mt-0.5">
                  Select any traveler to inspect their files, manage itineraries, and control roles/permissions.
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search user name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#F7F5EF] border border-[#E3E7E2] focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/20 text-[#18221E]"
                />
              </div>
            </div>

            {/* Table */}
            {isLoading ? (
              <div className="p-12 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-[#0B3D2E]" />
                Loading users from Firestore...
              </div>
            ) : error ? (
              <div className="p-8 text-center text-rose-600 text-sm">
                <p className="font-semibold">{error}</p>
                <button
                  onClick={loadData}
                  className="mt-3 px-4 py-1.5 rounded-lg bg-rose-100 text-rose-700 text-xs font-semibold"
                >
                  Retry
                </button>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-sm">
                No users found matching your search.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-[#18221E]">
                  <thead className="bg-[#F7F5EF] text-[#66736C] uppercase font-semibold border-b border-[#E3E7E2]">
                    <tr>
                      <th className="py-3.5 px-4 sm:px-6">User & Identity</th>
                      <th className="py-3.5 px-4">Role</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-center">Trips</th>
                      <th className="py-3.5 px-4 text-center">Files</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3E7E2]">
                    {filteredUsers.map((u) => {
                      const isSelected = selectedUser?.id === u.id;
                      const isAdminAccount = u.id === ADMIN_UID;

                      return (
                        <tr
                          key={u.id}
                          onClick={() => setSelectedUser(u)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-[#0B3D2E]/10 font-medium'
                              : 'hover:bg-[#F7F5EF]/60'
                          }`}
                        >
                          <td className="py-4 px-4 sm:px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0B3D2E] to-[#176B50] text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden shadow-sm">
                                {u.profile_image ? (
                                  <img
                                    src={u.profile_image}
                                    alt={u.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  u.name.charAt(0).toUpperCase()
                                )}
                              </div>
                              <div className="truncate max-w-[130px] sm:max-w-[170px]">
                                <p className="font-bold text-[#18221E] truncate">{u.name}</p>
                                <p className="text-[10px] text-[#66736C] truncate">{u.email}</p>
                              </div>
                            </div>
                          </td>

                          <td className="py-4 px-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                isAdminAccount || u.role === 'admin'
                                  ? 'bg-[#C8A96B]/20 text-[#0B3D2E] border border-[#C8A96B]/40'
                                  : u.role === 'concierge'
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {isAdminAccount ? 'Admin' : u.role || 'user'}
                            </span>
                          </td>

                          <td className="py-4 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                u.status === 'suspended'
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  u.status === 'suspended' ? 'bg-rose-500' : 'bg-emerald-500'
                                }`}
                              />
                              {u.status === 'suspended' ? 'Suspended' : 'Active'}
                            </span>
                          </td>

                          <td className="py-4 px-4 text-center">
                            <span className="font-bold text-[#0B3D2E]">{u.tripsCount}</span>
                          </td>

                          <td className="py-4 px-4 text-center">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                u.filesCount > 0
                                  ? 'bg-[#0B3D2E]/10 text-[#0B3D2E]'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {u.filesCount}
                            </span>
                          </td>

                          <td className="py-4 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedUser(u);
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                isSelected
                                  ? 'bg-[#0B3D2E] text-white shadow-sm'
                                  : 'bg-[#F7F5EF] text-[#0B3D2E] hover:bg-[#0B3D2E]/10'
                              }`}
                            >
                              {isSelected ? 'Managing' : 'Control'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* User Control & Inspector Panel (Right 5 Cols) */}
        {selectedUser && (
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl border border-[#E3E7E2] shadow-sm p-6 space-y-6 sticky top-24">
              {/* Card Header */}
              <div className="flex items-start justify-between pb-4 border-b border-[#E3E7E2]">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#0B3D2E] to-[#176B50] text-white flex items-center justify-center font-bold text-lg overflow-hidden shrink-0">
                    {selectedUser.profile_image ? (
                      <img
                        src={selectedUser.profile_image}
                        alt={selectedUser.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      selectedUser.name.charAt(0)
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-[#18221E] text-base">{selectedUser.name}</h3>
                    <p className="text-xs text-[#66736C] font-mono">{selectedUser.email}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">UID: {selectedUser.id}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Action Tabs */}
              <div className="flex items-center gap-2 border-b border-[#E3E7E2] pb-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('files')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'files'
                      ? 'bg-[#0B3D2E] text-white'
                      : 'text-[#66736C] hover:bg-[#F7F5EF]'
                  }`}
                >
                  Files ({selectedUser.files.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('trips')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'trips'
                      ? 'bg-[#0B3D2E] text-white'
                      : 'text-[#66736C] hover:bg-[#F7F5EF]'
                  }`}
                >
                  Trips ({selectedUserTrips.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('security')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'security'
                      ? 'bg-[#0B3D2E] text-white'
                      : 'text-[#66736C] hover:bg-[#F7F5EF]'
                  }`}
                >
                  Control & Permissions
                </button>
              </div>

              {/* Tab 1: Uploaded Files */}
              {activeTab === 'files' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-[#18221E] uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#0B3D2E]" />
                      User Media & Documents
                    </h4>
                  </div>

                  {selectedUser.files.length === 0 ? (
                    <div className="p-8 text-center bg-[#F7F5EF] rounded-2xl border border-dashed border-[#E3E7E2]">
                      <FileQuestion className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs font-semibold text-slate-600">No files uploaded</p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        This user does not currently store avatars or custom trip covers.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                      {selectedUser.files.map((file) => (
                        <div
                          key={file.id}
                          className="p-3 rounded-2xl bg-[#F7F5EF] hover:bg-[#EAE6DD]/70 border border-[#E3E7E2] transition-colors flex items-center justify-between gap-3 group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-white border border-[#E3E7E2] flex items-center justify-center text-[#0B3D2E] shrink-0 overflow-hidden">
                              {file.url.startsWith('data:image') || file.url.startsWith('http') ? (
                                <img
                                  src={file.url}
                                  alt={file.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <FileText className="w-5 h-5 text-[#C8A96B]" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#18221E] truncate group-hover:text-[#0B3D2E]">
                                {file.name}
                              </p>
                              <p className="text-[10px] text-[#66736C] truncate">{file.sourceTitle}</p>
                              <span className="text-[9px] text-slate-400 font-mono">{file.size}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => setPreviewFile(file)}
                              className="p-1.5 rounded-lg bg-white hover:bg-[#0B3D2E] text-[#0B3D2E] hover:text-white border border-[#E3E7E2] transition-all shadow-xs"
                              title="Preview file"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <a
                              href={file.url}
                              download={file.name}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg bg-white hover:bg-[#0B3D2E] text-[#0B3D2E] hover:text-white border border-[#E3E7E2] transition-all shadow-xs"
                              title="Download"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteFile(file)}
                              className="p-1.5 rounded-lg bg-white hover:bg-rose-600 text-slate-400 hover:text-white border border-[#E3E7E2] transition-all shadow-xs"
                              title="Delete file"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: User Trips / Itineraries */}
              {activeTab === 'trips' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-[#18221E] uppercase tracking-wider flex items-center gap-1.5">
                      <Luggage className="w-3.5 h-3.5 text-[#0B3D2E]" />
                      Created Itineraries
                    </h4>
                  </div>

                  {isLoadingTrips ? (
                    <div className="p-8 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Loading user trips...
                    </div>
                  ) : selectedUserTrips.length === 0 ? (
                    <div className="p-8 text-center bg-[#F7F5EF] rounded-2xl border border-dashed border-[#E3E7E2]">
                      <Luggage className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs font-semibold text-slate-600">No itineraries created</p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        This user hasn't generated or saved any trip itineraries yet.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                      {selectedUserTrips.map((trip) => (
                        <div
                          key={trip.id}
                          className="p-3 rounded-2xl bg-[#F7F5EF] border border-[#E3E7E2] flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#18221E] truncate">{trip.title}</p>
                            <div className="flex items-center gap-2 text-[10px] text-[#66736C] mt-0.5">
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#C8A96B]" /> {trip.destination}
                              </span>
                              <span>•</span>
                              <span>{trip.duration} days</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <a
                              href={`/trips/${trip.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg bg-white hover:bg-[#0B3D2E] text-[#0B3D2E] hover:text-white border border-[#E3E7E2] transition-all"
                              title="Inspect trip itinerary"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteTrip(trip.id, trip.title)}
                              className="p-1.5 rounded-lg bg-white hover:bg-rose-600 text-slate-400 hover:text-white border border-[#E3E7E2] transition-all"
                              title="Delete trip as Admin"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Security & Role Controls */}
              {activeTab === 'security' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-[#18221E] block mb-1.5">
                      Account Access Role
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['user', 'concierge', 'admin'].map((roleOpt) => (
                        <button
                          key={roleOpt}
                          type="button"
                          disabled={selectedUser.id === ADMIN_UID}
                          onClick={() => handleRoleChange(selectedUser.id, roleOpt)}
                          className={`py-2 px-3 rounded-xl text-xs font-bold capitalize transition-all border ${
                            selectedUser.role === roleOpt
                              ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
                              : 'bg-[#F7F5EF] text-[#66736C] border-[#E3E7E2] hover:bg-slate-100'
                          } disabled:opacity-50`}
                        >
                          {roleOpt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#18221E] block mb-1.5">
                      Account Status
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={selectedUser.id === ADMIN_UID}
                        onClick={() => handleStatusChange(selectedUser.id, 'active')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all border ${
                          selectedUser.status !== 'suspended'
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-[#F7F5EF] text-[#66736C] border-[#E3E7E2] hover:bg-slate-100'
                        } disabled:opacity-50`}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Active
                      </button>
                      <button
                        type="button"
                        disabled={selectedUser.id === ADMIN_UID}
                        onClick={() => handleStatusChange(selectedUser.id, 'suspended')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all border ${
                          selectedUser.status === 'suspended'
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-[#F7F5EF] text-[#66736C] border-[#E3E7E2] hover:bg-slate-100'
                        } disabled:opacity-50`}
                      >
                        <UserX className="w-3.5 h-3.5" />
                        Suspended
                      </button>
                    </div>
                  </div>

                  {selectedUser.id !== ADMIN_UID && (
                    <div className="pt-3 border-t border-[#E3E7E2]">
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(selectedUser.id, selectedUser.name)}
                        className="w-full py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 transition-colors text-xs font-bold flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete User & Purge Data
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* File Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">{previewFile.name}</h3>
                <p className="text-xs text-slate-500">{previewFile.sourceTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-hidden rounded-2xl bg-slate-100 flex items-center justify-center p-2">
              {previewFile.url.startsWith('data:image') || previewFile.url.startsWith('http') ? (
                <img
                  src={previewFile.url}
                  alt={previewFile.name}
                  className="max-h-[50vh] w-auto object-contain rounded-xl shadow-sm"
                />
              ) : (
                <div className="p-12 text-center text-slate-500">
                  <FileText className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                  <p className="text-sm font-semibold">Binary Document Preview</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              <a
                href={previewFile.url}
                download={previewFile.name}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0B3D2E] text-white hover:bg-[#176B50] inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download Asset
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
