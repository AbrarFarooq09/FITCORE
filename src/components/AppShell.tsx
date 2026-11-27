import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Calculator,
  Camera,
  CheckCheck,
  ChefHat,
  Dumbbell,
  FileText,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Ruler,
  Scale,
  Settings,
  ShoppingCart,
  Sparkles,
  User,
  Utensils,
  X,
} from 'lucide-react';
import { useFitCore } from '../context/FitCoreContext';
import { ThemeToggle } from './ThemeToggle';

interface NavGroup {
  label: string;
  items: Array<{ to: string; label: string; icon: React.ComponentType<{ className?: string }> }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/body-analysis', label: 'Body Analysis', icon: Activity },
      { to: '/calorie-calculator', label: 'Calorie Calculator', icon: Calculator },
    ],
  },
  {
    label: 'Nutrition',
    items: [
      { to: '/nutrition', label: 'Macro Targets', icon: Flame },
      { to: '/food-diary', label: 'Food Diary', icon: Utensils },
      { to: '/diet-planner', label: 'Diet Planner', icon: ChefHat },
      { to: '/grocery-list', label: 'Grocery Planner', icon: ShoppingCart },
      { to: '/food-scanner', label: 'Food Photo Scanner', icon: Camera },
    ],
  },
  {
    label: 'Training & Recovery',
    items: [
      { to: '/workout-planner', label: 'Workout Planner', icon: Dumbbell },
      { to: '/exercise-library', label: 'Exercise Library', icon: BookOpen },
      { to: '/sleep-recovery', label: 'Sleep & Hydration', icon: Moon },
    ],
  },
  {
    label: 'Tracking & AI',
    items: [
      { to: '/progress', label: 'Transformation', icon: Scale },
      { to: '/body-measurements', label: 'Measurements', icon: Ruler },
      { to: '/ai-coach', label: 'AI Fitness Coach', icon: Sparkles },
      { to: '/reports', label: 'Analytics & PDF', icon: BarChart3 },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/profile', label: 'Profile', icon: User },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export const AppShell: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const {
    authMode,
    isSupabaseConfigured,
    profile,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    exitSession,
  } = useFitCore();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleSignOut = async () => {
    await exitSession();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#0D0F12] border-r border-slate-200 dark:border-white/10">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
        <Link to="/dashboard" className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          FITCORE
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#A3E635]/20 text-lime-800 dark:bg-[#A3E635]/15 dark:text-[#A3E635]'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-200 dark:border-white/10 p-3 space-y-2">
        <div className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#121417] border border-slate-200 dark:border-white/5">
          <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
            {profile.fullName || 'FITCORE Member'}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {authMode === 'supabase' ? 'Supabase Connected' : 'Preview Sandbox (Session)'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-[#090A0B] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full">{sidebarContent}</div>
          <button
            type="button"
            className="flex-1 bg-black/60"
            onClick={() => setSidebarOpen(false)}
            aria-label="Dismiss sidebar overlay"
          />
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {authMode === 'sandbox' && (
          <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Preview Sandbox Mode:</strong>{' '}
              {isSupabaseConfigured
                ? 'You are browsing without a signed-in Supabase account. Entries stay in memory for this session.'
                : 'Supabase credentials (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) are not configured yet. Records remain in session memory until configured.'}
            </span>
            <Link to="/settings" className="underline font-medium hover:text-slate-950 dark:hover:text-white">
              View Setup Guide
            </Link>
          </div>
        )}

        <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-[#090A0B]/90 backdrop-blur-md px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                FITCORE <span aria-hidden="true">/</span> {title}
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 relative">
            <Link
              to="/reports"
              className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/20 hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5 text-lime-700 dark:text-[#A3E635]" />
              <span>Reports</span>
            </Link>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/20"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#A3E635] px-1 text-[10px] font-bold text-[#090A0B] tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] shadow-2xl p-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs text-lime-700 dark:text-[#A3E635] hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Mark all read</span>
                  </button>
                </div>
                <div className="mt-3 max-h-72 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className={`w-full text-left rounded-lg border p-3 transition-colors ${
                          n.isRead
                            ? 'border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0D0F12] text-slate-500 dark:text-slate-400'
                            : 'border-[#A3E635]/50 bg-[#A3E635]/10 dark:bg-[#A3E635]/5 text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{n.title}</span>
                          <span className="text-[11px] text-slate-500">{n.createdAt.slice(0, 10)}</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed opacity-90">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200 dark:border-white/10 flex justify-between items-center text-xs">
                  <Link
                    to="/settings"
                    onClick={() => setNotifOpen(false)}
                    className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    Notification Preferences
                  </Link>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
