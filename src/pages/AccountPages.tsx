import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Download, KeyRound, Shield, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useFitCore } from '../context/FitCoreContext';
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
      <form onSubmit={handleSave} className="max-w-3xl rounded-2xl border border-white/10 bg-[#121417] p-6 space-y-5">
        <h2 className="font-display text-xl font-bold text-white">Personal & Preference Settings</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs text-slate-300">
            Full Name
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block text-xs text-slate-300">
            Country
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
            />
          </label>
          <label className="block text-xs text-slate-300">
            Measurement Units
            <select
              value={preferredUnits}
              onChange={(e) => setPreferredUnits(e.target.value as UnitSystem)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
            >
              <option value="metric">Metric (kg / cm)</option>
              <option value="imperial">Imperial (lb / ft)</option>
            </select>
          </label>
          <label className="block text-xs text-slate-300">
            Preferred Currency
            <select
              value={preferredCurrency}
              onChange={(e) => setPreferredCurrency(e.target.value as CurrencyCode)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
            >
              <option value="PKR">PKR</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="EUR">EUR</option>
              <option value="AED">AED</option>
            </select>
          </label>
          <label className="block text-xs text-slate-300">
            Dietary Preference
            <select
              value={dietaryPreference}
              onChange={(e) => setDietaryPreference(e.target.value as DietaryPreference)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
            >
              <option value="halal">Halal</option>
              <option value="no_restrictions">No Restrictions</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="vegan">Vegan</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label className="block text-xs text-slate-300">
            Daily Food Budget ({preferredCurrency})
            <input
              type="number"
              min={0}
              value={dailyFoodBudget}
              onChange={(e) => setDailyFoodBudget(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white font-mono"
            />
          </label>
        </div>

        <label className="block text-xs text-slate-300">
          Allergies (comma separated)
          <input
            type="text"
            value={allergiesText}
            onChange={(e) => setAllergiesText(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
          />
        </label>

        <label className="block text-xs text-slate-300">
          Injuries or Exercise Limitations (Optional)
          <textarea
            rows={3}
            value={injuries}
            onChange={(e) => setInjuries(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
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
        {/* Notifications & Privacy */}
        <div className="rounded-2xl border border-white/10 bg-[#121417] p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-white">Notifications & Privacy</h2>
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
                <span className="text-slate-200">{label}</span>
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

            <label className="flex items-center justify-between gap-4 pt-3 border-t border-white/10 cursor-pointer">
              <div>
                <p className="text-slate-200">Share logged metrics with AI Fitness Coach</p>
                <p className="text-xs text-slate-400">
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
        <div className="rounded-2xl border border-white/10 bg-[#121417] p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#A3E635]" />
            <h2 className="font-display text-xl font-bold text-white">Integration Configuration Status</h2>
          </div>
          <div className="space-y-2 text-xs text-slate-300">
            <p>
              Supabase Client Auth & DB:{' '}
              <strong className={isSupabaseConfigured ? 'text-[#A3E635]' : 'text-amber-300'}>
                {isSupabaseConfigured ? 'Configured' : 'Not Configured (Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY)'}
              </strong>
            </p>
            <p>
              Supabase Service Role (Server Account Deletion):{' '}
              <strong className={healthStatus?.supabaseAdminConfigured ? 'text-[#A3E635]' : 'text-amber-300'}>
                {healthStatus?.supabaseAdminConfigured ? 'Configured' : 'Not Configured (Add SUPABASE_SERVICE_ROLE_KEY)'}
              </strong>
            </p>
            <p>
              Server-Side Gemini AI:{' '}
              <strong className={healthStatus?.geminiConfigured ? 'text-[#A3E635]' : 'text-amber-300'}>
                {healthStatus?.geminiConfigured ? 'Configured' : 'Not Configured (Add GEMINI_API_KEY on server)'}
              </strong>
            </p>
          </div>
        </div>

        {/* Password Update */}
        {authMode === 'supabase' && (
          <form onSubmit={handlePasswordChange} className="rounded-2xl border border-white/10 bg-[#121417] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#A3E635]" />
              <h2 className="font-display text-xl font-bold text-white">Update Password</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <input
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 chars)"
                className="flex-1 min-w-[200px] rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2 text-sm text-white"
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
        <div className="rounded-2xl border border-white/10 bg-[#121417] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Data Portability & Account Removal</h2>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={exportAllUserDataJson}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#090A0B] px-4 py-2 text-xs font-medium text-white hover:border-[#A3E635]/40"
            >
              <Download className="h-3.5 w-3.5 text-[#A3E635]" />
              <span>Export Personal Data (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{authMode === 'supabase' ? 'Delete Account' : 'Exit Sandbox Session'}</span>
            </button>
          </div>

          {confirmDelete && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 space-y-3">
              <div className="flex items-start gap-2 text-xs text-rose-200">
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
                  className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white"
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
