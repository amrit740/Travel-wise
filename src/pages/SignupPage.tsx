import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';
import { TravelWiseLogo } from '../components/common/TravelWiseLogo';
import { useAuth } from '../contexts/AuthContext';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to sign up.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#F7F5EF]/60">
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#E3E7E2] p-8 sm:p-10 shadow-lg space-y-6">
        <div className="text-center space-y-3 flex flex-col items-center">
          <TravelWiseLogo variant="full" size="md" />
          <p className="text-xs text-[#66736C] max-w-xs">Start planning personalized travel itineraries in seconds</p>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl font-medium leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#66736C] mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#66736C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Anjali Sharma"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E3E7E2] focus:border-[#0B3D2E] text-xs font-semibold text-[#18221E] outline-none transition-colors"
              />
            </div>
          </div>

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
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#66736C] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#66736C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="•••••••• (min 6 characters)"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E3E7E2] focus:border-[#0B3D2E] text-xs font-semibold text-[#18221E] outline-none transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-[#0B3D2E] hover:bg-[#176B50] text-[#F7F5EF] font-semibold text-xs shadow-md shadow-[#0B3D2E]/20 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <span>{isLoading ? 'Creating Account...' : 'Join TravelWise Free'}</span>
            <ArrowRight className="w-4 h-4 text-[#C8A96B]" />
          </button>
        </form>

        <p className="text-center text-xs text-[#66736C]">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#0B3D2E] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
