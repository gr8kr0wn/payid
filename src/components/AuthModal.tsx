import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { X, Mail, Lock, ArrowRight, ShieldCheck, CheckCircle2, Sparkles, User } from 'lucide-react';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  provider: 'google' | 'email';
  avatarUrl?: string;
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: AuthUser) => void;
  allowDismiss?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  allowDismiss = true
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googlePromptOpen, setGooglePromptOpen] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setError(null);
    if (isSupabaseConfigured && supabase) {
      setLoading(true);
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin }
      });
      setLoading(false);
      if (oauthErr) {
        setError(oauthErr.message);
      }
      return;
    }

    // Interactive Google account selector when running without live OAuth keys
    setGooglePromptOpen(true);
  };

  const handleConfirmGoogleAccount = (selectedEmail: string) => {
    const cleanEmail = selectedEmail.trim() || 'player@gmail.com';
    const derivedName = cleanEmail.split('@')[0].replace(/[._]/g, ' ');
    const formattedName = derivedName.charAt(0).toUpperCase() + derivedName.slice(1);
    onLoginSuccess({
      id: `google-${Date.now()}`,
      email: cleanEmail,
      name: formattedName,
      provider: 'google'
    });
    setGooglePromptOpen(false);
    onClose();
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    if (isSupabaseConfigured && supabase) {
      try {
        if (mode === 'signup') {
          const { data, error: signUpErr } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: name || email.split('@')[0] } }
          });
          if (signUpErr) throw signUpErr;
          if (data.user) {
            onLoginSuccess({
              id: data.user.id,
              email: data.user.email || email,
              name: name || email.split('@')[0],
              provider: 'email'
            });
            onClose();
          }
        } else {
          const { data, error: signInErr } = await supabase.auth.signInWithPassword({
            email,
            password
          });
          if (signInErr) throw signInErr;
          if (data.user) {
            onLoginSuccess({
              id: data.user.id,
              email: data.user.email || email,
              name: data.user.user_metadata?.full_name || email.split('@')[0],
              provider: 'email'
            });
            onClose();
          }
        }
      } catch (err: any) {
        setError(err.message || 'Authentication failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Local persistent auth fallback
    setTimeout(() => {
      const displayName = name.trim() || email.split('@')[0];
      onLoginSuccess({
        id: `email-${Date.now()}`,
        email: email.trim(),
        name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
        provider: 'email'
      });
      setLoading(false);
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        className="relative bg-[#0e0a1e] border border-purple-500/40 rounded-3xl w-full max-w-md shadow-2xl shadow-purple-950/60 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Glow Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-purple-500 via-violet-500 to-cyan-400" />

        {/* Header */}
        <div className="p-6 pb-4 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-700 flex items-center justify-center text-white font-teko text-3xl font-black shadow-lg shadow-purple-600/30">
              V
            </div>
            <div>
              <h2 className="text-xl font-black text-white font-heading">
                {googlePromptOpen
                  ? 'Choose a Google Account'
                  : mode === 'login'
                  ? 'Welcome to V-Buy'
                  : 'Create Your Account'}
              </h2>
              <p className="text-xs text-slate-400">
                Sign in to save orders, unlock deals &amp; buy V-Bucks
              </p>
            </div>
          </div>

          {allowDismiss && (
            <button
              onClick={onClose}
              aria-label="Close login modal"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="px-6 pb-6 space-y-5">
          {googlePromptOpen ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-300">
                Select or enter your Google account to continue to <strong className="text-white">V-Buy</strong>:
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleConfirmGoogleAccount(googleEmail);
                }}
                className="space-y-3"
              >
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    className="w-full bg-[#15102b] border border-purple-500/30 focus:border-purple-400 text-white text-sm rounded-xl pl-10 pr-4 py-2.5 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Continue with Google Account</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>

              <button
                type="button"
                onClick={() => setGooglePromptOpen(false)}
                className="w-full text-xs text-slate-400 hover:text-white py-1"
              >
                ← Back to sign-in options
              </button>
            </div>
          ) : (
            <>
              {/* Google Sign In Button */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-3 shadow-lg transition-all active:scale-95"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              {/* Divider */}
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-purple-500/20" />
                <span className="shrink-0 mx-3 text-[11px] font-bold text-slate-500 uppercase">
                  or with email
                </span>
                <div className="flex-grow border-t border-purple-500/20" />
              </div>

              {/* Email & Password Form */}
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {mode === 'signup' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                      Gamer Tag / Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. NinjaPro"
                        className="w-full bg-[#15102b] border border-purple-500/30 focus:border-purple-400 text-white text-xs sm:text-sm rounded-xl pl-10 pr-4 py-2.5 outline-none"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-[#15102b] border border-purple-500/30 focus:border-purple-400 text-white text-xs sm:text-sm rounded-xl pl-10 pr-4 py-2.5 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#15102b] border border-purple-500/30 focus:border-purple-400 text-white text-xs sm:text-sm rounded-xl pl-10 pr-4 py-2.5 outline-none"
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition-all active:scale-95"
                >
                  <span>{loading ? 'Signing in...' : mode === 'login' ? 'Sign In with Email' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Mode Switch & Guest Option */}
              <div className="flex items-center justify-between pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'login' ? 'signup' : 'login');
                    setError(null);
                  }}
                  className="text-purple-300 hover:text-purple-200 font-semibold"
                >
                  {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
                </button>

                {allowDismiss && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="text-slate-400 hover:text-white"
                  >
                    Browse as guest
                  </button>
                )}
              </div>
            </>
          )}

          {/* Security Footer */}
          <div className="pt-3 border-t border-purple-500/15 flex items-center justify-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Protected by 256-bit SSL encryption</span>
          </div>
        </div>
      </div>
    </div>
  );
};
