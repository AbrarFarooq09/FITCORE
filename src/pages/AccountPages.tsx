import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Download, KeyRound, Moon, Shield, Sun, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useFitCore } from '../context/FitCoreContext';
import { useTheme } from '../context/ThemeContext';
import type { CurrencyCode, DietaryPreference, UnitSystem } from '../types/fitness';

export const ProfilePage: React.FC = () => {
  const { profile, saveProfile } = useFitCore();

  const [fullName, setFullName] = useState(profile.fullName);
  const [country, setCountry] = useState(profile.country);
  const [preferredUnits, setPreferredUnits] = useState<UnitSystem>(profile.preferredUnits);
  const [preferredCurrency, setPreferredCurrency] = useState<CurrencyCode>(profile.preferredCurrency);
  const [dietaryPreference, setDietaryPreference] = useState<DietaryPreference>(profile.dietaryPreference);
  const [allergiesText, setAllergiesText] = useState(profile.allergies.join(', '));
  const [dailyFoodBudget, setDailyFoodBudget] = useState(String(profile.dailyFoodBudget || 850));
  const [injuries, setInjuries] = useState(profile.injuriesLimitations);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await saveProfile({
      fullName: fullName.trim(),
      country: country.trim(),
      preferredUnits,
      preferredCurrency,
      dietaryPreference,
      allergies: allergiesText.split(',').map((s) => s.trim()).filter(Boolean),
      dailyFoodBudget: dailyFoodBudget ? Number(dailyFoodBudget) : undefined,
      injuriesLimitations: injuries.trim(),
    });
    setSaving(false);
  };

  return (
    <AppShell title="Athlete Profile">
      <form onSubmit={handleSave} className="max-w-3xl rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-5">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Personal & Preference Settings</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs text-slate-700 dark:text-slate-300">
            Full Name
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </label>
          <label className="block text-xs text-slate-700 dark:text-slate-300">
            Country
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </label>
          <label className="block text-xs text-slate-700 dark:text-slate-300">
            Measurement Units
            <select
              value={preferredUnits}
              onChange={(e) => setPreferredUnits(e.target.value as UnitSystem)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              <option value="metric">Metric (kg / cm)</option>
              <option value="imperial">Imperial (lb / ft)</option>
            </select>
          </label>
          <label className="block text-xs text-slate-700 dark:text-slate-300">
            Preferred Currency
            <select
              value={preferredCurrency}
              onChange={(e) => setPreferredCurrency(e.target.value as CurrencyCode)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              <option value="PKR">PKR</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="EUR">EUR</option>
              <option value="AED">AED</option>
            </select>
          </label>
          <label className="block text-xs text-slate-700 dark:text-slate-300">
            Dietary Preference
            <select
              value={dietaryPreference}
              onChange={(e) => setDietaryPreference(e.target.value as DietaryPreference)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              <option value="halal">Halal</option>
              <option value="no_restrictions">No Restrictions</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="vegan">Vegan</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label className="block text-xs text-slate-700 dark:text-slate-300">
            Daily Food Budget ({preferredCurrency})
            <input
              type="number"
              min={0}
              value={dailyFoodBudget}
              onChange={(e) => setDailyFoodBudget(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white font-mono"
            />
          </label>
        </div>

        <label className="block text-xs text-slate-700 dark:text-slate-300">
          Allergies (comma separated)
          <input
            type="text"
            value={allergiesText}
            onChange={(e) => setAllergiesText(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
          />
        </label>

        <label className="block text-xs text-slate-700 dark:text-slate-300">
          Injuries or Exercise Limitations (Optional)
          <textarea
            rows={3}
            value={injuries}
            onChange={(e) => setInjuries(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[#A3E635] px-5 py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264] disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </AppShell>
  );
};

export const SettingsPage: React.FC = () => {
  const {
    authMode,
    isSupabaseConfigured,
    profile,
    saveProfile,
    updatePassword,
    exportAllUserDataJson,
    deleteAccount,
    pushToast,
  } = useFitCore();
  const { theme, setTheme } = useTheme();

  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [healthStatus, setHealthStatus] = useState<{
    geminiConfigured: boolean;
    supabaseConfigured: boolean;
    supabaseAdminConfigured: boolean;
  } | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then(setHealthStatus)
      .catch(() => setHealthStatus(null));
  }, []);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      pushToast('error', 'Password must be at least 8 characters.');
      return;
    }
    const res = await updatePassword(newPassword);
    if (res.error) pushToast('error', res.error);
    else {
      pushToast('success', 'Password updated.');
      setNewPassword('');
    }
  };

  const handleDelete = async () => {
    const res = await deleteAccount();
    if (res.error) {
      pushToast('error', res.error);
    } else {
      navigate('/');
    }
  };

  return (
    <AppShell title="Settings & Security">
      <div className="max-w-3xl space-y-6">
        {/* Appearance Theme Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Appearance</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Choose between Dark Mode and Light Mode for your FITCORE workspace.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                theme === 'dark'
                  ? 'border-[#A3E635] bg-[#A3E635]/10 text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
              }`}
            >
              <Moon className={`h-5 w-5 ${theme === 'dark' ? 'text-lime-700 dark:text-[#A3E635]' : 'text-slate-500'}`} />
              <div>
                <p className="text-sm font-semibold">Dark Mode</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Deep obsidian surface with neon lime accents</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                theme === 'light'
                  ? 'border-lime-600 bg-lime-50 dark:bg-[#A3E635]/10 text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
              }`}
            >
              <Sun className={`h-5 w-5 ${theme === 'light' ? 'text-lime-700 dark:text-[#A3E635]' : 'text-slate-500'}`} />
              <div>
                <p className="text-sm font-semibold">Light Mode</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Crisp daylight canvas with high-contrast text</p>
              </div>
            </button>
          </div>
        </div>

        {/* Notifications & Privacy */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Notifications & Privacy</h2>
          <div className="space-y-3 text-sm">
            {(
              [
                ['workoutReminder', 'In-app workout reminders'],
                ['foodReminder', 'Daily food logging reminders'],
                ['hydrationReminder', 'Hydration target reminders'],
                ['weeklySummary', 'Weekly progress summary notifications'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between gap-4 cursor-pointer">
                <span className="text-slate-800 dark:text-slate-200">{label}</span>
                <input
                  type="checkbox"
                  checked={profile.notificationPrefs[key]}
                  onChange={(e) =>
                    saveProfile({
                      notificationPrefs: {
                        ...profile.notificationPrefs,
                        [key]: e.target.checked,
                      },
                    })
                  }
                  className="accent-[#A3E635] h-4 w-4"
                />
              </label>
            ))}

            <label className="flex items-center justify-between gap-4 pt-3 border-t border-slate-200 dark:border-white/10 cursor-pointer">
              <div>
                <p className="text-slate-800 dark:text-slate-200">Share logged metrics with AI Fitness Coach</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  When disabled, AI Coach answers general questions without seeing your personal targets or diary summary.
                </p>
              </div>
              <input
                type="checkbox"
                checked={profile.privacyPrefs.shareAnalyticsWithCoach}
                onChange={(e) =>
                  saveProfile({
                    privacyPrefs: {
                      ...profile.privacyPrefs,
                      shareAnalyticsWithCoach: e.target.checked,
                    },
                  })
                }
                className="accent-[#A3E635] h-4 w-4 shrink-0"
              />
            </label>
          </div>
        </div>

        {/* Supabase & Server Integration Checklist */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-lime-700 dark:text-[#A3E635]" />
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Integration Configuration Status</h2>
          </div>
          <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
            <p>
              Supabase Client Auth & DB:{' '}
              <strong className={isSupabaseConfigured ? 'text-lime-700 dark:text-[#A3E635]' : 'text-amber-700 dark:text-amber-300'}>
                {isSupabaseConfigured ? 'Configured' : 'Not Configured (Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY)'}
              </strong>
            </p>
            <p>
              Supabase Service Role (Server Account Deletion):{' '}
              <strong className={healthStatus?.supabaseAdminConfigured ? 'text-lime-700 dark:text-[#A3E635]' : 'text-amber-700 dark:text-amber-300'}>
                {healthStatus?.supabaseAdminConfigured ? 'Configured' : 'Not Configured (Add SUPABASE_SERVICE_ROLE_KEY)'}
              </strong>
            </p>
            <p>
              Server-Side Gemini AI:{' '}
              <strong className={healthStatus?.geminiConfigured ? 'text-lime-700 dark:text-[#A3E635]' : 'text-amber-700 dark:text-amber-300'}>
                {healthStatus?.geminiConfigured ? 'Configured' : 'Not Configured (Add GEMINI_API_KEY on server)'}
              </strong>
            </p>
          </div>
        </div>

        {/* Password Update */}
        {authMode === 'supabase' && (
          <form onSubmit={handlePasswordChange} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-lime-700 dark:text-[#A3E635]" />
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Update Password</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <input
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 chars)"
                className="flex-1 min-w-[200px] rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#A3E635] px-4 py-2 text-xs font-semibold text-[#090A0B]"
              >
                Update Password
              </button>
            </div>
          </form>
        )}

        {/* Data Export & Account Deletion */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Data Portability & Account Removal</h2>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={exportAllUserDataJson}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#090A0B] px-4 py-2 text-xs font-medium text-slate-900 dark:text-white hover:border-lime-500/40 dark:hover:border-[#A3E635]/40"
            >
              <Download className="h-3.5 w-3.5 text-lime-700 dark:text-[#A3E635]" />
              <span>Export Personal Data (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-700 dark:text-rose-200 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{authMode === 'supabase' ? 'Delete Account' : 'Exit Sandbox Session'}</span>
            </button>
          </div>

          {confirmDelete && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 space-y-3">
              <div className="flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  {authMode === 'supabase'
                    ? 'This permanently removes your account, personal logs, and private progress photos from Supabase. This action cannot be undone.'
                    : 'This clears your current Preview Sandbox session and returns to the landing page.'}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-slate-300 dark:border-white/15 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Confirm Permanent Action
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};
