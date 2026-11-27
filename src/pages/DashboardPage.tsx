import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Camera,
  ChefHat,
  Droplets,
  Dumbbell,
  Sparkles,
  Utensils,
} from 'lucide-react';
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
import { ProgressRing } from '../components/ProgressRing';
import { useFitCore } from '../context/FitCoreContext';
import { useTheme } from '../context/ThemeContext';
import { kgToLb } from '../lib/calculations';

export const DashboardPage: React.FC = () => {
  const {
    profile,
    analysis,
    diaryEntries,
    hydrationLogs,
    workoutSessions,
    workoutPlans,
    bodyMetrics,
    logHydration,
  } = useFitCore();
  const { theme } = useTheme();

  const today = new Date().toISOString().slice(0, 10);
  const isImperial = profile.preferredUnits === 'imperial';

  const todayStats = useMemo(() => {
    const entries = diaryEntries.filter((e) => e.entryDate === today);
    return entries.reduce(
      (acc, cur) => ({
        calories: acc.calories + cur.calories,
        protein: acc.protein + cur.proteinG,
        carbs: acc.carbs + cur.carbsG,
        fat: acc.fat + cur.fatG,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [diaryEntries, today]);

  const todayWater = useMemo(
    () =>
      hydrationLogs
        .filter((h) => h.logDate === today)
        .reduce((sum, h) => sum + h.amountMl, 0),
    [hydrationLogs, today]
  );

  const weightChartData = useMemo(() => {
    return [...bodyMetrics]
      .sort((a, b) => a.recordedOn.localeCompare(b.recordedOn))
      .slice(-14)
      .map((m) => ({
        date: m.recordedOn.slice(5),
        weight: isImperial ? kgToLb(m.weightKg) : m.weightKg,
      }));
  }, [bodyMetrics, isImperial]);

  const remainingCalories = analysis.targetCalories - Math.round(todayStats.calories);
  const activePlan = workoutPlans[0];
  const latestWeightDisplay = isImperial
    ? `${kgToLb(profile.currentWeightKg)} lb`
    : `${profile.currentWeightKg} kg`;

  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
  const tooltipStyle =
    theme === 'dark'
      ? { backgroundColor: '#121417', borderColor: 'rgba(255,255,255,0.12)', borderRadius: '0.75rem', color: '#F1F5F9' }
      : { backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '0.75rem', color: '#0F172A' };

  return (
    <AppShell title="Dashboard">
      <div className="space-y-6">
        {!profile.onboardingCompleted && (
          <div className="rounded-2xl border border-lime-600/40 dark:border-[#A3E635]/40 bg-lime-500/10 dark:bg-[#A3E635]/10 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Complete Your 7-Step Onboarding</h2>
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                Customize your measurements, Pakistani/global food preferences, budget, and equipment so your plans reflect your real baseline.
              </p>
            </div>
            <Link
              to="/onboarding"
              className="rounded-lg bg-[#A3E635] px-4 py-2 text-xs font-semibold text-[#090A0B] hover:bg-[#BEF264] whitespace-nowrap"
            >
              Launch Setup
            </Link>
          </div>
        )}

        {/* Top KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Daily Calorie Target</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {analysis.targetCalories} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">kcal</span>
            </p>
            <p className="mt-1 text-xs text-lime-700 dark:text-[#A3E635] tabular-nums font-medium">
              {remainingCalories >= 0
                ? `${remainingCalories} kcal remaining today`
                : `${Math.abs(remainingCalories)} kcal over target`}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Current Weight</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {latestWeightDisplay}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              BMI {analysis.bmi} · {analysis.bmiCategory}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Today’s Hydration</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {todayWater} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/ {analysis.waterMl} ml</span>
            </p>
            <button
              type="button"
              onClick={() => logHydration(250)}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-lime-700 dark:text-[#A3E635] hover:underline"
            >
              <Droplets className="h-3.5 w-3.5" />
              <span>+250 ml glass</span>
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Logged Workouts</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {workoutSessions.filter((w) => w.completed).length}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
              {activePlan ? activePlan.title : 'No split selected'}
            </p>
          </div>
        </div>

        {/* Macro Rings + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Today’s Nutrition Progress</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Logged entries for {today} vs. your calculated targets
                </p>
              </div>
              <Link to="/food-diary" className="text-xs font-semibold text-lime-700 dark:text-[#A3E635] hover:underline">
                Open Food Diary
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 justify-items-center">
              <ProgressRing value={todayStats.calories} max={analysis.targetCalories} label="Calories" unit="kcal" color="#A3E635" />
              <ProgressRing value={todayStats.protein} max={analysis.proteinGrams} label="Protein" unit="g" color="#0284C7" />
              <ProgressRing value={todayStats.carbs} max={analysis.carbsGrams} label="Carbs" unit="g" color="#D97706" />
              <ProgressRing value={todayStats.fat} max={analysis.fatGrams} label="Fat" unit="g" color="#DB2777" />
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 flex flex-col justify-between space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Quick Workflows</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Jump straight into daily tracking</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { to: '/food-diary', icon: Utensils, label: 'Log Meal' },
                { to: '/food-scanner', icon: Camera, label: 'Scan Food Photo' },
                { to: '/workout-planner', icon: Dumbbell, label: 'Log Workout' },
                { to: '/diet-planner', icon: ChefHat, label: 'Pakistani Diet Plan' },
                { to: '/body-analysis', icon: Activity, label: 'Body Analysis' },
                { to: '/ai-coach', icon: Sparkles, label: 'Ask AI Coach' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-3.5 text-sm font-medium text-slate-800 dark:text-slate-200 hover:border-lime-600/40 dark:hover:border-[#A3E635]/40 hover:text-slate-950 dark:hover:text-white transition-colors"
                  >
                    <Icon className="h-4 w-4 text-lime-700 dark:text-[#A3E635] shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Real Weight Trend Chart (No Fake Data) */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Recorded Weight Trend</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Displays only measurements you have logged ({isImperial ? 'lb' : 'kg'})
              </p>
            </div>
            <Link
              to="/progress"
              className="rounded-lg border border-slate-200 dark:border-white/10 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/25"
            >
              Record Measurement
            </Link>
          </div>

          {weightChartData.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-8 text-center space-y-3">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No weight records logged yet</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Log your first weigh-in under Transformation or Body Measurements to chart your progress over time.
              </p>
              <Link
                to="/progress"
                className="inline-block rounded-lg bg-[#A3E635] px-4 py-2 text-xs font-semibold text-[#090A0B]"
              >
                Log First Weigh-In
              </Link>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightChartData}>
                  <CartesianGrid stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} domain={['auto', 'auto']} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke={theme === 'dark' ? '#A3E635' : '#65A30D'}
                    strokeWidth={2.5}
                    dot={{ fill: theme === 'dark' ? '#A3E635' : '#65A30D', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};
