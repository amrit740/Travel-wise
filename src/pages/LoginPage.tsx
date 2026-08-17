import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { TravelWiseLogo } from '../components/common/TravelWiseLogo';
import { useAuth } from '../contexts/AuthContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, demoLogin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err: any) {
      const msg = err.message || '';
      if (msg.includes('auth/invalid-credential') || msg.includes('invalid-credential') || msg.includes('user-not-found')) {
        setError(
          'Incorrect email or password. If you are registering anjalireal24@gmail.com or a new account for the first time, please click "Join TravelWise" below!'
        );
      } else if (msg.includes('auth/wrong-password')) {
        setError('Incorrect password. Please verify your password and try again.');
      } else if (msg.includes('auth/too-many-requests')) {
        setError('Access temporarily disabled due to many failed attempts. Please try again later.');
      } else {
        setError(err.message || 'Invalid email or password.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoAdmin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await demoLogin('admin');
      navigate('/admin', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Admin login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#F7F5EF]/60">
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#E3E7E2] p-8 sm:p-10 shadow-lg space-y-6">
        <div className="text-center space-y-3 flex flex-col items-center">
          <TravelWiseLogo variant="full" size="md" />
          <p className="text-xs text-[#66736C] max-w-xs">Sign in to access your curated journeys, saved spots, and concierge tools</p>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl font-medium leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#66736C] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#66736C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="anjalireal24@gmail.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E3E7E2] focus:border-[#0B3D2E] text-xs font-semibold text-[#18221E] outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#66736C]">
                Password
              </label>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#66736C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E3E7E2] focus:border-[#0B3D2E] text-xs font-semibold text-[#18221E] outline-none transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-[#0B3D2E] hover:bg-[#176B50] text-[#F7F5EF] font-semibold text-xs shadow-md shadow-[#0B3D2E]/20 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4 text-[#C8A96B]" />
          </button>
        </form>

        <div className="pt-2 border-t border-[#E3E7E2]/60 space-y-3">
          <button
            type="button"
            onClick={handleQuickDemoAdmin}
            disabled={isLoading}
            className="w-full py-2.5 px-3 rounded-xl bg-[#F7F5EF] hover:bg-[#E3E7E2]/60 text-[#0B3D2E] font-medium text-xs border border-[#E3E7E2] transition-colors flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-[#C8A96B]" />
            <span>1-Click Admin Console Access</span>
          </button>

          <p className="text-center text-xs text-[#66736C]">
            Don't have an account?{' '}
            <Link to="/signup" className="font-bold text-[#0B3D2E] hover:underline">
              Join TravelWise for free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
