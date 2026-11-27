import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useFitCore } from '../context/FitCoreContext';
import { ACTIVITY_MULTIPLIERS, calculateBodyAnalysis } from '../lib/calculations';
import type { ActivityLevel, BiologicalSex, FitnessObjective } from '../types/fitness';

export const BodyAnalysisPage: React.FC = () => {
  const { profile, analysis, saveProfile } = useFitCore();

  const [heightCm, setHeightCm] = useState(profile.heightCm);
  const [weightKg, setWeightKg] = useState(profile.currentWeightKg);
  const [targetWeightKg, setTargetWeightKg] = useState(profile.targetWeightKg);
  const [age, setAge] = useState(profile.age);
  const [sex, setSex] = useState<BiologicalSex>(profile.biologicalSex);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(profile.activityLevel);
  const [objective, setObjective] = useState<FitnessObjective>(profile.objective);

  const preview = useMemo(
    () =>
      calculateBodyAnalysis({
        weightKg,
        targetWeightKg,
        heightCm,
        age,
        biologicalSex: sex,
        activityLevel,
        objective,
      }),
    [weightKg, targetWeightKg, heightCm, age, sex, activityLevel, objective]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveProfile({
      heightCm,
      currentWeightKg: weightKg,
      targetWeightKg,
      age,
      biologicalSex: sex,
      activityLevel,
      objective,
    });
  };

  return (
    <AppShell title="Body Analysis Engine">
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
            <p className="text-xs text-slate-600 dark:text-slate-400">Calculated BMI</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">{preview.bmi}</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{preview.bmiCategory}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
            <p className="text-xs text-slate-600 dark:text-slate-400">Mifflin-St Jeor BMR</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">{preview.bmrKcal}</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">kcal / day at rest</p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
            <p className="text-xs text-slate-600 dark:text-slate-400">Estimated TDEE</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">{preview.tdeeKcal}</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">×{preview.activityMultiplier} multiplier</p>
          </div>
          <div className="rounded-2xl border border-lime-500/40 dark:border-[#A3E635]/40 bg-lime-50 dark:bg-[#A3E635]/10 p-5">
            <p className="text-xs font-medium text-lime-800 dark:text-[#A3E635]">Daily Calorie Target</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {preview.targetCalories}
            </p>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300 tabular-nums">
              {preview.weeklyRateKg === 0
                ? 'Maintenance pace'
                : `${preview.weeklyRateKg > 0 ? '+' : ''}${preview.weeklyRateKg} kg/week est.`}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
            <p className="text-xs text-slate-600 dark:text-slate-400">Goal Timeline</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {preview.estimatedWeeksToGoal ? `${preview.estimatedWeeksToGoal} wks` : 'Steady'}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              Target {targetWeightKg} kg
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSave} className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Editable Calculation Assumptions</h2>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Current Weight (kg)
                <input
                  type="number"
                  step="0.5"
                  min={35}
                  max={250}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
                />
              </label>
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Target Weight (kg)
                <input
                  type="number"
                  step="0.5"
                  min={35}
                  max={250}
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
                />
              </label>
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Height (cm)
                <input
                  type="number"
                  min={120}
                  max={230}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
                />
              </label>
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Age (years)
                <input
                  type="number"
                  min={14}
                  max={95}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Biological Sex
                <select
                  value={sex}
                  onChange={(e) => setSex(e.target.value as BiologicalSex)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </label>
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Activity Multiplier
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white"
                >
                  {Object.entries(ACTIVITY_MULTIPLIERS).map(([k, info]) => (
                    <option key={k} value={k}>
                      {info.label} (×{info.factor})
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Fitness Objective
                <select
                  value={objective}
                  onChange={(e) => setObjective(e.target.value as FitnessObjective)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white"
                >
                  <option value="fat_loss">Fat Loss</option>
                  <option value="muscle_gain">Muscle Gain</option>
                  <option value="weight_maintenance">Maintenance</option>
                  <option value="strength">Strength</option>
                  <option value="general_fitness">General Fitness</option>
                </select>
              </label>
            </div>

            {preview.safetyNote && (
              <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                {preview.safetyNote}
              </p>
            )}

            <button
              type="submit"
              className="rounded-lg bg-[#A3E635] px-5 py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264] transition-colors"
            >
              Save Assumptions to Profile
            </button>
          </form>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">How Your Numbers Are Calculated</h2>
            <div className="space-y-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#090A0B] p-4">
                <p className="font-semibold text-slate-900 dark:text-white">1. Body Mass Index (BMI)</p>
                <p className="mt-1 font-mono text-slate-600 dark:text-slate-400">
                  BMI = {weightKg} kg / ({(heightCm / 100).toFixed(2)} m)² = {preview.bmi}
                </p>
                <p className="mt-1.5 text-slate-600 dark:text-slate-400">
                  <strong>Limitation:</strong> BMI is a simple height-to-weight ratio and is <em>not</em> a direct measurement of body fat percentage, muscle mass, or fat distribution. Muscular athletes can register an “Overweight” BMI despite low body fat.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#090A0B] p-4">
                <p className="font-semibold text-slate-900 dark:text-white">2. Basal Metabolic Rate (Mifflin-St Jeor)</p>
                <p className="mt-1 font-mono text-slate-600 dark:text-slate-400">
                  BMR = 10×{weightKg} + 6.25×{heightCm} − 5×{age} {sex === 'male' ? '+ 5' : '− 161'} = {preview.bmrKcal} kcal/day
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#090A0B] p-4">
                <p className="font-semibold text-slate-900 dark:text-white">3. Total Daily Energy Expenditure (TDEE)</p>
                <p className="mt-1 font-mono text-slate-600 dark:text-slate-400">
                  TDEE = {preview.bmrKcal} × {preview.activityMultiplier} = {preview.tdeeKcal} kcal/day
                </p>
                <p className="mt-1.5 text-slate-600 dark:text-slate-400">
                  Activity multipliers are population estimates. Track real weight changes over 2–3 weeks and adjust intake accordingly. Active saved target: <span className="font-mono font-semibold text-slate-900 dark:text-white">{analysis.targetCalories} kcal</span>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export const CalorieCalculatorPage: React.FC = () => {
  const { profile, analysis, saveProfile } = useFitCore();
  const [customCalories, setCustomCalories] = useState<string>(
    String(profile.customCaloriesOverride || analysis.targetCalories)
  );
  const [customProtein, setCustomProtein] = useState<string>(
    String(profile.customProteinGrams || analysis.proteinGrams)
  );

  const simulated = useMemo(() => {
    const cals = Number(customCalories) || analysis.targetCalories;
    const prot = Number(customProtein) || analysis.proteinGrams;
    return calculateBodyAnalysis({
      weightKg: profile.currentWeightKg,
      targetWeightKg: profile.targetWeightKg,
      heightCm: profile.heightCm,
      age: profile.age,
      biologicalSex: profile.biologicalSex,
      activityLevel: profile.activityLevel,
      objective: profile.objective,
      customCaloriesOverride: cals,
      customProteinGrams: prot,
    });
  }, [customCalories, customProtein, profile, analysis]);

  const handleApply = async () => {
    await saveProfile({
      customCaloriesOverride: Number(customCalories) || undefined,
      customProteinGrams: Number(customProtein) || undefined,
    });
  };

  const handleResetDefaults = async () => {
    await saveProfile({
      customCaloriesOverride: undefined,
      customProteinGrams: undefined,
    });
    const base = calculateBodyAnalysis({
      weightKg: profile.currentWeightKg,
      targetWeightKg: profile.targetWeightKg,
      heightCm: profile.heightCm,
      age: profile.age,
      biologicalSex: profile.biologicalSex,
      activityLevel: profile.activityLevel,
      objective: profile.objective,
    });
    setCustomCalories(String(base.targetCalories));
    setCustomProtein(String(base.proteinGrams));
  };

  return (
    <AppShell title="Calorie & Macro Calculator">
      <div className="max-w-4xl space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Customize Calorie & Protein Targets</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Carbohydrates and dietary fat adjust deterministically so macro calories always reconcile with your daily calorie budget.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Daily Calorie Budget (kcal)
              <input
                type="number"
                min={1200}
                max={6000}
                value={customCalories}
                onChange={(e) => setCustomCalories(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Protein Target (grams/day)
              <input
                type="number"
                min={40}
                max={350}
                value={customProtein}
                onChange={(e) => setCustomProtein(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </label>
          </div>

          {simulated.safetyNote && (
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
              {simulated.safetyNote}
            </p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4">
              <p className="text-xs text-slate-600 dark:text-slate-400">Reconciled Total</p>
              <p className="mt-1 font-mono text-xl font-semibold text-lime-700 dark:text-[#A3E635] tabular-nums">
                {simulated.targetCalories} kcal
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4">
              <p className="text-xs text-slate-600 dark:text-slate-400">Protein (4 kcal/g)</p>
              <p className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
                {simulated.proteinGrams} g
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4">
              <p className="text-xs text-slate-600 dark:text-slate-400">Carbs (4 kcal/g)</p>
              <p className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
                {simulated.carbsGrams} g
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4">
              <p className="text-xs text-slate-600 dark:text-slate-400">Fat (9 kcal/g)</p>
              <p className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
                {simulated.fatGrams} g
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleApply}
              className="rounded-lg bg-[#A3E635] px-5 py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264] transition-colors"
            >
              Apply Custom Targets
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="rounded-lg border border-slate-300 dark:border-white/15 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Reset to Formula Default
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
