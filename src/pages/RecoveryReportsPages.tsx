import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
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
import { generateMonthlyFitnessPdf } from '../lib/pdfReport';

export const SleepRecoveryPage: React.FC = () => {
  const { analysis, hydrationLogs, sleepLogs, workoutSessions, logHydration, logSleepRecovery } = useFitCore();
  const { theme } = useTheme();

  const [logDate, setLogDate] = useState(new Date().toISOString().slice(0, 10));
  const [durationHours, setDurationHours] = useState(7.5);
  const [sleepQuality, setSleepQuality] = useState(4);
  const [energyLevel, setEnergyLevel] = useState(4);
  const [sorenessLevel, setSorenessLevel] = useState(2);
  const [isRestDay, setIsRestDay] = useState(false);
  const [waterAddMl, setWaterAddMl] = useState(500);

  const today = new Date().toISOString().slice(0, 10);
  const waterToday = hydrationLogs
    .filter((h) => h.logDate === today)
    .reduce((s, h) => s + h.amountMl, 0);

  const sleepChartData = useMemo(
    () =>
      [...sleepLogs]
        .sort((a, b) => a.logDate.localeCompare(b.logDate))
        .slice(-7)
        .map((s) => ({
          date: s.logDate.slice(5),
          hours: s.durationHours,
          energy: s.energyLevel,
        })),
    [sleepLogs]
  );

  const handleSaveSleep = async (e: React.FormEvent) => {
    e.preventDefault();
    await logSleepRecovery({
      logDate,
      durationHours,
      sleepQuality,
      energyLevel,
      sorenessLevel,
      isRestDay,
    });
  };

  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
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
    <AppShell title="Sleep, Recovery & Hydration">
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSaveSleep} className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Log Daily Recovery</h2>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Date
                <input
                  type="date"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono"
                />
              </label>
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Sleep Duration (hours)
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={24}
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
                />
              </label>
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Sleep Quality (1–5)
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={sleepQuality}
                  onChange={(e) => setSleepQuality(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono"
                />
              </label>
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Energy Level (1–5)
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={energyLevel}
                  onChange={(e) => setEnergyLevel(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono"
                />
              </label>
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Muscle Soreness (1–5)
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={sorenessLevel}
                  onChange={(e) => setSorenessLevel(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono"
                />
              </label>
              <label className="flex items-center gap-2 pt-6 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isRestDay}
                  onChange={(e) => setIsRestDay(e.target.checked)}
                  className="accent-[#A3E635]"
                />
                <span>Scheduled Rest Day</span>
              </label>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#A3E635] px-5 py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264]"
            >
              Save Recovery Log
            </button>
          </form>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-5">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Hydration & Training Consistency</h2>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">Today’s Water Intake</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                  {waterToday} / {analysis.waterMl} ml
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-sky-500 dark:bg-sky-400 transition-all"
                  style={{ width: `${Math.min(100, (waterToday / analysis.waterMl) * 100)}%` }}
                />
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="number"
                  min={50}
                  step={50}
                  value={waterAddMl}
                  onChange={(e) => setWaterAddMl(Number(e.target.value))}
                  className="w-24 rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white font-mono"
                />
                <button
                  type="button"
                  onClick={() => logHydration(waterAddMl, today)}
                  className="rounded-lg bg-[#A3E635] px-4 py-1.5 text-xs font-semibold text-[#090A0B]"
                >
                  Add Water (ml)
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Completed Workout Sessions</p>
                <p className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {workoutSessions.filter((w) => w.completed).length}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-600 dark:text-slate-400">Logged Rest Days</p>
                <p className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {sleepLogs.filter((s) => s.isRestDay).length}
                </p>
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              Sleep and recovery logs help visualize habits and do not constitute sleep-disorder or medical screening.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">Weekly Sleep Trend (Hours)</h3>
          {sleepChartData.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              Log your sleep duration above to chart weekly recovery trends.
            </p>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sleepChartData}>
                  <CartesianGrid stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="hours" fill={theme === 'dark' ? '#60A5FA' : '#2563EB'} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export const ReportsPage: React.FC = () => {
  const {
    profile,
    analysis,
    diaryEntries,
    bodyMetrics,
    workoutSessions,
    sleepLogs,
    hydrationLogs,
  } = useFitCore();
  const { theme } = useTheme();

  const today = new Date();
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 30);

  const [dateFrom, setDateFrom] = useState(thirtyDaysAgo.toISOString().slice(0, 10));
  const [dateTo, setDateTo] = useState(today.toISOString().slice(0, 10));
  const [showDemoPreview, setShowDemoPreview] = useState(false);

  const hasRealData =
    diaryEntries.length > 0 ||
    bodyMetrics.length > 1 ||
    workoutSessions.length > 0 ||
    sleepLogs.length > 0;

  const calorieTrend = useMemo(() => {
    if (showDemoPreview && !hasRealData) {
      return [
        { date: 'Day 1', calories: 2050, protein: 142 },
        { date: 'Day 2', calories: 2110, protein: 148 },
        { date: 'Day 3', calories: 1980, protein: 139 },
        { date: 'Day 4', calories: 2140, protein: 151 },
        { date: 'Day 5', calories: 2090, protein: 145 },
      ];
    }

    const byDate = new Map<string, { calories: number; protein: number }>();
    diaryEntries
      .filter((e) => e.entryDate >= dateFrom && e.entryDate <= dateTo)
      .forEach((e) => {
        const cur = byDate.get(e.entryDate) || { calories: 0, protein: 0 };
        cur.calories += e.calories;
        cur.protein += e.proteinG;
        byDate.set(e.entryDate, cur);
      });

    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([d, v]) => ({
        date: d.slice(5),
        calories: Math.round(v.calories),
        protein: Math.round(v.protein),
      }));
  }, [dateFrom, dateTo, diaryEntries, hasRealData, showDemoPreview]);

  const handleDownloadPdf = () => {
    generateMonthlyFitnessPdf({
      profile,
      analysis,
      dateFrom,
      dateTo,
      diaryEntries,
      bodyMetrics,
      workoutSessions,
      sleepLogs,
    });
  };

  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
  const calStroke = theme === 'dark' ? '#A3E635' : '#65A30D';
  const protStroke = theme === 'dark' ? '#38BDF8' : '#0284C7';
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
    <AppShell title="Analytics & Monthly PDF Reports">
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs text-slate-700 dark:text-slate-300">
              From
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="ml-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white font-mono"
              />
            </label>
            <label className="text-xs text-slate-700 dark:text-slate-300">
              To
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="ml-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white font-mono"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!hasRealData && (
              <button
                type="button"
                onClick={() => setShowDemoPreview((v) => !v)}
                className="rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-white/30"
              >
                {showDemoPreview ? 'Hide Labeled Demo Preview' : 'Preview Sample Chart Layout'}
              </button>
            )}
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 rounded-lg bg-[#A3E635] px-4 py-2 text-xs font-semibold text-[#090A0B] hover:bg-[#BEF264]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Monthly PDF Report</span>
            </button>
          </div>
        </div>

        {showDemoPreview && !hasRealData && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
            <strong>Labeled Demo Preview:</strong> Sample chart data is shown below strictly for layout inspection and does not represent your actual fitness logs.
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
            <p className="text-xs text-slate-600 dark:text-slate-400">Food Entries in Range</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {diaryEntries.filter((e) => e.entryDate >= dateFrom && e.entryDate <= dateTo).length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
            <p className="text-xs text-slate-600 dark:text-slate-400">Workouts Completed</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {workoutSessions.filter((w) => w.completed && w.sessionDate >= dateFrom && w.sessionDate <= dateTo).length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
            <p className="text-xs text-slate-600 dark:text-slate-400">Hydration Logs</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {hydrationLogs.filter((h) => h.logDate >= dateFrom && h.logDate <= dateTo).length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
            <p className="text-xs text-slate-600 dark:text-slate-400">Sleep Logs</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {sleepLogs.filter((s) => s.logDate >= dateFrom && s.logDate <= dateTo).length}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Calorie & Protein Consistency {showDemoPreview && !hasRealData ? '(Demo Preview)' : ''}
          </h2>
          {calorieTrend.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-8 text-center">
              <p className="text-sm text-slate-700 dark:text-slate-300">No nutrition logs recorded in {dateFrom} – {dateTo}.</p>
              <p className="mt-1 text-xs text-slate-500">
                Log meals in your Food Diary to view real calorie and protein consistency charts.
              </p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={calorieTrend}>
                  <CartesianGrid stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={12} />
                  <YAxis yAxisId="left" stroke={calStroke} fontSize={12} />
                  <YAxis yAxisId="right" orientation="right" stroke={protStroke} fontSize={12} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line yAxisId="left" type="monotone" dataKey="calories" stroke={calStroke} strokeWidth={2.5} />
                  <Line yAxisId="right" type="monotone" dataKey="protein" stroke={protStroke} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};
