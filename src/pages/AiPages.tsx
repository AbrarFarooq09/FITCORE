import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Camera, Check, Send, Sparkles, Upload } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useFitCore } from '../context/FitCoreContext';
import type { MealSlot } from '../types/fitness';

interface ScannedFoodItem {
  foodName: string;
  portionEstimate: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
  confidenceNote?: string;
}

export const FoodScannerPage: React.FC = () => {
  const { addDiaryEntry, getAiRequestHeaders, pushToast } = useFitCore();

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string>('');
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [mealNotes, setMealNotes] = useState('');
  const [mealSlot, setMealSlot] = useState<MealSlot>('lunch');
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState('');
  const [disclaimer, setDisclaimer] = useState('');
  const [items, setItems] = useState<ScannedFoodItem[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setItems([]);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setError('Please upload a JPEG, PNG, or WebP meal photograph.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('Image exceeds the 4 MB size limit. Please choose a smaller photo.');
      return;
    }

    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setPreviewUrl(result);
      const base64 = result.split(',')[1] || '';
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleScan = async () => {
    if (!imageBase64) return;
    setScanning(true);
    setError('');
    try {
      const res = await fetch('/api/ai/food-scan', {
        method: 'POST',
        headers: getAiRequestHeaders(),
        body: JSON.stringify({ imageBase64, mimeType, mealNotes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to analyze food photo.');
        setScanning(false);
        return;
      }
      setSummary(data.summary || '');
      setDisclaimer(data.disclaimer || '');
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      setError('Network error reaching AI Food Scanner. Use manual search in Food Diary instead.');
    } finally {
      setScanning(false);
    }
  };

  const updateItem = (idx: number, patch: Partial<ScannedFoodItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const handleConfirmAndLogAll = async () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const item of items) {
      await addDiaryEntry({
        entryDate: today,
        mealSlot,
        foodName: item.foodName,
        servingLabel: item.portionEstimate,
        quantity: 1,
        calories: Math.round(item.calories),
        proteinG: Math.round(item.proteinG * 10) / 10,
        carbsG: Math.round(item.carbsG * 10) / 10,
        fatG: Math.round(item.fatG * 10) / 10,
        fiberG: Math.round((item.fiberG || 0) * 10) / 10,
        sourceType: 'ai_scan_confirmed',
      });
    }
    pushToast('success', 'Confirmed meal items saved to Food Diary.');
    setItems([]);
  };

  return (
    <AppShell title="AI Food Photo Scanner">
      <div className="max-w-4xl space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Scan Meal Photograph</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Photo recognition estimates ingredients and portion sizes via Gemini on the server. You must review and confirm estimates before anything is saved.
              </p>
            </div>
            <Link to="/food-diary" className="text-xs font-medium text-lime-700 dark:text-[#A3E635] hover:underline">
              Or Search Food Manually
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-4">
              <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-[#090A0B] p-6 text-center cursor-pointer hover:border-lime-500/60 dark:hover:border-[#A3E635]/50 transition-colors">
                <Upload className="h-6 w-6 text-lime-700 dark:text-[#A3E635] mb-2" />
                <span className="text-sm font-medium text-slate-900 dark:text-white">Upload or Capture Meal Photo</span>
                <span className="mt-1 text-xs text-slate-500">JPEG, PNG, or WebP · Max 4 MB</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Optional Context (e.g., cooking oil, home-cooked daal, 2 rotis)
                <input
                  type="text"
                  value={mealNotes}
                  onChange={(e) => setMealNotes(e.target.value)}
                  placeholder="Helps refine portion & oil estimates"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </label>

              <div className="flex items-center gap-3">
                <select
                  value={mealSlot}
                  onChange={(e) => setMealSlot(e.target.value as MealSlot)}
                  className="rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2.5 text-xs text-slate-900 dark:text-white capitalize"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snacks">Snacks</option>
                </select>

                <button
                  type="button"
                  disabled={!imageBase64 || scanning}
                  onClick={handleScan}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#A3E635] px-4 py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264] disabled:opacity-40"
                >
                  <Camera className="h-4 w-4" />
                  <span>{scanning ? 'Analyzing Photo...' : 'Estimate Foods'}</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] min-h-[220px] flex items-center justify-center overflow-hidden">
              {previewUrl ? (
                <img src={previewUrl} alt="Uploaded meal preview" className="max-h-72 w-full object-contain" />
              ) : (
                <p className="text-xs text-slate-500 p-6 text-center">No photograph selected yet.</p>
              )}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              <Link
                to="/food-diary"
                className="rounded-lg bg-slate-200 dark:bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-white whitespace-nowrap"
              >
                Manual Search
              </Link>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="rounded-2xl border border-lime-500/50 dark:border-[#A3E635]/40 bg-white dark:bg-[#121417] p-6 space-y-4">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">Review & Confirm Estimates</h3>
              {summary && <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">{summary}</p>}
              <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-1">
                {disclaimer || 'Photo estimates are approximate. Adjust portions or macros below before logging.'}
              </p>
            </div>

            <div className="space-y-3">
              {items.map((item, idx) => (
                <div key={`${item.foodName}-${idx}`} className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-4 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
                  <label className="sm:col-span-2 block text-[11px] text-slate-600 dark:text-slate-400">
                    Food Name
                    <input
                      type="text"
                      value={item.foodName}
                      onChange={(e) => updateItem(idx, { foodName: e.target.value })}
                      className="mt-1 w-full rounded border border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                    />
                  </label>
                  <label className="block text-[11px] text-slate-600 dark:text-slate-400">
                    Portion
                    <input
                      type="text"
                      value={item.portionEstimate}
                      onChange={(e) => updateItem(idx, { portionEstimate: e.target.value })}
                      className="mt-1 w-full rounded border border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                    />
                  </label>
                  <label className="block text-[11px] text-slate-600 dark:text-slate-400">
                    Calories
                    <input
                      type="number"
                      value={item.calories}
                      onChange={(e) => updateItem(idx, { calories: Number(e.target.value) })}
                      className="mt-1 w-full rounded border border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white font-mono"
                    />
                  </label>
                  <label className="block text-[11px] text-slate-600 dark:text-slate-400">
                    Protein (g)
                    <input
                      type="number"
                      value={item.proteinG}
                      onChange={(e) => updateItem(idx, { proteinG: Number(e.target.value) })}
                      className="mt-1 w-full rounded border border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white font-mono"
                    />
                  </label>
                  <label className="block text-[11px] text-slate-600 dark:text-slate-400">
                    Carbs / Fat (g)
                    <div className="mt-1 flex gap-1">
                      <input
                        type="number"
                        value={item.carbsG}
                        onChange={(e) => updateItem(idx, { carbsG: Number(e.target.value) })}
                        className="w-1/2 rounded border border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] px-2 py-1.5 text-xs text-slate-900 dark:text-white font-mono"
                      />
                      <input
                        type="number"
                        value={item.fatG}
                        onChange={(e) => updateItem(idx, { fatG: Number(e.target.value) })}
                        className="w-1/2 rounded border border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] px-2 py-1.5 text-xs text-slate-900 dark:text-white font-mono"
                      />
                    </div>
                  </label>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleConfirmAndLogAll}
              className="inline-flex items-center gap-2 rounded-lg bg-[#A3E635] px-5 py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264]"
            >
              <Check className="h-4 w-4" />
              <span>Confirm & Add to {mealSlot}</span>
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
};

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

const STARTER_PROMPTS = [
  'How much protein should I consume?',
  'Suggest an affordable high-protein Pakistani breakfast',
  'Explain today’s workout',
  'Suggest alternatives to Barbell Bench Press',
  'How can I improve my workout consistency?',
  'Suggest a weekly grocery list',
  'Explain my weekly progress',
];

export const AiCoachPage: React.FC = () => {
  const {
    profile,
    analysis,
    diaryEntries,
    workoutPlans,
    workoutSessions,
    bodyMetrics,
    getAiRequestHeaders,
  } = useFitCore();

  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      content:
        'Hello! I am the FITCORE AI Coach. Ask me about your protein targets, budget-friendly Pakistani or international meals, workout alternatives, or weekly progress.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || sending) return;

    const nextHistory = [...messages, { role: 'user' as const, content: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    const today = new Date().toISOString().slice(0, 10);
    const todayEntries = diaryEntries.filter((e) => e.entryDate === today);

    const userContext = profile.privacyPrefs.shareAnalyticsWithCoach
      ? {
          objective: profile.objective,
          experienceLevel: profile.experienceLevel,
          country: profile.country,
          dietaryPreference: profile.dietaryPreference,
          allergies: profile.allergies,
          dailyFoodBudget: profile.dailyFoodBudget,
          currency: profile.preferredCurrency,
          injuriesLimitations: profile.injuriesLimitations,
          calculatedEstimates: {
            bmi: analysis.bmi,
            bmrKcal: analysis.bmrKcal,
            tdeeKcal: analysis.tdeeKcal,
            targetCalories: analysis.targetCalories,
            proteinGrams: analysis.proteinGrams,
            carbsGrams: analysis.carbsGrams,
            fatGrams: analysis.fatGrams,
          },
          loggedTodayCalories: todayEntries.reduce((s, e) => s + e.calories, 0),
          loggedTodayProteinG: todayEntries.reduce((s, e) => s + e.proteinG, 0),
          activeWorkoutPlan: workoutPlans[0]?.title || null,
          completedWorkoutCount: workoutSessions.filter((w) => w.completed).length,
          recordedWeightCount: bodyMetrics.length,
        }
      : { note: 'User opted out of sharing personal analytics context.' };

    try {
      const res = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: getAiRequestHeaders(),
        body: JSON.stringify({
          question: trimmed,
          history: nextHistory.slice(-8),
          userContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              data.error ||
              'FITCORE AI Coach is currently unavailable. Please review your targets in Body Analysis or try again shortly.',
          },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'Unable to reach the AI Coach service right now. Check your connection and try again.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <AppShell title="AI Fitness Coach">
      <div className="max-w-4xl space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-4 flex flex-wrap gap-2">
          {STARTER_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendQuestion(q)}
              className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:border-lime-500/50 dark:hover:border-[#A3E635]/40 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] flex flex-col h-[520px]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#A3E635] text-[#090A0B] font-medium'
                      : 'border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {m.role === 'assistant' && (
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-lime-700 dark:text-[#A3E635] mb-1">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>FITCORE Coach</span>
                    </div>
                  )}
                  {m.content}
                </div>
              </div>
            ))}
            {sending && (
              <div className="text-xs text-slate-600 dark:text-slate-400">Coach is reviewing your context...</div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="border-t border-slate-200 dark:border-white/10 p-4 flex gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about nutrition, workouts, recovery, or progress..."
              className="flex-1 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-4 py-2.5 text-sm text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#A3E635] px-4 py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264] disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
              <span>Send</span>
            </button>
          </form>
        </div>

        <p className="text-xs text-slate-500">
          AI responses are informational guidance only—never medical diagnoses or prescriptions. For pain, injury, or medical conditions, consult a qualified healthcare professional.
        </p>
      </div>
    </AppShell>
  );
};
