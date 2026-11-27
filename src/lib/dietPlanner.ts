import type {
  DietaryPreference,
  DietPlanMeal,
  GroceryItem,
  MealSlot,
  UserProfile,
} from '../types/fitness';

interface MealTemplate {
  slot: MealSlot;
  foodName: string;
  portionSize: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  prepInstructions: string;
  estimatedCostPkr: number;
  cuisine: 'pakistani' | 'international';
  tags: Array<'halal' | 'vegetarian' | 'vegan' | 'dairy' | 'egg' | 'nut' | 'gluten' | 'fish' | 'chicken' | 'beef'>;
  groceries: Array<{ name: string; category: GroceryItem['category']; quantity: string; costPkr: number }>;
}

const MEAL_TEMPLATES: MealTemplate[] = [
  // Breakfasts
  {
    slot: 'breakfast',
    foodName: '2 Boiled Eggs + 1 Whole Wheat Paratha + Chai (Low Sugar)',
    portionSize: '2 eggs, 1 light paratha, 1 cup tea',
    calories: 445,
    proteinG: 20,
    carbsG: 42,
    fatG: 21,
    prepInstructions: 'Hard-boil eggs; pan-cook chapati/paratha with 1 tsp ghee; brew tea with low-fat milk.',
    estimatedCostPkr: 135,
    cuisine: 'pakistani',
    tags: ['halal', 'vegetarian', 'egg', 'dairy', 'gluten'],
    groceries: [
      { name: 'Farm Eggs', category: 'protein', quantity: '1 dozen', costPkr: 360 },
      { name: 'Chakki Whole Wheat Atta', category: 'grains', quantity: '2 kg', costPkr: 320 },
    ],
  },
  {
    slot: 'breakfast',
    foodName: '3 Egg Omelette with Onion & Tomato + 2 Chapati',
    portionSize: '3 eggs, 2 thin chapatis',
    calories: 495,
    proteinG: 27,
    carbsG: 52,
    fatG: 19,
    prepInstructions: 'Whisk eggs with chopped onion, tomato, green chili; dry-cook 2 whole-wheat chapatis.',
    estimatedCostPkr: 145,
    cuisine: 'pakistani',
    tags: ['halal', 'vegetarian', 'egg', 'gluten'],
    groceries: [
      { name: 'Farm Eggs', category: 'protein', quantity: '1 dozen', costPkr: 360 },
      { name: 'Tomatoes & Onions', category: 'vegetables', quantity: '1 kg', costPkr: 180 },
    ],
  },
  {
    slot: 'breakfast',
    foodName: 'Protein Oats with Milk, Banana & Almonds',
    portionSize: '60g oats, 250ml milk, 1 banana, 10 almonds',
    calories: 455,
    proteinG: 17,
    carbsG: 68,
    fatG: 13,
    prepInstructions: 'Simmer rolled oats in milk for 5 minutes; top with sliced banana and crushed almonds.',
    estimatedCostPkr: 165,
    cuisine: 'international',
    tags: ['halal', 'vegetarian', 'dairy', 'nut', 'gluten'],
    groceries: [
      { name: 'Rolled Oats', category: 'grains', quantity: '500g pack', costPkr: 350 },
      { name: 'Low-Fat Milk', category: 'dairy', quantity: '2 liters', costPkr: 520 },
      { name: 'Bananas', category: 'fruits', quantity: '1 dozen', costPkr: 240 },
    ],
  },
  {
    slot: 'breakfast',
    foodName: 'Kala Chana Chaat & Almond Soaked Oats Bowl',
    portionSize: '1 cup boiled chana, 45g oats, lemon & spices',
    calories: 430,
    proteinG: 20,
    carbsG: 70,
    fatG: 7,
    prepInstructions: 'Toss boiled kala chana with tomato, cucumber, lemon juice, and chaat masala; pair with warm water-cooked oats.',
    estimatedCostPkr: 120,
    cuisine: 'pakistani',
    tags: ['halal', 'vegetarian', 'vegan'],
    groceries: [
      { name: 'Kala Chana (Black Chickpeas)', category: 'protein', quantity: '1 kg', costPkr: 360 },
      { name: 'Lemons & Cucumbers', category: 'vegetables', quantity: '1 kg', costPkr: 160 },
    ],
  },

  // Lunches
  {
    slot: 'lunch',
    foodName: 'Grilled Chicken Breast, 2 Whole Wheat Roti & Dahi + Salad',
    portionSize: '150g chicken, 2 rotis, 150g dahi, salad bowl',
    calories: 695,
    proteinG: 58,
    carbsG: 76,
    fatG: 15,
    prepInstructions: 'Marinate chicken in yogurt, ginger-garlic, and tikka spice; grill on tawa; serve with 2 rotis and kachumber salad.',
    estimatedCostPkr: 285,
    cuisine: 'pakistani',
    tags: ['halal', 'chicken', 'dairy', 'gluten'],
    groceries: [
      { name: 'Boneless Chicken Breast', category: 'protein', quantity: '1 kg', costPkr: 1150 },
      { name: 'Fresh Dahi (Yogurt)', category: 'dairy', quantity: '1 kg', costPkr: 320 },
    ],
  },
  {
    slot: 'lunch',
    foodName: 'Homemade Chicken Curry, Steamed Basmati Rice & Salad',
    portionSize: '200g chicken curry, 1.5 cups rice, salad',
    calories: 630,
    proteinG: 36,
    carbsG: 76,
    fatG: 18,
    prepInstructions: 'Simmer chicken in light tomato-onion masala with 1 tbsp oil; serve over steamed basmati rice.',
    estimatedCostPkr: 270,
    cuisine: 'pakistani',
    tags: ['halal', 'chicken'],
    groceries: [
      { name: 'Chicken Curry Cut', category: 'protein', quantity: '1 kg', costPkr: 820 },
      { name: 'Basmati Rice', category: 'grains', quantity: '2 kg', costPkr: 640 },
    ],
  },
  {
    slot: 'lunch',
    foodName: 'Masoor Daal, Basmati Rice & Fresh Dahi Bowl',
    portionSize: '1.5 cups daal, 1 cup rice, 150g dahi',
    calories: 590,
    proteinG: 29,
    carbsG: 94,
    fatG: 10,
    prepInstructions: 'Cook masoor daal with turmeric and garlic tarka; pair with steamed rice and plain dahi.',
    estimatedCostPkr: 180,
    cuisine: 'pakistani',
    tags: ['halal', 'vegetarian', 'dairy'],
    groceries: [
      { name: 'Masoor Daal', category: 'protein', quantity: '1 kg', costPkr: 340 },
      { name: 'Basmati Rice', category: 'grains', quantity: '2 kg', costPkr: 640 },
    ],
  },
  {
    slot: 'lunch',
    foodName: 'Tofu & Chickpea Masala Bowl with Brown Rice',
    portionSize: '150g tofu, 1 cup chickpeas, 1 cup rice',
    calories: 610,
    proteinG: 32,
    carbsG: 82,
    fatG: 16,
    prepInstructions: 'Sauté cubed firm tofu and chickpeas in cumin-tomato gravy; serve with steamed rice.',
    estimatedCostPkr: 240,
    cuisine: 'international',
    tags: ['halal', 'vegetarian', 'vegan'],
    groceries: [
      { name: 'Firm Tofu / Soy Chunks', category: 'protein', quantity: '500g', costPkr: 420 },
      { name: 'Chickpeas', category: 'protein', quantity: '1 kg', costPkr: 360 },
    ],
  },

  // Dinners
  {
    slot: 'dinner',
    foodName: 'Tawa Grilled Rohu Fish, Mix Sabzi & 1.5 Chapati',
    portionSize: '160g fish, 1 bowl sabzi, 1.5 chapati',
    calories: 555,
    proteinG: 40,
    carbsG: 49,
    fatG: 19,
    prepInstructions: 'Season fish fillet with lemon, ajwain, and black pepper; grill 4 mins per side; serve with seasonal sabzi.',
    estimatedCostPkr: 310,
    cuisine: 'pakistani',
    tags: ['halal', 'fish', 'gluten'],
    groceries: [
      { name: 'Rohu / White Fish Fillets', category: 'protein', quantity: '1 kg', costPkr: 1400 },
      { name: 'Seasonal Vegetables (Mix Sabzi)', category: 'vegetables', quantity: '1.5 kg', costPkr: 280 },
    ],
  },
  {
    slot: 'dinner',
    foodName: 'Lean Beef Keema with Peas, 2 Chapati & Cucumber Salad',
    portionSize: '150g lean keema, 2 chapati, salad',
    calories: 560,
    proteinG: 41,
    carbsG: 56,
    fatG: 17,
    prepInstructions: 'Brown 90% lean beef mince with ginger, garlic, and peas in minimal oil; serve with dry chapatis.',
    estimatedCostPkr: 340,
    cuisine: 'pakistani',
    tags: ['halal', 'beef', 'gluten'],
    groceries: [
      { name: 'Lean Beef Keema', category: 'protein', quantity: '1 kg', costPkr: 1550 },
      { name: 'Green Peas', category: 'vegetables', quantity: '500g', costPkr: 180 },
    ],
  },
  {
    slot: 'dinner',
    foodName: 'Grilled Chicken Breast & Roasted Seasonal Vegetables',
    portionSize: '175g chicken breast, 250g roasted veg, 1 chapati',
    calories: 515,
    proteinG: 57,
    carbsG: 42,
    fatG: 11,
    prepInstructions: 'Roast cauliflower, carrots, and zucchini with 1 tsp olive oil; pair with spiced grilled chicken.',
    estimatedCostPkr: 275,
    cuisine: 'international',
    tags: ['halal', 'chicken', 'gluten'],
    groceries: [
      { name: 'Boneless Chicken Breast', category: 'protein', quantity: '1 kg', costPkr: 1150 },
      { name: 'Seasonal Vegetables', category: 'vegetables', quantity: '1.5 kg', costPkr: 280 },
    ],
  },
  {
    slot: 'dinner',
    foodName: 'Chana Daal Palak (Spinach Lentils) & 2 Whole Wheat Roti',
    portionSize: '1.5 cups daal palak, 2 rotis',
    calories: 540,
    proteinG: 26,
    carbsG: 86,
    fatG: 9,
    prepInstructions: 'Simmer chana daal with chopped fresh spinach and cumin; serve hot with whole wheat rotis.',
    estimatedCostPkr: 140,
    cuisine: 'pakistani',
    tags: ['halal', 'vegetarian', 'vegan', 'gluten'],
    groceries: [
      { name: 'Chana Daal', category: 'protein', quantity: '1 kg', costPkr: 320 },
      { name: 'Fresh Spinach (Palak)', category: 'vegetables', quantity: '1 kg', costPkr: 120 },
    ],
  },

  // Snacks
  {
    slot: 'snacks',
    foodName: 'Dahi Bowl with Dates & Almonds',
    portionSize: '200g dahi, 3 dates, 10 almonds',
    calories: 270,
    proteinG: 11,
    carbsG: 30,
    fatG: 12,
    prepInstructions: 'Top chilled plain dahi with chopped dates and soaked almonds.',
    estimatedCostPkr: 145,
    cuisine: 'pakistani',
    tags: ['halal', 'vegetarian', 'dairy', 'nut'],
    groceries: [
      { name: 'Dates (Khajoor)', category: 'fruits', quantity: '500g', costPkr: 450 },
      { name: 'Almonds (Badam)', category: 'other', quantity: '250g', costPkr: 750 },
    ],
  },
  {
    slot: 'snacks',
    foodName: 'Banana + Roasted Chana / Peanut Butter Toast',
    portionSize: '1 banana, 1 slice whole wheat toast, 1 tbsp peanut butter',
    calories: 270,
    proteinG: 8,
    carbsG: 42,
    fatG: 9,
    prepInstructions: 'Toast whole-wheat bread, spread natural peanut butter, and top with sliced banana.',
    estimatedCostPkr: 85,
    cuisine: 'international',
    tags: ['halal', 'vegetarian', 'vegan', 'nut', 'gluten'],
    groceries: [
      { name: 'Natural Peanut Butter', category: 'other', quantity: '340g jar', costPkr: 780 },
      { name: 'Bananas', category: 'fruits', quantity: '1 dozen', costPkr: 240 },
    ],
  },
  {
    slot: 'snacks',
    foodName: '2 Boiled Egg Whites + 1 Apple',
    portionSize: '3 egg whites, 1 medium apple',
    calories: 148,
    proteinG: 11.5,
    carbsG: 25.5,
    fatG: 0.4,
    prepInstructions: 'Light high-volume snack for fat loss days.',
    estimatedCostPkr: 110,
    cuisine: 'international',
    tags: ['halal', 'vegetarian', 'egg'],
    groceries: [
      { name: 'Apples', category: 'fruits', quantity: '1 kg', costPkr: 320 },
    ],
  },
  {
    slot: 'snacks',
    foodName: 'Roasted Kala Chana & Fresh Apple',
    portionSize: '40g roasted chana, 1 apple',
    calories: 235,
    proteinG: 9,
    carbsG: 44,
    fatG: 3,
    prepInstructions: 'Pair crunchy roasted chickpeas with sliced fresh apple.',
    estimatedCostPkr: 95,
    cuisine: 'pakistani',
    tags: ['halal', 'vegetarian', 'vegan'],
    groceries: [
      { name: 'Roasted Chana', category: 'protein', quantity: '500g', costPkr: 280 },
      { name: 'Apples', category: 'fruits', quantity: '1 kg', costPkr: 320 },
    ],
  },
];

