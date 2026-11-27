import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, Database, KeyRound } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { useFitCore } from '../context/FitCoreContext';

const SupabaseSetupNotice: React.FC<{ onEnterSandbox: () => void }> = ({ onEnterSandbox }) => (
  <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 space-y-3">
    <div className="flex items-start gap-3">
      <Database className="h-5 w-5 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
      <div className="space-y-1.5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Supabase Database & Authentication Not Configured Yet
        </h2>
        <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-100/90">
          Add <code className="bg-black/10 dark:bg-black/40 px-1 py-0.5 rounded">VITE_SUPABASE_URL</code>,{' '}
          <code className="bg-black/10 dark:bg-black/40 px-1 py-0.5 rounded">VITE_SUPABASE_ANON_KEY</code>, and{' '}
          <code className="bg-black/10 dark:bg-black/40 px-1 py-0.5 rounded">SUPABASE_SERVICE_ROLE_KEY</code> to your environment and run{' '}
          <code className="bg-black/10 dark:bg-black/40 px-1 py-0.5 rounded">supabase/migrations/001_fitcore_schema.sql</code> to enable persistent user accounts.
        </p>
      </div>
    </div>
    <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
      <span className="text-[11px] text-amber-800 dark:text-amber-200/80">
        Need to inspect the full FITCORE platform right now?
      </span>
      <button
        type="button"
        onClick={onEnterSandbox}
        className="inline-flex items-center gap-2 rounded-lg bg-[#A3E635] px-4 py-2 text-xs font-semibold text-[#090A0B] hover:bg-[#BEF264] transition-colors"
      >
        <span>Enter Preview Sandbox (In-Memory Only)</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  </div>
);

export const LoginPage: React.FC = () => {
  const { isSupabaseConfigured, signInWithSupabase, enterSandboxMode } = useFitCore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isSupabaseConfigured) {
      setError('Supabase credentials are not configured yet. Configure .env or enter Preview Sandbox below.');
      return;
    }
    setLoading(true);
    const res = await signInWithSupabase(email.trim(), password);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    navigate(fromPath, { replace: true });
  };

  const handleSandbox = () => {
    enterSandboxMode();
    navigate('/onboarding');
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-md px-6 py-14 lg:py-20 space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-4xl font-bold text-slate-900 dark:text-white">Sign in to FITCORE</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Access your metabolic analysis, food diary, workout logs, and AI fitness coach.
          </p>
        </div>

        {!isSupabaseConfigured && <SupabaseSetupNotice onEnterSandbox={handleSandbox} />}

        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <label className="block text-xs text-slate-700 dark:text-slate-300">
            Email Address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={!isSupabaseConfigured}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white disabled:opacity-50"
            />
          </label>

          <label className="block text-xs text-slate-700 dark:text-slate-300">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={!isSupabaseConfigured}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white disabled:opacity-50"
            />
          </label>

          <div className="flex items-center justify-between text-xs">
            <Link to="/forgot-password" className="text-lime-700 dark:text-[#A3E635] hover:underline">
              Forgot password?
            </Link>
            <Link to="/register" className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
              Create account
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading || !isSupabaseConfigured}
            className="w-full rounded-lg bg-[#A3E635] py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264] disabled:opacity-40 transition-colors"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </section>
    </PublicLayout>
  );
};

export const RegisterPage: React.FC = () => {
  const { isSupabaseConfigured, registerWithSupabase, enterSandboxMode } = useFitCore();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isSupabaseConfigured) {
      setError('Supabase credentials are not configured yet. Configure .env or enter Preview Sandbox.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const res = await registerWithSupabase(email.trim(), password, fullName.trim());
    setLoading(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    if (res.needsEmailVerification) {
      setVerificationSent(true);
      return;
    }
    navigate('/onboarding', { replace: true });
  };

  const handleSandbox = () => {
    enterSandboxMode(fullName.trim() || undefined);
    navigate('/onboarding');
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-md px-6 py-14 lg:py-20 space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-4xl font-bold text-slate-900 dark:text-white">Create your FITCORE account</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Personalize your calorie targets, meal plans, and workout splits in a few steps.
          </p>
        </div>

        {!isSupabaseConfigured && <SupabaseSetupNotice onEnterSandbox={handleSandbox} />}

        {verificationSent ? (
          <div className="rounded-2xl border border-lime-600/40 dark:border-[#A3E635]/40 bg-lime-500/10 dark:bg-[#A3E635]/10 p-6 space-y-3">
            <div className="flex items-center gap-2 text-lime-700 dark:text-[#A3E635]">
              <CheckCircle2 className="h-5 w-5" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Verify Your Email Address</h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              We sent a verification link to <strong>{email}</strong>. Open the link in your inbox to activate your account and launch onboarding.
            </p>
            <Link to="/login" className="inline-block text-xs font-semibold text-lime-700 dark:text-[#A3E635] hover:underline">
              Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Full Name
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="Ayesha Khan / Hamza Ali"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </label>

            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Email Address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={!isSupabaseConfigured}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white disabled:opacity-50"
              />
            </label>

            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Password (minimum 8 characters)
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={!isSupabaseConfigured}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white disabled:opacity-50"
              />
            </label>

            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Confirm Password
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={!isSupabaseConfigured}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white disabled:opacity-50"
              />
            </label>

            <button
              type="submit"
              disabled={loading || !isSupabaseConfigured}
              className="w-full rounded-lg bg-[#A3E635] py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264] disabled:opacity-40 transition-colors"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>

            <p className="text-center text-xs text-slate-600 dark:text-slate-400">
              Already registered?{' '}
              <Link to="/login" className="text-lime-700 dark:text-[#A3E635] hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        )}
      </section>
    </PublicLayout>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const { isSupabaseConfigured, sendPasswordReset } = useFitCore();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await sendPasswordReset(email.trim());
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setSent(true);
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-md px-6 py-14 lg:py-24 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] text-lime-700 dark:text-[#A3E635]">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="font-display text-4xl font-bold text-slate-900 dark:text-white">Reset your password</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Enter your account email and Supabase will send a secure password recovery link.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-100">
            Supabase authentication is not configured yet. Set <code className="bg-black/10 dark:bg-black/40 px-1 rounded">VITE_SUPABASE_URL</code> and <code className="bg-black/10 dark:bg-black/40 px-1 rounded">VITE_SUPABASE_ANON_KEY</code> to enable password recovery emails.
          </div>
        )}

        {sent ? (
          <div className="rounded-2xl border border-lime-600/40 dark:border-[#A3E635]/40 bg-lime-500/10 dark:bg-[#A3E635]/10 p-6 text-sm text-slate-700 dark:text-slate-200 space-y-2">
            <p className="font-semibold text-slate-900 dark:text-white">Recovery Email Sent</p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              If an account exists for {email}, you will receive a password reset link shortly.
            </p>
            <Link to="/login" className="inline-block pt-2 text-xs font-semibold text-lime-700 dark:text-[#A3E635] hover:underline">
              Back to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleReset} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200">
                {error}
              </div>
            )}
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Email Address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={!isSupabaseConfigured}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white disabled:opacity-50"
              />
            </label>
            <button
              type="submit"
              disabled={loading || !isSupabaseConfigured}
              className="w-full rounded-lg bg-[#A3E635] py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264] disabled:opacity-40"
            >
              {loading ? 'Sending link...' : 'Send Reset Link'}
            </button>
          </form>
        )}
      </section>
    </PublicLayout>
  );
};
