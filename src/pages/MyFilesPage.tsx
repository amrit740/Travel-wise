import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Upload,
  Trash2,
  Download,
  Eye,
  Search,
  FolderOpen,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Image as ImageIcon,
  Ticket,
  Shield,
  CreditCard,
  Plus,
  X,
  Sparkles,
  RefreshCw,
  HardDrive,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  UserStoredFile,
  getUserFilesFromFirestore,
  saveUserFileToFirestore,
  deleteUserFileFromFirestore,
} from '../lib/userFilesService';
import { formatDate } from '../lib/utils';

export const MyFilesPage: React.FC = () => {
  const { user } = useAuth();
  const [files, setFiles] = useState<UserStoredFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadCategory, setUploadCategory] = useState<UserStoredFile['category']>('document');
  const [previewFile, setPreviewFile] = useState<UserStoredFile | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadFiles = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const data = await getUserFilesFromFirestore(user.id);
      setFiles(data);
    } catch (err) {
      console.warn('Error fetching files:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, [user?.id]);

  const notifySuccess = (msg: string) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(null), 3500);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0 || !user?.id) return;

    const file = fileList[0];
    // Limit to 5MB for fast client-side performance and Firestore doc limit
    if (file.size > 5 * 1024 * 1024) {
      alert('File size exceeds 5MB limit. Please upload a smaller document or photo.');
      return;
    }

    setIsUploading(true);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const dataUrl = e.target?.result as string;
        const sizeFormatted =
          file.size > 1024 * 1024
            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
            : `${(file.size / 1024).toFixed(0)} KB`;

        const saved = await saveUserFileToFirestore(user.id, {
          name: file.name,
          size: sizeFormatted,
          size_bytes: file.size,
          type: file.type || 'application/octet-stream',
          category: uploadCategory,
          data_url: dataUrl,
          notes: `Uploaded on ${new Date().toLocaleDateString()}`,
        });

        setFiles((prev) => [saved, ...prev.filter((f) => f.id !== saved.id)]);
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
        notifySuccess(`File "${file.name}" saved securely in your vault.`);
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      alert(err.message || 'Failed to upload file.');
      setIsUploading(false);
    }
  };

  const handleDelete = async (file: UserStoredFile) => {
    if (!user?.id) return;
    if (!window.confirm(`Are you sure you want to delete "${file.name}"?`)) return;

    try {
      await deleteUserFileFromFirestore(file.id, user.id);
      setFiles((prev) => prev.filter((f) => f.id !== file.id));
      if (previewFile?.id === file.id) setPreviewFile(null);
      notifySuccess(`"${file.name}" removed from your storage.`);
    } catch (err: any) {
      alert(err.message || 'Failed to delete file.');
    }
  };

  const categories: { id: string; label: string; icon: any }[] = [
    { id: 'all', label: 'All Documents', icon: FolderOpen },
    { id: 'ticket', label: 'Tickets & Passes', icon: Ticket },
    { id: 'voucher', label: 'Hotel & Vouchers', icon: CreditCard },
    { id: 'passport', label: 'Passports & Visas', icon: Shield },
    { id: 'photo', label: 'Travel Photos', icon: ImageIcon },
    { id: 'document', label: 'Other Docs', icon: FileText },
  ];

  const filteredFiles = files.filter((f) => {
    const matchesQuery =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.notes && f.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    if (!matchesQuery) return false;
    if (selectedCategory === 'all') return true;
    return f.category === selectedCategory;
  });

  const totalBytes = files.reduce((acc, f) => acc + (f.size_bytes || 0), 0);
  const formattedTotalStorage =
    totalBytes > 1024 * 1024
      ? `${(totalBytes / (1024 * 1024)).toFixed(2)} MB`
      : `${(totalBytes / 1024).toFixed(1)} KB`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Toast Notification */}
      {actionSuccess && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B3D2E] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-semibold">{actionSuccess}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E3E7E2]">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#C8A96B] font-medium block mb-1">
            Personal Cloud Storage
          </span>
          <h1 className="font-serif-title text-3xl sm:text-4xl text-[#0B3D2E] font-medium tracking-tight">
            My Documents & Travel Vault
          </h1>
          <p className="text-xs sm:text-sm text-[#66736C] font-light mt-1">
            Secure cloud storage for your boarding passes, hotel confirmations, visa documents, and travel receipts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B3D2E] hover:bg-[#176B50] text-[#F7F5EF] font-medium text-xs tracking-wider uppercase shadow-md active:scale-98 transition-all border border-[#C8A96B]/30 disabled:opacity-50"
          >
            {isUploading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-[#C8A96B]" />
            ) : (
              <Upload className="w-4 h-4 text-[#C8A96B]" />
            )}
            <span>{isUploading ? 'Uploading...' : 'Upload Document'}</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.txt"
          />
        </div>
      </div>

      {/* Storage Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FAF9F5] p-5 rounded-3xl border border-[#E3E7E2] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0B3D2E]/10 text-[#0B3D2E] flex items-center justify-center">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#66736C] font-medium">Stored Documents</p>
            <p className="text-2xl font-bold text-[#18221E]">{files.length} Files</p>
          </div>
        </div>

        <div className="bg-[#FAF9F5] p-5 rounded-3xl border border-[#E3E7E2] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#C8A96B]/15 text-[#0B3D2E] flex items-center justify-center">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#66736C] font-medium">Vault Storage Used</p>
            <p className="text-2xl font-bold text-[#18221E]">{formattedTotalStorage}</p>
          </div>
        </div>

        <div className="bg-[#FAF9F5] p-5 rounded-3xl border border-[#E3E7E2] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
            <Shield className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <p className="text-xs text-[#66736C] font-medium">Security & Isolation</p>
            <p className="text-sm font-bold text-emerald-900 mt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              Owner-Encrypted Vault
            </p>
          </div>
        </div>
      </div>

      {/* Upload category selector */}
      <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E3E7E2] flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold text-[#18221E]">
          Target Upload Category:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {(['ticket', 'voucher', 'passport', 'photo', 'document'] as UserStoredFile['category'][]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setUploadCategory(cat)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize transition-all border ${
                uploadCategory === cat
                  ? 'bg-[#0B3D2E] text-[#F7F5EF] border-[#0B3D2E]'
                  : 'bg-white text-[#66736C] border-[#E3E7E2] hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto p-1 bg-[#FAF9F5] rounded-2xl border border-[#E3E7E2]">
          {categories.map((c) => {
            const Icon = c.icon;
            const isSelected = selectedCategory === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCategory(c.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-[#0B3D2E] text-[#F7F5EF] font-semibold shadow-xs'
                    : 'text-[#66736C] hover:text-[#18221E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{c.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search documents or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#FAF9F5] border border-[#E3E7E2] focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/20 text-[#18221E]"
          />
        </div>
      </div>

      {/* File List / Grid */}
      {isLoading ? (
        <div className="p-16 text-center text-slate-400 text-sm flex items-center justify-center gap-3">
          <RefreshCw className="w-5 h-5 animate-spin text-[#0B3D2E]" />
          <span>Synchronizing your document vault...</span>
        </div>
      ) : filteredFiles.length === 0 ? (
        <div className="p-16 text-center bg-[#FAF9F5] rounded-3xl border border-dashed border-[#E3E7E2] space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#0B3D2E]/10 text-[#0B3D2E] flex items-center justify-center mx-auto">
            <FolderOpen className="w-8 h-8 text-[#C8A96B]" />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-base font-bold text-[#18221E]">Your Vault is Empty</h3>
            <p className="text-xs text-[#66736C] mt-1">
              Upload your flight tickets, booking confirmations, or passport copies so you can access them anywhere on your trip.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B3D2E] hover:bg-[#176B50] text-[#F7F5EF] text-xs font-semibold shadow-sm transition-all"
          >
            <Upload className="w-4 h-4 text-[#C8A96B]" />
            <span>Select File to Upload</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFiles.map((file) => {
            const isImage = file.type.startsWith('image/') || file.data_url.startsWith('data:image');
            const isPdf = file.type === 'application/pdf';

            return (
              <div
                key={file.id}
                className="bg-white rounded-3xl border border-[#E3E7E2] p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group relative overflow-hidden"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#FAF9F5] border border-[#E3E7E2] flex items-center justify-center text-[#0B3D2E] overflow-hidden shrink-0">
                      {isImage ? (
                        <img
                          src={file.data_url}
                          alt={file.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <FileText className="w-6 h-6 text-[#C8A96B]" />
                      )}
                    </div>

                    <span className="px-2.5 py-0.5 rounded-full bg-[#FAF9F5] border border-[#E3E7E2] text-[10px] font-bold uppercase text-[#0B3D2E]">
                      {file.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-[#18221E] truncate group-hover:text-[#0B3D2E] transition-colors">
                      {file.name}
                    </h3>
                    <p className="text-[11px] text-[#66736C] mt-0.5">
                      {file.size} • Uploaded {formatDate(file.created_at)}
                    </p>
                    {file.notes && (
                      <p className="text-[11px] text-slate-500 italic mt-1 line-clamp-1">
                        "{file.notes}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#E3E7E2] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewFile(file)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF9F5] hover:bg-[#0B3D2E] text-[#0B3D2E] hover:text-white text-xs font-semibold transition-all border border-[#E3E7E2]"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <a
                      href={file.data_url}
                      download={file.name}
                      className="p-1.5 rounded-lg text-[#66736C] hover:text-[#0B3D2E] hover:bg-[#FAF9F5] transition-colors"
                      title="Download document"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(file)}
                      className="p-1.5 rounded-lg text-[#66736C] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">{previewFile.name}</h3>
                <p className="text-xs text-slate-500">
                  {previewFile.category.toUpperCase()} • {previewFile.size}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-auto rounded-2xl bg-slate-100 flex items-center justify-center p-2">
              {previewFile.data_url.startsWith('data:image') || previewFile.type.startsWith('image/') ? (
                <img
                  src={previewFile.data_url}
                  alt={previewFile.name}
                  className="max-h-[55vh] w-auto object-contain rounded-xl shadow-sm"
                />
              ) : previewFile.type === 'application/pdf' || previewFile.data_url.startsWith('data:application/pdf') ? (
                <iframe
                  src={previewFile.data_url}
                  title={previewFile.name}
                  className="w-full h-[55vh] rounded-xl border border-slate-200"
                />
              ) : (
                <div className="p-12 text-center text-slate-500">
                  <FileText className="w-12 h-12 mx-auto text-[#C8A96B] mb-2" />
                  <p className="text-sm font-semibold">{previewFile.name}</p>
                  <p className="text-xs text-slate-400 mt-1">Binary Document File</p>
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
                href={previewFile.data_url}
                download={previewFile.name}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0B3D2E] text-white hover:bg-[#176B50] inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download File
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
