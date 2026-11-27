import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { calculateBodyAnalysis } from '../lib/calculations';
import type { ActivityLevel, BiologicalSex, FitnessObjective } from '../types/fitness';

const HERO_IMG = '/src/assets/images/hero_athletic_training_1795765797102.jpg';
const MEAL_IMG = '/src/assets/images/nutrition_pakistani_meal_1795765797101.jpg';
const GYM_IMG = '/src/assets/images/strength_gym_equipment_1795765797241.jpg';

const FAQS = [
  {
    q: 'Are FITCORE calorie and macro numbers medical prescriptions?',
    a: 'No. FITCORE uses deterministic formulas such as Mifflin-St Jeor and standard activity multipliers to provide evidence-informed starting estimates. All targets are adjustable, and users with medical conditions, pregnancy, or special nutritional needs should consult a qualified physician or registered dietitian.',
  },
  {
    q: 'How does Pakistani food tracking work?',
    a: 'FITCORE includes dedicated South Asian entries—whole wheat roti, chapati, paratha, masoor and chana daal, chicken curry, boiled eggs, dahi, dates, and grilled fish—alongside international staples. Reference entries are separated from user estimates and can be customized anytime.',
  },
  {
    q: 'How accurate is the AI Food Photo Scanner?',
    a: 'Photo recognition provides approximate visual estimates only. Hidden cooking oils, ghee, or portion depth cannot be measured exactly from an image, so FITCORE always asks you to review and adjust portions before adding anything to your Food Diary.',
  },
  {
    q: 'Are my progress photos private?',
    a: 'Yes. Progress photos are stored in private owner-only storage buckets protected by Supabase Row Level Security policies. Nobody else can browse or view your uploaded transformation photos.',
  },
];