function isTemplateAllowed(
  tpl: MealTemplate,
  diet: DietaryPreference,
  allergies: string[],
  disliked: string[]
): boolean {
  if (diet === 'vegetarian' && (tpl.tags.includes('chicken') || tpl.tags.includes('beef') || tpl.tags.includes('fish'))) {
    return false;
  }
  if (
    diet === 'vegan' &&
    (tpl.tags.includes('chicken') ||
      tpl.tags.includes('beef') ||
      tpl.tags.includes('fish') ||
      tpl.tags.includes('egg') ||
      tpl.tags.includes('dairy'))
  ) {
    return false;
  }

  const lowerAllergies = allergies.map((a) => a.toLowerCase().trim()).filter(Boolean);
  const lowerDisliked = disliked.map((d) => d.toLowerCase().trim()).filter(Boolean);
  const combinedText = `${tpl.foodName} ${tpl.tags.join(' ')}`.toLowerCase();

  for (const allergy of lowerAllergies) {
    if (
      (allergy.includes('nut') || allergy.includes('almond') || allergy.includes('peanut')) &&
      (tpl.tags.includes('nut') || /almond|peanut|walnut|cashew|pistachio/.test(combinedText))
    ) {
      return false;
    }
    if (allergy.includes('dairy') && tpl.tags.includes('dairy')) return false;
    if (allergy.includes('egg') && tpl.tags.includes('egg')) return false;
    if (allergy.includes('gluten') && tpl.tags.includes('gluten')) return false;
    if (allergy.includes('fish') && tpl.tags.includes('fish')) return false;
    if (combinedText.includes(allergy)) return false;
  }

  for (const dislike of lowerDisliked) {
    if (combinedText.includes(dislike)) return false;
  }

  return true;
}

