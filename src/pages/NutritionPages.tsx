import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Star, Trash2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { ProgressRing } from '../components/ProgressRing';
import { useFitCore } from '../context/FitCoreContext';
import { useTheme } from '../context/ThemeContext';
import { REFERENCE_FOOD_DATABASE } from '../data/foodDatabase';
import type { FoodItem, MealSlot } from '../types/fitness';

export const NutritionPage: React.FC = () => {
  const { analysis, diaryEntries, hydrationLogs, logHydration } = useFitCore();
  const { theme } = useTheme();
  const today = new Date().toISOString().slice(0, 10);

  const totals = useMemo(() => {
    return diaryEntries
      .filter((e) => e.entryDate === today)
      .reduce(
        (acc, cur) => ({
          calories: acc.calories + cur.calories,
          protein: acc.protein + cur.proteinG,
          carbs: acc.carbs + cur.carbsG,
          fat: acc.fat + cur.fatG,
          fiber: acc.fiber + cur.fiberG,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
      );
  }, [diaryEntries, today]);

  const waterToday = hydrationLogs
    .filter((h) => h.logDate === today)
    .reduce((sum, h) => sum + h.amountMl, 0);

  return (
    <AppShell title="Macro & Hydration Targets">
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Daily Nutritional Progress</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Targets are evidence-informed estimates reconciled to {analysis.targetCalories} kcal/day.
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                to="/calorie-calculator"
                className="rounded-lg border border-slate-300 dark:border-white/10 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-white/25"
              >
                Customize Targets
              </Link>
              <Link
                to="/food-diary"
                className="rounded-lg bg-[#A3E635] px-4 py-2 text-xs font-semibold text-[#090A0B] hover:bg-[#BEF264]"
              >
                Log Food
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 justify-items-center">
            <ProgressRing
              value={totals.calories}
              max={analysis.targetCalories}
              label="Calories"
              unit="kcal"
              color={theme === 'dark' ? '#A3E635' : '#65A30D'}
            />
            <ProgressRing value={totals.protein} max={analysis.proteinGrams} label="Protein" unit="g" color="#0EA5E9" />
            <ProgressRing value={totals.carbs} max={analysis.carbsGrams} label="Carbohydrates" unit="g" color="#F59E0B" />
            <ProgressRing value={totals.fat} max={analysis.fatGrams} label="Fat" unit="g" color="#EC4899" />
            <ProgressRing value={totals.fiber} max={analysis.fiberGrams} label="Fiber" unit="g" color="#10B981" />
            <ProgressRing value={waterToday} max={analysis.waterMl} label="Water" unit="ml" color="#3B82F6" />
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Remaining today:{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                {Math.max(0, analysis.targetCalories - Math.round(totals.calories))} kcal
              </span>{' '}
              ·{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                {Math.max(0, analysis.proteinGrams - Math.round(totals.protein))} g protein
              </span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => logHydration(250)}
                className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:border-lime-500/40 dark:hover:border-[#A3E635]/40"
              >
                +250 ml
              </button>
              <button
                type="button"
                onClick={() => logHydration(500)}
                className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:border-lime-500/40 dark:hover:border-[#A3E635]/40"
              >
                +500 ml
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export const FoodDiaryPage: React.FC = () => {
  const {
    analysis,
    customFoods,
    favoriteFoodIds,
    diaryEntries,
    addCustomFood,
    toggleFavoriteFood,
    addDiaryEntry,
    updateDiaryEntryQuantity,
    deleteDiaryEntry,
  } = useFitCore();
  const { theme } = useTheme();

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [searchQuery, setSearchQuery] = useState('');
  const [cuisineFilter, setCuisineFilter] = useState<'all' | 'pakistani' | 'international' | 'favorites'>('all');
  const [selectedSlot, setSelectedSlot] = useState<MealSlot>('breakfast');
  const [qtyMultiplier, setQtyMultiplier] = useState(1);
  const [showCustomModal, setShowCustomModal] = useState(false);

  const [customName, setCustomName] = useState('');
  const [customServing, setCustomServing] = useState('1 serving (100g)');
  const [customCalories, setCustomCalories] = useState(200);
  const [customProtein, setCustomProtein] = useState(12);
  const [customCarbs, setCustomCarbs] = useState(20);
  const [customFat, setCustomFat] = useState(7);

  const allFoods: FoodItem[] = useMemo(
    () => [...customFoods, ...REFERENCE_FOOD_DATABASE],
    [customFoods]
  );

  const filteredFoods = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return allFoods.filter((f) => {
      if (cuisineFilter === 'pakistani' && f.cuisine !== 'pakistani') return false;
      if (cuisineFilter === 'international' && f.cuisine !== 'international') return false;
      if (cuisineFilter === 'favorites' && !favoriteFoodIds.includes(f.id)) return false;
      if (!q) return true;
      return f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q);
    });
  }, [allFoods, cuisineFilter, favoriteFoodIds, searchQuery]);

  const dateEntries = useMemo(
    () => diaryEntries.filter((e) => e.entryDate === selectedDate),
    [diaryEntries, selectedDate]
  );

  const dayTotals = useMemo(
    () =>
      dateEntries.reduce(
        (acc, e) => ({
          calories: acc.calories + e.calories,
          protein: acc.protein + e.proteinG,
          carbs: acc.carbs + e.carbsG,
          fat: acc.fat + e.fatG,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      ),
    [dateEntries]
  );

  const weeklySummary = useMemo(() => {
    const days: Array<{ date: string; calories: number }> = [];
    const base = new Date(`${selectedDate}T00:00:00`);
    for (let i = 6; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const cals = diaryEntries
        .filter((e) => e.entryDate === iso)
        .reduce((s, e) => s + e.calories, 0);
      days.push({ date: iso.slice(5), calories: Math.round(cals) });
    }
    return days;
  }, [diaryEntries, selectedDate]);

  const handleAddFood = async (food: FoodItem) => {
    const q = Math.max(0.25, qtyMultiplier);
    await addDiaryEntry({
      entryDate: selectedDate,
      mealSlot: selectedSlot,
      foodName: food.name,
      servingLabel: food.servingLabel,
      quantity: q,
      calories: Math.round(food.calories * q),
      proteinG: Math.round(food.proteinG * q * 10) / 10,
      carbsG: Math.round(food.carbsG * q * 10) / 10,
      fatG: Math.round(food.fatG * q * 10) / 10,
      fiberG: Math.round(food.fiberG * q * 10) / 10,
      sourceType: food.isUserCustom ? 'custom' : 'reference',
    });
  };

  const handleSaveCustomFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    await addCustomFood({
      name: customName.trim(),
      category: 'mixed_meal',
      cuisine: 'pakistani',
      servingLabel: customServing,
      servingGrams: 100,
      calories: customCalories,
      proteinG: customProtein,
      carbsG: customCarbs,
      fatG: customFat,
      fiberG: 0,
      preparationMethod: 'User-entered homemade recipe',
      isHalal: true,
    });
    setCustomName('');
    setShowCustomModal(false);
  };

  const slots: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snacks'];
  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
  const barColor = theme === 'dark' ? '#A3E635' : '#65A30D';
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
    <AppShell title="Food Diary & Database">
      <div className="space-y-6">
        {/* Top Date + Daily Total Bar */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="text-xs text-slate-600 dark:text-slate-400">
              Date
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="ml-2 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-1.5 text-sm text-slate-900 dark:text-white font-mono"
              />
            </label>
            <div className="text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
              <span className="text-slate-900 dark:text-white font-semibold">{Math.round(dayTotals.calories)}</span> / {analysis.targetCalories} kcal ·{' '}
              <span className="text-lime-700 dark:text-[#A3E635] font-semibold">{Math.round(dayTotals.protein)}g P</span> ·{' '}
              <span>{Math.round(dayTotals.carbs)}g C</span> ·{' '}
              <span>{Math.round(dayTotals.fat)}g F</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowCustomModal(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2 text-xs font-medium text-slate-900 dark:text-white hover:border-lime-500/40 dark:hover:border-[#A3E635]/40"
          >
            <Plus className="h-3.5 w-3.5 text-lime-700 dark:text-[#A3E635]" />
            <span>Create Custom Food</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Food Database Search */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Search Foods</h2>
              <select
                value={selectedSlot}
                onChange={(e) => setSelectedSlot(e.target.value as MealSlot)}
                aria-label="Target meal section"
                className="rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white capitalize"
              >
                <option value="breakfast">Add to Breakfast</option>
                <option value="lunch">Add to Lunch</option>
                <option value="dinner">Add to Dinner</option>
                <option value="snacks">Add to Snacks</option>
              </select>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search roti, daal, chicken, eggs..."
                  className="w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <input
                type="number"
                min={0.25}
                max={10}
                step={0.25}
                value={qtyMultiplier}
                onChange={(e) => setQtyMultiplier(Number(e.target.value))}
                title="Serving multiplier"
                className="w-20 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-2.5 py-2 text-sm text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#090A0B] rounded-lg border border-slate-200 dark:border-white/5">
              {(
                [
                  ['all', 'All'],
                  ['pakistani', 'Pakistani'],
                  ['international', 'Global'],
                  ['favorites', 'Favorites'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCuisineFilter(key)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    cuisineFilter === key
                      ? 'bg-[#A3E635] text-[#090A0B]'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="max-h-[460px] overflow-y-auto space-y-2 pr-1">
              {filteredFoods.map((food) => {
                const isFav = favoriteFoodIds.includes(food.id);
                return (
                  <div
                    key={food.id}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">{food.name}</p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400">
                          {food.servingLabel} · {food.isVerified ? 'Reference Estimate' : 'User Estimate'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleFavoriteFood(food.id)}
                          className={`p-1.5 rounded-lg border border-slate-200 dark:border-white/10 ${
                            isFav ? 'text-lime-700 dark:text-[#A3E635]' : 'text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white'
                          }`}
                          aria-label={`Favorite ${food.name}`}
                        >
                          <Star className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddFood(food)}
                          className="rounded-lg bg-[#A3E635] px-2.5 py-1.5 text-xs font-semibold text-[#090A0B] hover:bg-[#BEF264]"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                    <p className="font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                      {Math.round(food.calories * qtyMultiplier)} kcal · {(food.proteinG * qtyMultiplier).toFixed(1)}g P · {(food.carbsG * qtyMultiplier).toFixed(1)}g C · {(food.fatG * qtyMultiplier).toFixed(1)}g F
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Meal Sections */}
          <div className="lg:col-span-7 space-y-4">
            {slots.map((slot) => {
              const items = dateEntries.filter((e) => e.mealSlot === slot);
              const slotCals = items.reduce((s, i) => s + i.calories, 0);
              return (
                <div key={slot} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white capitalize">{slot}</h3>
                    <span className="font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                      {Math.round(slotCals)} kcal
                    </span>
                  </div>

                  {items.length === 0 ? (
                    <p className="py-4 text-xs text-slate-500">
                      No entries logged for {slot} on {selectedDate}.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-white/5">
                      {items.map((item) => (
                        <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{item.foodName}</p>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400">
                              {item.servingLabel} · {item.sourceType === 'reference' ? 'Reference' : item.sourceType === 'ai_scan_confirmed' ? 'AI Confirmed' : 'Custom Estimate'}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <input
                              type="number"
                              min={0.25}
                              step={0.25}
                              value={item.quantity}
                              onChange={(e) => updateDiaryEntryQuantity(item.id, Number(e.target.value))}
                              aria-label={`Quantity for ${item.foodName}`}
                              className="w-16 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-2 py-1 text-xs text-slate-900 dark:text-white font-mono tabular-nums"
                            />
                            <span className="font-mono text-xs text-slate-800 dark:text-slate-200 tabular-nums w-24 text-right">
                              {Math.round(item.calories)} kcal
                            </span>
                            <button
                              type="button"
                              onClick={() => deleteDiaryEntry(item.id)}
                              className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                              aria-label={`Delete ${item.foodName}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* 7-Day Calorie Summary */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-3">7-Day Intake Summary</h3>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklySummary}>
                    <CartesianGrid stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="date" stroke="#64748B" fontSize={12} />
                    <YAxis stroke="#64748B" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="calories" fill={barColor} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Food Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleSaveCustomFood}
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4 shadow-xl"
          >
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">Add Custom Food Estimate</h3>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Food Name
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g., Homemade Daal Chawal Bowl"
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Serving Label
              <input
                type="text"
                required
                value={customServing}
                onChange={(e) => setCustomServing(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Calories (kcal)
                <input
                  type="number"
                  min={0}
                  value={customCalories}
                  onChange={(e) => setCustomCalories(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono"
                />
              </label>
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Protein (g)
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={customProtein}
                  onChange={(e) => setCustomProtein(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono"
                />
              </label>
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Carbs (g)
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={customCarbs}
                  onChange={(e) => setCustomCarbs(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono"
                />
              </label>
              <label className="block text-xs text-slate-700 dark:text-slate-300">
                Fat (g)
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={customFat}
                  onChange={(e) => setCustomFat(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white font-mono"
                />
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="rounded-lg border border-slate-300 dark:border-white/10 px-4 py-2 text-xs text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#A3E635] px-4 py-2 text-xs font-semibold text-[#090A0B]"
              >
                Save Custom Food
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
};