export const LandingPage: React.FC = () => {
  const [previewWeight, setPreviewWeight] = useState(76);
  const [previewHeight, setPreviewHeight] = useState(175);
  const [previewAge, setPreviewAge] = useState(26);
  const [previewSex, setPreviewSex] = useState<BiologicalSex>('male');
  const [previewActivity, setPreviewActivity] = useState<ActivityLevel>('moderately_active');
  const [previewGoal, setPreviewGoal] = useState<FitnessObjective>('fat_loss');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const livePreview = useMemo(() => {
    return calculateBodyAnalysis({
      weightKg: Math.max(35, Math.min(220, previewWeight || 70)),
      targetWeightKg: previewGoal === 'fat_loss' ? previewWeight - 4 : previewWeight + 3,
      heightCm: Math.max(120, Math.min(230, previewHeight || 170)),
      age: Math.max(14, Math.min(90, previewAge || 25)),
      biologicalSex: previewSex,
      activityLevel: previewActivity,
      objective: previewGoal,
    });
  }, [previewWeight, previewHeight, previewAge, previewSex, previewActivity, previewGoal]);

  return (
    <PublicLayout>
      {/* Hero Split Section */}
      <section className="mx-auto max-w-7xl px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wider text-lime-700 dark:text-[#A3E635] uppercase">
              Personal Fitness Intelligence · Pakistani & Global Nutrition
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.04]">
              Your Fitness Journey. Finally Under Control.
            </h1>
            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              Understand your body, calculate your nutrition, build smarter workouts, and track every step of your transformation.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-[#A3E635] px-5 py-3 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264] transition-colors whitespace-nowrap"
              >
                <span>Start Your Fitness Journey</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#121417] px-5 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-white/30 hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap"
              >
                Explore Features
              </Link>
            </div>
            <p className="text-xs text-slate-500">
              Evidence-informed metabolic estimates · Deterministic macro math · Private user records
            </p>
          </div>

          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-gradient-to-br from-slate-200 to-slate-300 dark:from-[#16191D] dark:to-[#0D0F12] min-h-[320px] lg:min-h-[460px]">
            <img
              src={HERO_IMG}
              alt="Athlete preparing for a barbell lift inside a modern strength training studio"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090A0B]/90 via-[#090A0B]/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs text-slate-200">Mifflin-St Jeor + Structured Splits</p>
                <p className="font-display text-xl font-bold text-white">
                  Understand Your Body. Train Smarter. Live Stronger.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Product Dashboard Preview */}
      <section className="border-y border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-[#0D0F12] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium tracking-wider text-lime-700 dark:text-[#A3E635] uppercase">
              Interactive Calculation Preview
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              Transparent math before you commit
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Test FITCORE’s deterministic body analysis engine right here. Every calorie and macro figure reconciles cleanly and updates live.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 sm:p-8">
            <div className="lg:col-span-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Test Your Baseline Parameters</h3>
              <div className="grid grid-cols-2 gap-4">
                <label className="block text-xs text-slate-600 dark:text-slate-400">
                  Weight (kg)
                  <input
                    type="number"
                    value={previewWeight}
                    min={35}
                    max={220}
                    onChange={(e) => setPreviewWeight(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2.5 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
                  />
                </label>
                <label className="block text-xs text-slate-600 dark:text-slate-400">
                  Height (cm)
                  <input
                    type="number"
                    value={previewHeight}
                    min={120}
                    max={230}
                    onChange={(e) => setPreviewHeight(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2.5 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
                  />
                </label>
                <label className="block text-xs text-slate-600 dark:text-slate-400">
                  Age (years)
                  <input
                    type="number"
                    value={previewAge}
                    min={14}
                    max={90}
                    onChange={(e) => setPreviewAge(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2.5 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
                  />
                </label>
                <label className="block text-xs text-slate-600 dark:text-slate-400">
                  Sex (BMR constant)
                  <select
                    value={previewSex}
                    onChange={(e) => setPreviewSex(e.target.value as BiologicalSex)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs text-slate-600 dark:text-slate-400">
                  Activity Level
                  <select
                    value={previewActivity}
                    onChange={(e) => setPreviewActivity(e.target.value as ActivityLevel)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="sedentary">Sedentary (1.2×)</option>
                    <option value="lightly_active">Lightly Active (1.375×)</option>
                    <option value="moderately_active">Moderately Active (1.55×)</option>
                    <option value="very_active">Very Active (1.725×)</option>
                    <option value="extremely_active">Extremely Active (1.9×)</option>
                  </select>
                </label>
                <label className="block text-xs text-slate-600 dark:text-slate-400">
                  Objective
                  <select
                    value={previewGoal}
                    onChange={(e) => setPreviewGoal(e.target.value as FitnessObjective)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="fat_loss">Gradual Fat Loss</option>
                    <option value="muscle_gain">Muscle Gain</option>
                    <option value="weight_maintenance">Weight Maintenance</option>
                    <option value="strength">Strength Development</option>
                    <option value="general_fitness">General Fitness</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between space-y-6 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-white/10 pt-6 lg:pt-0 lg:pl-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">BMI</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {livePreview.bmi}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{livePreview.bmiCategory}</p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">BMR</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {livePreview.bmrKcal}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">kcal / day</p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Est. TDEE</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {livePreview.tdeeKcal}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">kcal / day</p>
                </div>
                <div className="rounded-xl border border-lime-600/40 dark:border-[#A3E635]/40 bg-lime-500/10 dark:bg-[#A3E635]/10 p-4">
                  <p className="text-xs text-lime-800 dark:text-[#A3E635] font-medium">Daily Target</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {livePreview.targetCalories}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">kcal / day</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <span>Reconciled Macro Split</span>
                  <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {livePreview.proteinGrams}g P · {livePreview.carbsGrams}g C · {livePreview.fatGrams}g F = {livePreview.reconciledMacroCalories} kcal
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg bg-white dark:bg-[#121417] border border-slate-200 dark:border-transparent p-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Protein</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-lime-700 dark:text-[#A3E635] tabular-nums">
                      {livePreview.proteinGrams}g
                    </p>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#121417] border border-slate-200 dark:border-transparent p-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Carbs</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                      {livePreview.carbsGrams}g
                    </p>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#121417] border border-slate-200 dark:border-transparent p-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Fat</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                      {livePreview.fatGrams}g
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  Estimate only. Activity multipliers and BMI do not directly measure body composition or replace medical advice.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How FITCORE Works */}
      <section className="mx-auto max-w-7xl px-6 py-16 lg:py-24">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium tracking-wider text-lime-700 dark:text-[#A3E635] uppercase">
            How FITCORE Works
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Four connected workflows from baseline to weekly consistency
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: '01. Body Analysis',
              body: 'Input height, weight, age, biological sex, and training availability to compute BMI, Mifflin-St Jeor BMR, and conservative goal targets.',
            },
            {
              step: '02. Pakistani & Global Nutrition',
              body: 'Search everyday foods including roti, chapati, daal, chicken curry, eggs, and dahi alongside global staples, or scan meals with AI confirmation.',
            },
            {
              step: '03. Adaptive Training',
              body: 'Generate Full Body, Upper/Lower, or Push/Pull/Legs splits filtered by your available equipment and reported joint limitations.',
            },
            {
              step: '04. Measurable Reports',
              body: 'Log body measurements, private progress photos, sleep, and hydration, then export clean monthly PDF summaries anytime.',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-3">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">{item.step}</h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Nutrition + Workout Split Spotlights */}
      <section className="border-t border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-[#0D0F12] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] min-h-[280px]">
              <img
                src={MEAL_IMG}
                alt="High-protein Pakistani meal featuring grilled chicken, chapati, yellow daal, salad, and dahi"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-xs font-medium tracking-wider text-lime-700 dark:text-[#A3E635] uppercase">
                Nutrition & Diet Planning
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                Built for real kitchens, including Pakistani staples
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Most calorie apps break down when you eat home-cooked daal, chapati, chicken curry, or kala chana. FITCORE builds 7-day meal plans and PKR grocery lists around your allergies, dietary rules, and realistic daily budget.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2 text-sm text-slate-700 dark:text-slate-300">
                <div className="border-t border-slate-200 dark:border-white/10 pt-3">
                  <p className="font-semibold text-slate-900 dark:text-white">Verified vs. Custom</p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Clear labeling between reference values and user-entered estimates.</p>
                </div>
                <div className="border-t border-slate-200 dark:border-white/10 pt-3">
                  <p className="font-semibold text-slate-900 dark:text-white">Gemini Food Scanner</p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Upload a meal photo and adjust estimated portions before saving.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5 order-2 lg:order-1">
              <p className="text-xs font-medium tracking-wider text-lime-700 dark:text-[#A3E635] uppercase">
                Workout Planning & AI Coach
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                Structured splits with live set logging and rest timers
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Train with programs tailored to beginner, intermediate, or advanced capacity. Track sets, weights, and reps during your workout, and ask the FITCORE AI Coach for exercise swaps or weekly progress reviews grounded in your logged data.
              </p>
              <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400 pt-2">
                <ShieldCheck className="h-4 w-4 text-lime-700 dark:text-[#A3E635] shrink-0" />
                <span>Private transformation photos stay restricted to your account via Row Level Security.</span>
              </div>
            </div>
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] min-h-[280px] order-1 lg:order-2">
              <img
                src={GYM_IMG}
                alt="Calibrated barbell plates, kettlebells, and wooden plyometric box in a strength facility"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-6 py-16 lg:py-24">
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white text-center mb-10">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417]">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 dark:text-white"
                >
                  <span>{item.q}</span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-lime-700 dark:text-[#A3E635] shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-white/5 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </PublicLayout>
  );
};
