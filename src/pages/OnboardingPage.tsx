import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useFitCore } from '../context/FitCoreContext';
import { cmToFeetInches, feetInchesToCm, kgToLb, lbToKg } from '../lib/calculations';
import type {
  ActivityLevel,
  BiologicalSex,
  CurrencyCode,
  DietaryPreference,
  ExperienceLevel,
  FitnessObjective,
  UnitSystem,
} from '../types/fitness';

const TOTAL_STEPS = 7;

export const OnboardingPage: React.FC = () => {
  const { profile, completeOnboarding } = useFitCore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [fullName, setFullName] = useState(profile.fullName || '');
  const [age, setAge] = useState(profile.age || 26);
  const [biologicalSex, setBiologicalSex] = useState<BiologicalSex>(profile.biologicalSex);
  const [country, setCountry] = useState(profile.country || 'Pakistan');
  const [preferredUnits, setPreferredUnits] = useState<UnitSystem>(profile.preferredUnits);
  const [preferredCurrency, setPreferredCurrency] = useState<CurrencyCode>(profile.preferredCurrency);

  const [heightCm, setHeightCm] = useState(profile.heightCm);
  const [currentWeightKg, setCurrentWeightKg] = useState(profile.currentWeightKg);
  const [targetWeightKg, setTargetWeightKg] = useState(profile.targetWeightKg);
  const [waistCm, setWaistCm] = useState<string>(profile.waistCm ? String(profile.waistCm) : '');

  const [objective, setObjective] = useState<FitnessObjective>(profile.objective);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(profile.experienceLevel);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(profile.activityLevel);

  const [dietaryPreference, setDietaryPreference] = useState<DietaryPreference>(profile.dietaryPreference);
  const [allergiesText, setAllergiesText] = useState(profile.allergies.join(', '));
  const [dislikedText, setDislikedText] = useState(profile.dislikedFoods.join(', '));
  const [preferredMealsText, setPreferredMealsText] = useState(profile.preferredMeals.join(', '));
  const [dailyFoodBudget, setDailyFoodBudget] = useState<string>(
    profile.dailyFoodBudget ? String(profile.dailyFoodBudget) : '850'
  );

  const [workoutDaysPerWeek, setWorkoutDaysPerWeek] = useState(profile.workoutDaysPerWeek);
  const [workoutDurationMins, setWorkoutDurationMins] = useState(profile.workoutDurationMins);
  const [equipmentAvailable, setEquipmentAvailable] = useState<string[]>(profile.equipmentAvailable);
  const [injuriesLimitations, setInjuriesLimitations] = useState(profile.injuriesLimitations);

  const imperialHeight = cmToFeetInches(heightCm);

  const toggleEquipment = (eq: string) => {
    setEquipmentAvailable((prev) =>
      prev.includes(eq) ? prev.filter((i) => i !== eq) : [...prev, eq]
    );
  };

  const handleFinish = async () => {
    setSubmitting(true);
    await completeOnboarding({
      fullName: fullName.trim() || 'FITCORE Member',
      age,
      biologicalSex,
      country,
      preferredUnits,
      preferredCurrency,
      heightCm,
      currentWeightKg,
      targetWeightKg,
      waistCm: waistCm ? Number(waistCm) : undefined,
      objective,
      experienceLevel,
      activityLevel,
      dietaryPreference,
      allergies: allergiesText.split(',').map((s) => s.trim()).filter(Boolean),
      dislikedFoods: dislikedText.split(',').map((s) => s.trim()).filter(Boolean),
      preferredMeals: preferredMealsText.split(',').map((s) => s.trim()).filter(Boolean),
      dailyFoodBudget: dailyFoodBudget ? Number(dailyFoodBudget) : undefined,
      workoutDaysPerWeek,
      workoutDurationMins,
      equipmentAvailable: equipmentAvailable.length ? equipmentAvailable : ['Bodyweight'],
      injuriesLimitations: injuriesLimitations.trim(),
    });
    setSubmitting(false);
    navigate('/dashboard');
  };

  return (
    <AppShell title="Guided Setup">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-2xl border border-white/10 bg-[#121417] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#A3E635] tabular-nums">
                Step {step} of {TOTAL_STEPS}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">
                {step === 1 && 'Personal Information'}
                {step === 2 && 'Body Measurements'}
                {step === 3 && 'Primary Fitness Goal'}
                {step === 4 && 'Training Experience'}
                {step === 5 && 'Daily Activity Level'}
                {step === 6 && 'Dietary Preferences & Budget'}
                {step === 7 && 'Workout Availability & Safety'}
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {Math.round((step / TOTAL_STEPS) * 100)}%
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#A3E635] transition-all duration-200"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            />
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <label className="block text-xs text-slate-300">
                Full Name
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
                />
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="block text-xs text-slate-300">
                  Age (years)
                  <input
                    type="number"
                    min={14}
                    max={95}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white font-mono tabular-nums"
                  />
                </label>
                <label className="block text-xs text-slate-300">
                  Biological Sex (for BMR formula)
                  <select
                    value={biologicalSex}
                    onChange={(e) => setBiologicalSex(e.target.value as BiologicalSex)}
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                  Preferred Units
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
                  Currency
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
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {preferredUnits === 'metric' ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block text-xs text-slate-300">
                    Height (cm)
                    <input
                      type="number"
                      min={120}
                      max={230}
                      value={heightCm}
                      onChange={(e) => setHeightCm(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white font-mono tabular-nums"
                    />
                  </label>
                  <label className="block text-xs text-slate-300">
                    Current Weight (kg)
                    <input
                      type="number"
                      min={35}
                      max={250}
                      step="0.5"
                      value={currentWeightKg}
                      onChange={(e) => setCurrentWeightKg(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white font-mono tabular-nums"
                    />
                  </label>
                  <label className="block text-xs text-slate-300">
                    Target Weight (kg)
                    <input
                      type="number"
                      min={35}
                      max={250}
                      step="0.5"
                      value={targetWeightKg}
                      onChange={(e) => setTargetWeightKg(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white font-mono tabular-nums"
                    />
                  </label>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <label className="block text-xs text-slate-300">
                    Height (ft)
                    <input
                      type="number"
                      min={4}
                      max={7}
                      value={imperialHeight.feet}
                      onChange={(e) => setHeightCm(feetInchesToCm(Number(e.target.value), imperialHeight.inches))}
                      className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white font-mono tabular-nums"
                    />
                  </label>
                  <label className="block text-xs text-slate-300">
                    Height (in)
                    <input
                      type="number"
                      min={0}
                      max={11}
                      value={imperialHeight.inches}
                      onChange={(e) => setHeightCm(feetInchesToCm(imperialHeight.feet, Number(e.target.value)))}
                      className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white font-mono tabular-nums"
                    />
                  </label>
                  <label className="block text-xs text-slate-300">
                    Current (lb)
                    <input
                      type="number"
                      value={kgToLb(currentWeightKg)}
                      onChange={(e) => setCurrentWeightKg(lbToKg(Number(e.target.value)))}
                      className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white font-mono tabular-nums"
                    />
                  </label>
                  <label className="block text-xs text-slate-300">
                    Target (lb)
                    <input
                      type="number"
                      value={kgToLb(targetWeightKg)}
                      onChange={(e) => setTargetWeightKg(lbToKg(Number(e.target.value)))}
                      className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white font-mono tabular-nums"
                    />
                  </label>
                </div>
              )}

              <label className="block text-xs text-slate-300">
                Optional Waist Measurement (cm)
                <input
                  type="number"
                  value={waistCm}
                  onChange={(e) => setWaistCm(e.target.value)}
                  placeholder="Leave blank to skip"
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white font-mono tabular-nums"
                />
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 gap-2.5">
              {(
                [
                  ['fat_loss', 'Fat Loss', 'Gradual calorie deficit while preserving lean muscle mass'],
                  ['muscle_gain', 'Muscle Gain', 'Controlled lean surplus paired with progressive resistance volume'],
                  ['weight_maintenance', 'Weight Maintenance', 'Sustain current body weight with structured macros'],
                  ['strength', 'Strength Development', 'Prioritize progressive barbell/compound force output'],
                  ['general_fitness', 'General Fitness & Endurance', 'Balanced conditioning, mobility, and daily energy'],
                ] as const
              ).map(([val, title, desc]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setObjective(val)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    objective === val
                      ? 'border-[#A3E635] bg-[#A3E635]/10'
                      : 'border-white/10 bg-[#090A0B] hover:border-white/25'
                  }`}
                >
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-1 text-xs text-slate-400">{desc}</p>
                </button>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 gap-3">
              {(
                [
                  ['beginner', 'Beginner', '0–6 months consistent structured resistance training'],
                  ['intermediate', 'Intermediate', '6 months to 3 years consistent training and technique mastery'],
                  ['advanced', 'Advanced', '3+ years structured programming and higher recovery demands'],
                ] as const
              ).map(([val, title, desc]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setExperienceLevel(val)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    experienceLevel === val
                      ? 'border-[#A3E635] bg-[#A3E635]/10'
                      : 'border-white/10 bg-[#090A0B] hover:border-white/25'
                  }`}
                >
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-1 text-xs text-slate-400">{desc}</p>
                </button>
              ))}
            </div>
          )}

          {step === 5 && (
            <div className="grid grid-cols-1 gap-2.5">
              {(
                [
                  ['sedentary', 'Sedentary (1.2×)', 'Mostly seated work, minimal formal exercise'],
                  ['lightly_active', 'Lightly Active (1.375×)', 'Light walking or 1–3 moderate sessions weekly'],
                  ['moderately_active', 'Moderately Active (1.55×)', 'Dedicated training 3–5 days per week'],
                  ['very_active', 'Very Active (1.725×)', 'Hard training 6–7 days weekly or active physical occupation'],
                  ['extremely_active', 'Extremely Active (1.9×)', 'Daily intense training plus heavy physical work'],
                ] as const
              ).map(([val, title, desc]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setActivityLevel(val)}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${
                    activityLevel === val
                      ? 'border-[#A3E635] bg-[#A3E635]/10'
                      : 'border-white/10 bg-[#090A0B] hover:border-white/25'
                  }`}
                >
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{desc}</p>
                </button>
              ))}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <label className="block text-xs text-slate-300">
                Dietary Pattern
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs text-slate-300">
                  Food Allergies (comma separated)
                  <input
                    type="text"
                    value={allergiesText}
                    onChange={(e) => setAllergiesText(e.target.value)}
                    placeholder="e.g., peanuts, shellfish"
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
                  />
                </label>
                <label className="block text-xs text-slate-300">
                  Disliked Foods (comma separated)
                  <input
                    type="text"
                    value={dislikedText}
                    onChange={(e) => setDislikedText(e.target.value)}
                    placeholder="e.g., fish, broccoli"
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs text-slate-300">
                  Preferred Everyday Foods
                  <input
                    type="text"
                    value={preferredMealsText}
                    onChange={(e) => setPreferredMealsText(e.target.value)}
                    placeholder="Eggs, Roti, Daal, Chicken, Dahi"
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
                  />
                </label>
                <label className="block text-xs text-slate-300">
                  Daily Food Budget ({preferredCurrency})
                  <input
                    type="number"
                    min={0}
                    value={dailyFoodBudget}
                    onChange={(e) => setDailyFoodBudget(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white font-mono tabular-nums"
                  />
                </label>
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <label className="block text-xs text-slate-300">
                  Available Training Days / Week
                  <select
                    value={workoutDaysPerWeek}
                    onChange={(e) => setWorkoutDaysPerWeek(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
                  >
                    {[2, 3, 4, 5, 6].map((d) => (
                      <option key={d} value={d}>
                        {d} days / week
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs text-slate-300">
                  Preferred Session Duration (mins)
                  <input
                    type="number"
                    min={20}
                    max={150}
                    value={workoutDurationMins}
                    onChange={(e) => setWorkoutDurationMins(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white font-mono tabular-nums"
                  />
                </label>
              </div>

              <div>
                <p className="text-xs text-slate-300 mb-2">Available Equipment</p>
                <div className="flex flex-wrap gap-2">
                  {['Bodyweight', 'Dumbbell', 'Barbell', 'Cable', 'Machine', 'Kettlebell'].map((eq) => {
                    const selected = equipmentAvailable.includes(eq);
                    return (
                      <button
                        key={eq}
                        type="button"
                        onClick={() => toggleEquipment(eq)}
                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-[#A3E635] bg-[#A3E635]/15 text-[#A3E635]'
                            : 'border-white/10 bg-[#090A0B] text-slate-400 hover:text-white'
                        }`}
                      >
                        {eq}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block text-xs text-slate-300">
                Optional Injuries or Joint Limitations (used to filter out conflicting movements)
                <textarea
                  rows={3}
                  value={injuriesLimitations}
                  onChange={(e) => setInjuriesLimitations(e.target.value)}
                  placeholder="e.g., lower back sensitivity, knee discomfort, shoulder impingement (optional)"
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0B] px-3.5 py-2.5 text-sm text-white"
                />
              </label>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 disabled:opacity-30"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>

            {step < TOTAL_STEPS ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
                className="inline-flex items-center gap-2 rounded-lg bg-[#A3E635] px-5 py-2.5 text-xs font-semibold text-[#090A0B] hover:bg-[#BEF264]"
              >
                <span>Next Step</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinish}
                className="inline-flex items-center gap-2 rounded-lg bg-[#A3E635] px-5 py-2.5 text-xs font-semibold text-[#090A0B] hover:bg-[#BEF264] disabled:opacity-50"
              >
                <Check className="h-4 w-4" />
                <span>{submitting ? 'Generating Plan...' : 'Generate My Dashboard'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
