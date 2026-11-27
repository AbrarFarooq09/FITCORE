import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckSquare, Plus, RefreshCw, ShoppingCart, Square, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useFitCore } from '../context/FitCoreContext';
import { formatCurrencyFromPkr } from '../lib/calculations';
import type { CurrencyCode, GroceryItem } from '../types/fitness';

export const DietPlannerPage: React.FC = () => {
  const {
    profile,
    analysis,
    dietPlan,
    pakistaniMode,
    setPakistaniMode,
    regenerateDietPlan,
    swapDietMeal,
    regenerateSingleDietMeal,
    syncGroceryFromDietPlan,
    addDiaryEntry,
  } = useFitCore();

  const [selectedDay, setSelectedDay] = useState(1);
  const [budgetPkr, setBudgetPkr] = useState<string>(
    profile.dailyFoodBudget ? String(profile.dailyFoodBudget) : '850'
  );
  const navigate = useNavigate();

  const dayMeals = useMemo(
    () => dietPlan.filter((m) => m.dayOfWeek === selectedDay),
    [dietPlan, selectedDay]
  );

  const dayTotals = useMemo(
    () =>
      dayMeals.reduce(
        (acc, m) => ({
          calories: acc.calories + m.calories,
          protein: acc.protein + m.proteinG,
          carbs: acc.carbs + m.carbsG,
          fat: acc.fat + m.fatG,
          costPkr: acc.costPkr + m.estimatedCostPkr,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0, costPkr: 0 }
      ),
    [dayMeals]
  );

  const handleGenerate = async () => {
    await regenerateDietPlan({
      pakistaniMode,
      budgetPkr: budgetPkr ? Number(budgetPkr) : undefined,
    });
  };

  const handleCreateGrocery = async () => {
    await syncGroceryFromDietPlan();
    navigate('/grocery-list');
  };

  return (
    <AppShell title="Personalized Diet Planner">
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">7-Day Meal Plan</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Filtered for {profile.dietaryPreference.replace('_', ' ')}
                {profile.allergies.length > 0 ? ` · Excluding allergies: ${profile.allergies.join(', ')}` : ''}
                {' · '}Target ~{analysis.targetCalories} kcal/day
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pakistaniMode}
                  onChange={(e) => setPakistaniMode(e.target.checked)}
                  className="accent-[#A3E635]"
                />
                <span>Pakistani Food Mode</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                Budget (PKR/day)
                <input
                  type="number"
                  min={200}
                  value={budgetPkr}
                  onChange={(e) => setBudgetPkr(e.target.value)}
                  className="w-24 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-2.5 py-2 text-xs text-slate-900 dark:text-white font-mono tabular-nums"
                />
              </label>

              <button
                type="button"
                onClick={handleGenerate}
                className="inline-flex items-center gap-2 rounded-lg bg-[#A3E635] px-4 py-2 text-xs font-semibold text-[#090A0B] hover:bg-[#BEF264]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Generate 7-Day Plan</span>
              </button>

              <button
                type="button"
                onClick={handleCreateGrocery}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#090A0B] px-4 py-2 text-xs font-medium text-slate-900 dark:text-white hover:border-lime-500/40 dark:hover:border-[#A3E635]/40"
              >
                <ShoppingCart className="h-3.5 w-3.5 text-lime-700 dark:text-[#A3E635]" />
                <span>Build Grocery List</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-2">
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDay(d)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedDay === d
                    ? 'bg-[#A3E635] text-[#090A0B]'
                    : 'bg-slate-50 dark:bg-[#090A0B] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/10 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Day {d}
              </button>
            ))}
          </div>
        </div>

        {dayMeals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/10 bg-white dark:bg-[#121417] p-8 text-center space-y-3">
            <p className="text-sm font-medium text-slate-900 dark:text-white">No meal plan generated yet</p>
            <button
              type="button"
              onClick={handleGenerate}
              className="rounded-lg bg-[#A3E635] px-4 py-2 text-xs font-semibold text-[#090A0B]"
            >
              Generate Personalized Plan
            </button>
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] px-5 py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
              <span className="text-slate-600 dark:text-slate-400">
                Day {selectedDay} Summary:{' '}
                <strong className="font-mono text-slate-900 dark:text-white tabular-nums">{dayTotals.calories} kcal</strong> ·{' '}
                <span className="font-mono text-lime-700 dark:text-[#A3E635] font-semibold tabular-nums">{dayTotals.protein}g P</span> ·{' '}
                <span className="font-mono tabular-nums">{dayTotals.carbs}g C</span> ·{' '}
                <span className="font-mono tabular-nums">{dayTotals.fat}g F</span>
              </span>
              <span className="font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                Est. Cost: {formatCurrencyFromPkr(dayTotals.costPkr, profile.preferredCurrency)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {dayMeals.map((meal) => (
                <div key={meal.id} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-lime-700 dark:text-[#A3E635]">
                        {meal.mealSlot}
                      </span>
                      <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                        {formatCurrencyFromPkr(meal.estimatedCostPkr, profile.preferredCurrency)} est.
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">{meal.foodName}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{meal.portionSize}</p>
                    <p className="font-mono text-xs text-slate-800 dark:text-slate-200 tabular-nums">
                      {meal.calories} kcal · {meal.proteinG}g Protein · {meal.carbsG}g Carbs · {meal.fatG}g Fat
                    </p>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 pt-1">
                      {meal.prepInstructions}
                    </p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-white/10">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => regenerateSingleDietMeal(meal.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-white/25"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Swap Meal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          addDiaryEntry({
                            entryDate: new Date().toISOString().slice(0, 10),
                            mealSlot: meal.mealSlot,
                            foodName: meal.foodName,
                            servingLabel: meal.portionSize,
                            quantity: 1,
                            calories: meal.calories,
                            proteinG: meal.proteinG,
                            carbsG: meal.carbsG,
                            fatG: meal.fatG,
                            fiberG: 4,
                            sourceType: 'reference',
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-lime-100 dark:bg-[#A3E635]/15 px-3 py-1.5 text-xs font-medium text-lime-800 dark:text-[#A3E635] hover:bg-lime-200 dark:hover:bg-[#A3E635]/25"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Log Today</span>
                      </button>
                    </div>

                    {meal.alternatives.length > 0 && (
                      <div className="pt-1">
                        <p className="text-[11px] text-slate-500 mb-1">Similar Alternatives:</p>
                        <div className="flex flex-wrap gap-1.5">
                          {meal.alternatives.map((alt, idx) => (
                            <button
                              key={alt.foodName}
                              type="button"
                              onClick={() => swapDietMeal(meal.id, idx)}
                              className="rounded-md border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-2.5 py-1 text-[11px] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white truncate max-w-full"
                            >
                              {alt.foodName} ({alt.calories} kcal)
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <p className="text-xs text-slate-500">
          Notice: Meal suggestions respect your recorded allergies and dietary preferences, but users with medical conditions, pregnancy, or eating-disorder concerns should consult a qualified healthcare professional or registered dietitian.
        </p>
      </div>
    </AppShell>
  );
};

export const GroceryListPage: React.FC = () => {
  const {
    profile,
    groceryItems,
    saveProfile,
    syncGroceryFromDietPlan,
    toggleGroceryPurchased,
    addCustomGroceryItem,
    deleteGroceryItem,
  } = useFitCore();

  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('1 unit');
  const [itemCategory, setItemCategory] = useState<GroceryItem['category']>('protein');
  const [itemCostPkr, setItemCostPkr] = useState(250);

  const categories: GroceryItem['category'][] = [
    'protein',
    'vegetables',
    'fruits',
    'dairy',
    'grains',
    'other',
  ];

  const totalPkr = groceryItems.reduce((s, i) => s + i.estimatedCostPkr, 0);
  const purchasedCount = groceryItems.filter((i) => i.purchased).length;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    await addCustomGroceryItem({
      name: itemName.trim(),
      quantity: itemQty.trim() || '1 unit',
      category: itemCategory,
      estimatedCostPkr: Number(itemCostPkr) || 0,
    });
    setItemName('');
  };

  return (
    <AppShell title="Grocery Planner">
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Weekly Shopping List</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              {purchasedCount} of {groceryItems.length} purchased · Est. total{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {formatCurrencyFromPkr(totalPkr, profile.preferredCurrency)}
              </span>{' '}
              (approximate local estimate, not live store pricing)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={profile.preferredCurrency}
              onChange={(e) => saveProfile({ preferredCurrency: e.target.value as CurrencyCode })}
              aria-label="Currency selector"
              className="rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value="PKR">PKR</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="EUR">EUR</option>
              <option value="AED">AED</option>
            </select>
            <button
              type="button"
              onClick={syncGroceryFromDietPlan}
              className="rounded-lg bg-[#A3E635] px-4 py-2 text-xs font-semibold text-[#090A0B] hover:bg-[#BEF264]"
            >
              Sync from Diet Plan
            </button>
          </div>
        </div>

        <form onSubmit={handleAdd} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
          <label className="sm:col-span-2 block text-xs text-slate-700 dark:text-slate-300">
            Custom Grocery Item
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g., Chicken Breast / Olive Oil"
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </label>
          <label className="block text-xs text-slate-700 dark:text-slate-300">
            Quantity
            <input
              type="text"
              value={itemQty}
              onChange={(e) => setItemQty(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </label>
          <label className="block text-xs text-slate-700 dark:text-slate-300">
            Category & Est. PKR
            <div className="mt-1.5 flex gap-2">
              <select
                value={itemCategory}
                onChange={(e) => setItemCategory(e.target.value as GroceryItem['category'])}
                className="flex-1 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-2 py-2 text-xs text-slate-900 dark:text-white capitalize"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={0}
                value={itemCostPkr}
                onChange={(e) => setItemCostPkr(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-2 py-2 text-xs text-slate-900 dark:text-white font-mono"
              />
            </div>
          </label>
          <button
            type="submit"
            className="rounded-lg bg-[#A3E635] px-4 py-2.5 text-xs font-semibold text-[#090A0B] hover:bg-[#BEF264]"
          >
            Add Item
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => {
            const items = groceryItems.filter((i) => i.category === cat);
            return (
              <div key={cat} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-2.5">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white capitalize">{cat}</h3>
                  <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">{items.length}</span>
                </div>
                {items.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">No items in {cat}.</p>
                ) : (
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => toggleGroceryPurchased(item.id)}
                          className={`flex items-center gap-2.5 text-left min-w-0 flex-1 ${
                            item.purchased ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {item.purchased ? (
                            <CheckSquare className="h-4 w-4 text-lime-700 dark:text-[#A3E635] shrink-0" />
                          ) : (
                            <Square className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
                          )}
                          <span className="truncate">
                            {item.name} <span className="text-slate-500">({item.quantity})</span>
                          </span>
                        </button>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                            {formatCurrencyFromPkr(item.estimatedCostPkr, profile.preferredCurrency)}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteGroceryItem(item.id)}
                            className="text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
};