function scaleTemplate(tpl: MealTemplate, scale: number) {
  const factor = Math.max(0.7, Math.min(1.45, scale));
  return {
    foodName: tpl.foodName,
    portionSize: factor === 1 ? tpl.portionSize : `${tpl.portionSize} (×${factor.toFixed(2)})`,
    calories: Math.round(tpl.calories * factor),
    proteinG: Math.round(tpl.proteinG * factor),
    carbsG: Math.round(tpl.carbsG * factor),
    fatG: Math.round(tpl.fatG * factor),
    prepInstructions: tpl.prepInstructions,
    estimatedCostPkr: Math.round(tpl.estimatedCostPkr * factor),
  };
}

export function generateWeeklyDietPlan(
  profile: UserProfile,
  targetCalories: number,
  options: { pakistaniMode: boolean; budgetPkr?: number }
): DietPlanMeal[] {
  const slots: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snacks'];
  const result: DietPlanMeal[] = [];

  for (let day = 1; day <= 7; day++) {
    const dayCandidates: Record<MealSlot, MealTemplate[]> = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
    };

    for (const slot of slots) {
      const safePool = MEAL_TEMPLATES.filter(
        (t) =>
          t.slot === slot &&
          isTemplateAllowed(t, profile.dietaryPreference, profile.allergies, profile.dislikedFoods)
      );

      let pool = safePool;
      if (options.pakistaniMode) {
        const pkOnly = pool.filter((t) => t.cuisine === 'pakistani');
        if (pkOnly.length > 0) pool = pkOnly;
      }
      if (options.budgetPkr && options.budgetPkr > 0) {
        const maxPerMeal = options.budgetPkr * 0.42;
        const budgetPool = pool.filter((t) => t.estimatedCostPkr <= maxPerMeal);
        if (budgetPool.length > 0) pool = budgetPool;
      }

      dayCandidates[slot] = pool.length > 0 ? pool : safePool;
    }

    // Pick initial template for each slot rotated by day
    const chosen = slots.map((slot, idx) => {
      const pool = dayCandidates[slot];
      return pool[(day + idx) % pool.length];
    });

    const baseTotal = chosen.reduce((acc, item) => acc + item.calories, 0) || 1900;
    const scale = targetCalories / baseTotal;

    slots.forEach((slot, idx) => {
      const primary = chosen[idx];
      const pool = dayCandidates[slot];
      const scaled = scaleTemplate(primary, scale);
      const alternatives = pool
        .filter((alt) => alt.foodName !== primary.foodName)
        .slice(0, 2)
        .map((alt) => scaleTemplate(alt, scale));

      result.push({
        id: `meal-d${day}-${slot}`,
        dayOfWeek: day,
        mealSlot: slot,
        ...scaled,
        alternatives,
      });
    });
  }

  return result;
}

export function extractGroceryListFromPlan(meals: DietPlanMeal[]): GroceryItem[] {
  const map = new Map<string, GroceryItem>();

  for (const meal of meals) {
    const template = MEAL_TEMPLATES.find((t) => meal.foodName.startsWith(t.foodName));
    if (!template) continue;
    for (const g of template.groceries) {
      if (!map.has(g.name)) {
        map.set(g.name, {
          id: `groc-${g.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          name: g.name,
          category: g.category,
          quantity: g.quantity,
          estimatedCostPkr: g.costPkr,
          purchased: false,
        });
      }
    }
  }

  return Array.from(map.values());
}
