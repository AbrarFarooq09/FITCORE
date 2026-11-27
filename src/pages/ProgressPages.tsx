import React, { useMemo, useState } from 'react';
import { Lock, Trash2, Upload } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { useFitCore } from '../context/FitCoreContext';
import { useTheme } from '../context/ThemeContext';
import { kgToLb } from '../lib/calculations';
import type { ProgressPhotoEntry } from '../types/fitness';

export const ProgressPage: React.FC = () => {
  const {
    profile,
    bodyMetrics,
    workoutSessions,
    progressPhotos,
    addBodyMetric,
    uploadProgressPhoto,
    deleteProgressPhoto,
  } = useFitCore();
  const { theme } = useTheme();

  const [range, setRange] = useState<'weekly' | 'monthly' | 'all'>('all');
  const [quickWeight, setQuickWeight] = useState(profile.currentWeightKg);
  const [photoAngle, setPhotoAngle] = useState<ProgressPhotoEntry['angle']>('front');
  const [photoDate, setPhotoDate] = useState(new Date().toISOString().slice(0, 10));
  const [photoNotes, setPhotoNotes] = useState('');
  const [beforeId, setBeforeId] = useState<string>('');
  const [afterId, setAfterId] = useState<string>('');

  const isImperial = profile.preferredUnits === 'imperial';

  const chartData = useMemo(() => {
    const sorted = [...bodyMetrics].sort((a, b) => a.recordedOn.localeCompare(b.recordedOn));
    const filtered =
      range === 'weekly'
        ? sorted.slice(-7)
        : range === 'monthly'
        ? sorted.slice(-30)
        : sorted;
    return filtered.map((m) => ({
      date: m.recordedOn.slice(5),
      weight: isImperial ? kgToLb(m.weightKg) : m.weightKg,
    }));
  }, [bodyMetrics, isImperial, range]);

  const personalRecords = useMemo(() => {
    const map = new Map<string, { weightKg: number; reps: number }>();
    for (const sess of workoutSessions) {
      for (const s of sess.sets) {
        if (!s.completed) continue;
        const prev = map.get(s.exerciseName);
        if (!prev || s.weightKg > prev.weightKg) {
          map.set(s.exerciseName, { weightKg: s.weightKg, reps: s.completedReps });
        }
      }
    }
    return Array.from(map.entries());
  }, [workoutSessions]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadProgressPhoto(file, photoAngle, photoDate, profile.currentWeightKg, photoNotes);
    setPhotoNotes('');
    e.target.value = '';
  };

  const beforePhoto = progressPhotos.find((p) => p.id === beforeId) || progressPhotos[progressPhotos.length - 1];
  const afterPhoto = progressPhotos.find((p) => p.id === afterId) || progressPhotos[0];

  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
  const lineColor = theme === 'dark' ? '#A3E635' : '#65A30D';
  const tooltipStyle =
    theme === 'dark'
      ? {
          backgroundColor: '#121417',
          borderColor: 'rgba(255,255,255,0.12)',
          borderRadius: '0.75rem',
          color: '#F1F5F9',
        }
      : {
          backgroundColor: '#FFFFFF',
          borderColor: '#E2E8F0',
          borderRadius: '0.75rem',
          color: '#0F172A',
        };

  return (
    <AppShell title="Body Transformation Tracker">
      <div className="space-y-6">
        {/* Quick Weigh-In + Goal Summary */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Weight & Goal Progress</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              Current: {isImperial ? `${kgToLb(profile.currentWeightKg)} lb` : `${profile.currentWeightKg} kg`} · Target:{' '}
              {isImperial ? `${kgToLb(profile.targetWeightKg)} lb` : `${profile.targetWeightKg} kg`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.2"
              value={quickWeight}
              onChange={(e) => setQuickWeight(Number(e.target.value))}
              aria-label="Weight in kg"
              className="w-24 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
            />
            <button
              type="button"
              onClick={() =>
                addBodyMetric({
                  recordedOn: new Date().toISOString().slice(0, 10),
                  weightKg: quickWeight,
                })
              }
              className="rounded-lg bg-[#A3E635] px-4 py-2 text-xs font-semibold text-[#090A0B] hover:bg-[#BEF264]"
            >
              Log Weigh-In (kg)
            </button>
          </div>
        </div>

        {/* Weight Trend Chart */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Weight Trend</h3>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#090A0B] p-1 rounded-lg border border-slate-200 dark:border-white/10">
              {(['weekly', 'monthly', 'all'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-3 py-1 text-xs rounded-md capitalize ${
                    range === r ? 'bg-[#A3E635] text-[#090A0B] font-semibold' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {chartData.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-500">
              Log weigh-ins above to view your real weight progression trend.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} domain={['auto', 'auto']} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="weight" stroke={lineColor} strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Private Progress Photos + Comparison */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-lime-700 dark:text-[#A3E635]" />
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">Private Progress Photos</h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Photos are private to your account only (owner-scoped Supabase Storage bucket with signed URLs).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Date
              <input
                type="date"
                value={photoDate}
                onChange={(e) => setPhotoDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-xs text-slate-900 dark:text-white font-mono"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Angle
              <select
                value={photoAngle}
                onChange={(e) => setPhotoAngle(e.target.value as ProgressPhotoEntry['angle'])}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-xs text-slate-900 dark:text-white capitalize"
              >
                <option value="front">Front</option>
                <option value="side">Side</option>
                <option value="back">Back</option>
              </select>
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Optional Note
              <input
                type="text"
                value={photoNotes}
                onChange={(e) => setPhotoNotes(e.target.value)}
                placeholder="Morning fasted check-in"
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </label>
            <label className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#A3E635] px-4 py-2.5 text-xs font-semibold text-[#090A0B] cursor-pointer hover:bg-[#BEF264]">
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Photo</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>

          {progressPhotos.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-6 text-center text-xs text-slate-500">
              No private progress photos uploaded yet.
            </p>
          ) : (
            <div className="space-y-5">
              {progressPhotos.length >= 2 && beforePhoto && afterPhoto && (
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">Before & After Comparison</span>
                    <div className="flex gap-2">
                      <select
                        value={beforePhoto.id}
                        onChange={(e) => setBeforeId(e.target.value)}
                        className="rounded border border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] px-2 py-1 text-slate-900 dark:text-white"
                      >
                        {progressPhotos.map((p) => (
                          <option key={p.id} value={p.id}>
                            Before: {p.takenOn} ({p.angle})
                          </option>
                        ))}
                      </select>
                      <select
                        value={afterPhoto.id}
                        onChange={(e) => setAfterId(e.target.value)}
                        className="rounded border border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] px-2 py-1 text-slate-900 dark:text-white"
                      >
                        {progressPhotos.map((p) => (
                          <option key={p.id} value={p.id}>
                            After: {p.takenOn} ({p.angle})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <img
                        src={beforePhoto.previewUrl}
                        alt={`Before ${beforePhoto.takenOn}`}
                        className="h-56 w-full rounded-lg object-cover bg-slate-200 dark:bg-[#121417]"
                      />
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                        {beforePhoto.takenOn} · {beforePhoto.angle}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <img
                        src={afterPhoto.previewUrl}
                        alt={`After ${afterPhoto.takenOn}`}
                        className="h-56 w-full rounded-lg object-cover bg-slate-200 dark:bg-[#121417]"
                      />
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                        {afterPhoto.takenOn} · {afterPhoto.angle}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {progressPhotos.map((ph) => (
                  <div key={ph.id} className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] overflow-hidden">
                    {ph.previewUrl && (
                      <img src={ph.previewUrl} alt={`${ph.angle} ${ph.takenOn}`} className="h-40 w-full object-cover" />
                    )}
                    <div className="p-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-mono text-slate-900 dark:text-white">{ph.takenOn}</p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 capitalize">{ph.angle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteProgressPhoto(ph.id)}
                        className="text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400"
                        aria-label="Delete photo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Personal Records */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-3">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Recorded Lifting Personal Records</h3>
          {personalRecords.length === 0 ? (
            <p className="text-xs text-slate-500">
              Complete workout sets in Workout Planner to track your personal best lifts.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {personalRecords.map(([exercise, pr]) => (
                <div key={exercise} className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4">
                  <p className="text-xs text-slate-600 dark:text-slate-400 truncate">{exercise}</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-lime-700 dark:text-[#A3E635] tabular-nums">
                    {pr.weightKg} kg × {pr.reps} reps
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export const BodyMeasurementsPage: React.FC = () => {
  const { profile, bodyMetrics, addBodyMetric } = useFitCore();

  const [recordedOn, setRecordedOn] = useState(new Date().toISOString().slice(0, 10));
  const [weightKg, setWeightKg] = useState(profile.currentWeightKg);
  const [waistCm, setWaistCm] = useState<string>(profile.waistCm ? String(profile.waistCm) : '');
  const [chestCm, setChestCm] = useState<string>('');
  const [armsCm, setArmsCm] = useState<string>('');
  const [thighsCm, setThighsCm] = useState<string>('');
  const [hipsCm, setHipsCm] = useState<string>('');
  const [bodyFatPct, setBodyFatPct] = useState<string>('');
  const [bodyFatMethod, setBodyFatMethod] = useState<string>('U.S. Navy Tape Estimate');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addBodyMetric({
      recordedOn,
      weightKg,
      waistCm: waistCm ? Number(waistCm) : undefined,
      chestCm: chestCm ? Number(chestCm) : undefined,
      armsCm: armsCm ? Number(armsCm) : undefined,
      thighsCm: thighsCm ? Number(thighsCm) : undefined,
      hipsCm: hipsCm ? Number(hipsCm) : undefined,
      bodyFatPct: bodyFatPct ? Number(bodyFatPct) : undefined,
      bodyFatMethod: bodyFatPct ? bodyFatMethod : undefined,
    });
  };

  return (
    <AppShell title="Body Measurements">
      <div className="space-y-6">
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Record New Measurements</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Date
              <input
                type="date"
                value={recordedOn}
                onChange={(e) => setRecordedOn(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Weight (kg)
              <input
                type="number"
                step="0.1"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Waist (cm)
              <input
                type="number"
                step="0.5"
                value={waistCm}
                onChange={(e) => setWaistCm(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Chest (cm)
              <input
                type="number"
                step="0.5"
                value={chestCm}
                onChange={(e) => setChestCm(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Arms (cm)
              <input
                type="number"
                step="0.5"
                value={armsCm}
                onChange={(e) => setArmsCm(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Thighs (cm)
              <input
                type="number"
                step="0.5"
                value={thighsCm}
                onChange={(e) => setThighsCm(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Hips (cm)
              <input
                type="number"
                step="0.5"
                value={hipsCm}
                onChange={(e) => setHipsCm(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Optional Body Fat (%)
              <input
                type="number"
                step="0.5"
                value={bodyFatPct}
                onChange={(e) => setBodyFatPct(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </label>
          </div>

          {bodyFatPct && (
            <label className="block text-xs text-slate-700 dark:text-slate-300 max-w-xs">
              Body-Fat Measurement Method
              <select
                value={bodyFatMethod}
                onChange={(e) => setBodyFatMethod(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="U.S. Navy Tape Estimate">U.S. Navy Tape Estimate</option>
                <option value="Skinfold Calipers">Skinfold Calipers</option>
                <option value="BIA Smart Scale">BIA Smart Scale</option>
                <option value="DEXA Scan">DEXA Scan</option>
              </select>
            </label>
          )}

          <button
            type="submit"
            className="rounded-lg bg-[#A3E635] px-5 py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264]"
          >
            Save Measurement Entry
          </button>
        </form>

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 overflow-x-auto">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">Measurement History</h3>
          {bodyMetrics.length === 0 ? (
            <p className="text-xs text-slate-500">No measurements recorded yet.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Weight</th>
                  <th className="py-2.5 pr-4">Waist</th>
                  <th className="py-2.5 pr-4">Chest</th>
                  <th className="py-2.5 pr-4">Arms</th>
                  <th className="py-2.5 pr-4">Thighs</th>
                  <th className="py-2.5 pr-4">Hips</th>
                  <th className="py-2.5">Body Fat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/5 font-mono tabular-nums text-slate-700 dark:text-slate-200">
                {bodyMetrics.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 pr-4">{m.recordedOn}</td>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white">{m.weightKg} kg</td>
                    <td className="py-2.5 pr-4">{m.waistCm ?? '—'}</td>
                    <td className="py-2.5 pr-4">{m.chestCm ?? '—'}</td>
                    <td className="py-2.5 pr-4">{m.armsCm ?? '—'}</td>
                    <td className="py-2.5 pr-4">{m.thighsCm ?? '—'}</td>
                    <td className="py-2.5 pr-4">{m.hipsCm ?? '—'}</td>
                    <td className="py-2.5">
                      {m.bodyFatPct ? `${m.bodyFatPct}% (${m.bodyFatMethod || 'Estimate'})` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppShell>
  );
};
