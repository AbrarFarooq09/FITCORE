import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useFitCore } from '../context/FitCoreContext';
import { ThemeToggle } from './ThemeToggle';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { authMode } = useFitCore();
  const location = useLocation();
  const isAuthenticated = authMode !== 'unauthenticated';

  const navLinks = [
    { to: '/features', label: 'Features' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
    { to: '/login', label: 'Sign In' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#090A0B] dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-[#090A0B]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single text element wordmark */}
          <Link
            to="/"
            className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            FITCORE
          </Link>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300">
            {navLinks.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-950 dark:hover:text-white ${
                    active ? 'text-lime-700 dark:text-[#A3E635]' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + 1 primary action */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <ThemeToggle />
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="rounded-lg bg-[#A3E635] px-4 py-2 text-sm font-semibold text-[#090A0B] transition-colors hover:bg-[#BEF264] whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Open Dashboard' : 'Start Your Fitness Journey'}
            </Link>
          </div>

          <div className="md:hidden flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] px-6 py-4 space-y-2">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-lime-700 dark:hover:text-[#A3E635]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              onClick={() => setMobileOpen(false)}
              className="mt-2 block w-full rounded-lg bg-[#A3E635] px-4 py-3 text-center text-sm font-semibold text-[#090A0B]"
            >
              {isAuthenticated ? 'Open Dashboard' : 'Start Your Fitness Journey'}
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] py-12">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div className="md:col-span-2 space-y-3">
              <span className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">FITCORE</span>
              <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Understand Your Body. Train Smarter. Live Stronger. Evidence-informed metabolic analysis, Pakistani and international nutrition tracking, and structured workout planning.
              </p>
              <p className="text-xs text-slate-500">
                All calculations and AI guidance are educational estimates and do not replace qualified medical or dietetic care.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-slate-700 dark:text-slate-300 uppercase mb-3">Platform</h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/features" className="hover:text-slate-950 dark:hover:text-white transition-colors">Features</Link></li>
                <li><Link to="/about" className="hover:text-slate-950 dark:hover:text-white transition-colors">About FITCORE</Link></li>
                <li><Link to="/contact" className="hover:text-slate-950 dark:hover:text-white transition-colors">Contact</Link></li>
                <li><Link to="/login" className="hover:text-slate-950 dark:hover:text-white transition-colors">Sign In</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-slate-700 dark:text-slate-300 uppercase mb-3">Legal & Setup</h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/privacy" className="hover:text-slate-950 dark:hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-slate-950 dark:hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link to="/register" className="hover:text-slate-950 dark:hover:text-white transition-colors">Create Account</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 border-t border-slate-200 dark:border-white/10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} FITCORE. All rights reserved.</span>
            <span>Built for clear, measurable training and nutrition habits.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
