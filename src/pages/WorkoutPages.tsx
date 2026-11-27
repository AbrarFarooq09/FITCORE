import React, { useEffect, useMemo, useState } from 'react';
import { Check, Pause, Play, Plus, RotateCcw, Search, Timer } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useFitCore } from '../context/FitCoreContext';
import { EXERCISE_LIBRARY } from '../data/exerciseLibrary';
import type { SplitType } from '../lib/workoutPlanner';
import type { WorkoutDayPlan, WorkoutSetLog } from '../types/fitness';

export const WorkoutPlannerPage: React.FC = () => {
  const {
    profile,
    workoutPlans,
    workoutSessions,
    createWorkoutPlanFromSplit,
    addCustomWorkoutPlan,
    logWorkoutSession,
  } = useFitCore();

  const [selectedSplit, setSelectedSplit] = useState<SplitType>('upper_lower');
  const [activeDay, setActiveDay] = useState<WorkoutDayPlan | null>(
    workoutPlans[0]?.days[0] || null
  );
  const [activeSets, setActiveSets] = useState<WorkoutSetLog[]>([]);
  const [sessionNotes, setSessionNotes] = useState('');
  const [durationMins, setDurationMins] = useState(45);

  // Rest timer state
  const [restSecondsLeft, setRestSecondsLeft] = useState(90);
  const [timerRunning, setTimerRunning] = useState(false);

  // Custom workout builder
  const [showCustomBuilder, setShowCustomBuilder] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customExerciseName, setCustomExerciseName] = useState('Goblet Squat');
  const [customSetsCount, setCustomSetsCount] = useState(3);
  const [customReps, setCustomReps] = useState('10–12');

  const currentPlan = workoutPlans[0] || null;

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRestSecondsLeft((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const startDaySession = (day: WorkoutDayPlan) => {
    setActiveDay(day);
    const sets: WorkoutSetLog[] = [];
    day.exercises.forEach((ex) => {
      const targetNum = parseInt(ex.reps, 10) || 10;
      for (let i = 1; i <= ex.sets; i++) {
        sets.push({
          id: `${ex.id}-s${i}`,
          exerciseName: ex.exerciseName,
          setNumber: i,
          targetReps: targetNum,
          completedReps: targetNum,
          weightKg: 20,
          completed: false,
        });
      }
    });
    setActiveSets(sets);
  };

  const handleGenerateSplit = async () => {
    const plan = await createWorkoutPlanFromSplit(selectedSplit);
    if (plan.days[0]) startDaySession(plan.days[0]);
  };

  const handleCreateCustomPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const plan = await addCustomWorkoutPlan({
      title: customTitle.trim(),
      splitType: 'custom',
      goal: profile.objective,
      difficulty: profile.experienceLevel,
      days: [
        {
          id: 'custom-day-1',
          dayLabel: 'Custom Day 1',
          focus: customTitle.trim(),
          exercises: [
            {
              id: `ce-${Date.now()}`,
              exerciseName: customExerciseName,
              targetMuscle: 'Custom',
              equipment: 'Gym / Home',
              sets: customSetsCount,
              reps: customReps,
              restSeconds: 90,
              instructions: 'Perform controlled repetitions with proper bracing.',
            },
          ],
        },
      ],
    });
    setCustomTitle('');
    setShowCustomBuilder(false);
    if (plan.days[0]) startDaySession(plan.days[0]);
  };

  const updateSetField = (
    setId: string,
    patch: Partial<Pick<WorkoutSetLog, 'weightKg' | 'completedReps' | 'completed'>>
  ) => {
    setActiveSets((prev) => prev.map((s) => (s.id === setId ? { ...s, ...patch } : s)));
  };

  const handleCompleteWorkout = async () => {
    if (!activeDay) return;
    await logWorkoutSession({
      sessionDate: new Date().toISOString().slice(0, 10),
      title: `${activeDay.dayLabel}: ${activeDay.focus}`,
      durationMins,
      completed: true,
      notes: sessionNotes,
      sets: activeSets,
    });
    setSessionNotes('');
  };

  return (
    <AppShell title="Workout Planner & Logger">
      <div className="space-y-6">
        {/* Split Generator Bar */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {currentPlan ? currentPlan.title : 'Generate Your Workout Split'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Adapted for {profile.experienceLevel} level · Equipment: {profile.equipmentAvailable.join(', ')}
              {profile.injuriesLimitations ? ` · Filtered for: ${profile.injuriesLimitations}` : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedSplit}
              onChange={(e) => setSelectedSplit(e.target.value as SplitType)}
              aria-label="Workout split template"
              className="rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value="full_body">Full Body (3 days)</option>
              <option value="upper_lower">Upper / Lower (4 days)</option>
              <option value="push_pull_legs">Push / Pull / Legs</option>
              <option value="four_day">4-Day Split</option>
              <option value="five_day">5-Day Split</option>
            </select>
            <button
              type="button"
              onClick={handleGenerateSplit}
              className="rounded-lg bg-[#A3E635] px-4 py-2 text-xs font-semibold text-[#090A0B] hover:bg-[#BEF264]"
            >
              Generate Split
            </button>
            <button
              type="button"
              onClick={() => setShowCustomBuilder((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2 text-xs font-medium text-slate-900 dark:text-white"
            >
              <Plus className="h-3.5 w-3.5 text-lime-700 dark:text-[#A3E635]" />
              <span>Custom Workout</span>
            </button>
          </div>
        </div>

        {showCustomBuilder && (
          <form onSubmit={handleCreateCustomPlan} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
            <label className="sm:col-span-2 block text-xs text-slate-700 dark:text-slate-300">
              Custom Workout Title
              <input
                type="text"
                required
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g., Morning Conditioning & Pull"
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Primary Exercise
              <select
                value={customExerciseName}
                onChange={(e) => setCustomExerciseName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                {EXERCISE_LIBRARY.map((ex) => (
                  <option key={ex.id} value={ex.name}>
                    {ex.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Sets × Reps
              <div className="mt-1.5 flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={customSetsCount}
                  onChange={(e) => setCustomSetsCount(Number(e.target.value))}
                  className="w-16 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-2 py-2 text-sm text-slate-900 dark:text-white font-mono"
                />
                <input
                  type="text"
                  value={customReps}
                  onChange={(e) => setCustomReps(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-2 py-2 text-sm text-slate-900 dark:text-white font-mono"
                />
              </div>
            </label>
            <button
              type="submit"
              className="rounded-lg bg-[#A3E635] px-4 py-2.5 text-xs font-semibold text-[#090A0B]"
            >
              Save Workout
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Split Days + Rest Timer */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Training Days</h3>
              {!currentPlan ? (
                <p className="text-xs text-slate-600 dark:text-slate-400">Select a split above to generate training days.</p>
              ) : (
                <div className="space-y-2">
                  {currentPlan.days.map((day) => {
                    const selected = activeDay?.id === day.id;
                    return (
                      <button
                        key={day.id}
                        type="button"
                        onClick={() => startDaySession(day)}
                        className={`w-full text-left rounded-xl border p-3.5 transition-colors ${
                          selected
                            ? 'border-lime-600 dark:border-[#A3E635] bg-lime-50 dark:bg-[#A3E635]/10'
                            : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] hover:border-slate-300 dark:hover:border-white/25'
                        }`}
                      >
                        <p className="text-xs font-semibold text-lime-700 dark:text-[#A3E635]">{day.dayLabel}</p>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">{day.focus}</p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
                          {day.exercises.length} exercises
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Rest Timer */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Timer className="h-4 w-4 text-lime-700 dark:text-[#A3E635]" />
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Rest Timer</h3>
                </div>
                <span className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {Math.floor(restSecondsLeft / 60)}:{String(restSecondsLeft % 60).padStart(2, '0')}
                </span>
              </div>
              <div className="flex gap-2">
                {[60, 90, 120].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setRestSecondsLeft(sec);
                    }}
                    className="flex-1 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] py-1.5 text-xs font-mono text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  >
                    {sec}s
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#A3E635] py-2 text-xs font-semibold text-[#090A0B]"
                >
                  {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{timerRunning ? 'Pause' : 'Start'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setRestSecondsLeft(90);
                  }}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-white/10 px-3 py-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  aria-label="Reset rest timer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Active Session Logging */}
          <div className="lg:col-span-8 space-y-5">
            {!activeDay ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] p-8 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-300">Select a training day to start logging sets and weights.</p>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
                  <div>
                    <p className="text-xs text-lime-700 dark:text-[#A3E635] font-semibold">{activeDay.dayLabel}</p>
                    <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">{activeDay.focus}</h3>
                  </div>
                  <label className="text-xs text-slate-600 dark:text-slate-400">
                    Duration (mins)
                    <input
                      type="number"
                      min={10}
                      max={180}
                      value={durationMins}
                      onChange={(e) => setDurationMins(Number(e.target.value))}
                      className="ml-2 w-16 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-2 py-1 text-xs text-slate-900 dark:text-white font-mono"
                    />
                  </label>
                </div>

                {activeDay.exercises.map((ex) => {
                  const exSets = activeSets.filter((s) => s.exerciseName === ex.exerciseName);
                  return (
                    <div key={ex.id} className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{ex.exerciseName}</h4>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">
                            {ex.targetMuscle} · {ex.equipment} · Target: {ex.sets} × {ex.reps} · Rest {ex.restSeconds}s
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{ex.instructions}</p>

                      <div className="space-y-2 pt-1">
                        {exSets.map((s) => (
                          <div key={s.id} className="grid grid-cols-12 gap-2 items-center text-xs">
                            <span className="col-span-2 font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                              Set {s.setNumber}
                            </span>
                            <label className="col-span-4 flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                              <input
                                type="number"
                                step="2.5"
                                min={0}
                                value={s.weightKg}
                                onChange={(e) => updateSetField(s.id, { weightKg: Number(e.target.value) })}
                                className="w-20 rounded border border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] px-2 py-1 text-slate-900 dark:text-white font-mono tabular-nums"
                              />
                              <span>kg</span>
                            </label>
                            <label className="col-span-4 flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                              <input
                                type="number"
                                min={0}
                                value={s.completedReps}
                                onChange={(e) => updateSetField(s.id, { completedReps: Number(e.target.value) })}
                                className="w-16 rounded border border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] px-2 py-1 text-slate-900 dark:text-white font-mono tabular-nums"
                              />
                              <span>reps</span>
                            </label>
                            <div className="col-span-2 flex justify-end">
                              <button
                                type="button"
                                onClick={() => updateSetField(s.id, { completed: !s.completed })}
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                                  s.completed
                                    ? 'border-[#A3E635] bg-[#A3E635] text-[#090A0B]'
                                    : 'border-slate-300 dark:border-white/15 bg-white dark:bg-[#121417] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                }`}
                                aria-label={`Mark set ${s.setNumber} complete`}
                              >
                                <Check className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}

                <div className="space-y-3 pt-2">
                  <textarea
                    rows={2}
                    value={sessionNotes}
                    onChange={(e) => setSessionNotes(e.target.value)}
                    placeholder="Optional session notes (energy, form cues, progressive overload targets)..."
                    className="w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleCompleteWorkout}
                    className="rounded-lg bg-[#A3E635] px-5 py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264]"
                  >
                    Mark Workout Complete
                  </button>
                </div>
              </div>
            )}

            {/* Previous Sessions */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Previous Workout Sessions</h3>
              {workoutSessions.length === 0 ? (
                <p className="text-xs text-slate-500">No completed workouts recorded yet.</p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-white/5">
                  {workoutSessions.slice(0, 8).map((sess) => (
                    <div key={sess.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">{sess.title}</p>
                        <p className="text-slate-600 dark:text-slate-400">
                          {sess.sessionDate} · {sess.durationMins} mins · {sess.sets.filter((s) => s.completed).length}/{sess.sets.length} sets completed
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-lime-700 dark:text-[#A3E635]">Completed</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export const ExerciseLibraryPage: React.FC = () => {
  const { profile } = useFitCore();
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');

  const muscles = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Conditioning'];

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return EXERCISE_LIBRARY.filter((ex) => {
      if (muscleFilter !== 'All' && ex.targetMuscle !== muscleFilter) return false;
      if (difficultyFilter !== 'All' && ex.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q) ||
        ex.targetMuscle.toLowerCase().includes(q)
      );
    });
  }, [search, muscleFilter, difficultyFilter]);

  return (
    <AppShell title="Exercise Library">
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exercises, muscle group, or equipment..."
              className="w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <select
            value={muscleFilter}
            onChange={(e) => setMuscleFilter(e.target.value)}
            aria-label="Filter by target muscle"
            className="rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-xs text-slate-900 dark:text-white"
          >
            {muscles.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            aria-label="Filter by difficulty"
            className="rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-xs text-slate-900 dark:text-white"
          >
            <option value="All">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((ex) => {
            const lowerInj = profile.injuriesLimitations.toLowerCase();
            const hasConflict = ex.contraindications.some((c) => lowerInj.includes(c.replace('_', ' ')));
            return (
              <div key={ex.id} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 space-y-3">
                <div>
                  <p className="text-[11px] text-lime-700 dark:text-[#A3E635] font-medium capitalize">
                    {ex.targetMuscle} · {ex.equipment} · {ex.difficulty}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">{ex.name}</h2>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">{ex.instructions}</p>
                <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 font-mono tabular-nums">
                  <span>{ex.defaultSets} sets × {ex.defaultReps}</span>
                  <span>Rest {ex.restSeconds}s</span>
                </div>
                {hasConflict && (
                  <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
                    Caution: May conflict with your reported limitation ({profile.injuriesLimitations}).
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
};
