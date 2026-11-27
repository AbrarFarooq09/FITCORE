import type {
  ActivityLevel,
  BiologicalSex,
  BodyAnalysisResult,
  CurrencyCode,
  FitnessObjective,
} from '../types/fitness';

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, { factor: number; label: string; description: string }> = {
  sedentary: {
    factor: 1.2,
    label: 'Sedentary',
    description: 'Desk-based work with minimal structured exercise.',
  },
  lightly_active: {
    factor: 1.375,
    label: 'Lightly Active',
    description: 'Light daily movement or 1–3 moderate sessions weekly.',
  },
  moderately_active: {
    factor: 1.55,
    label: 'Moderately Active',
    description: 'Structured training 3–5 days per week.',
  },
  very_active: {
    factor: 1.725,
    label: 'Very Active',
    description: 'Hard exercise 6–7 days weekly or physically demanding job.',
  },
  extremely_active: {
    factor: 1.9,
    label: 'Extremely Active',
    description: 'Twice-daily training or heavy physical labor plus workouts.',
  },
};

export function calculateBmi(weightKg: number, heightCm: number): {
  bmi: number;
  category: BodyAnalysisResult['bmiCategory'];
} {
  if (weightKg <= 0 || heightCm <= 0) {
    throw new Error('Weight and height must be positive numbers.');
  }
  const heightM = heightCm / 100;
  const rawBmi = weightKg / (heightM * heightM);
  const bmi = Math.round(rawBmi * 10) / 10;

  let category: BodyAnalysisResult['bmiCategory'] = 'Normal Weight';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi < 25) category = 'Normal Weight';
  else if (bmi < 30) category = 'Overweight';
  else if (bmi < 35) category = 'Obesity Class I';
  else category = 'Obesity Class II+';

  return { bmi, category };
}

/**
 * Mifflin-St Jeor Equation:
 * Male:   10 * weight(kg) + 6.25 * height(cm) - 5 * age + 5
 * Female: 10 * weight(kg) + 6.25 * height(cm) - 5 * age - 161
 */
export function calculateMifflinStJeorBmr(
  weightKg: number,
  heightCm: number,
  ageYears: number,
  sex: BiologicalSex
): number {
  if (weightKg <= 0 || heightCm <= 0 || ageYears <= 0) {
    throw new Error('Weight, height, and age must be positive numbers.');
  }
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears;
  const constant = sex === 'male' ? 5 : -161;
  return Math.round(base + constant);
}

export function calculateTdee(bmrKcal: number, activityLevel: ActivityLevel): {
  tdeeKcal: number;
  multiplier: number;
} {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel]?.factor ?? 1.55;
  return {
    tdeeKcal: Math.round(bmrKcal * multiplier),
    multiplier,
  };
}

export interface TargetCalculationParams {
  weightKg: number;
  targetWeightKg: number;
  heightCm: number;
  age: number;
  biologicalSex: BiologicalSex;
  activityLevel: ActivityLevel;
  objective: FitnessObjective;
  customCaloriesOverride?: number;
  customProteinGrams?: number;
}

/**
 * Deterministic nutrition & body analysis calculation engine.
 * Ensures macro calories reconcile exactly with the target calorie budget.
 */
export function calculateBodyAnalysis(params: TargetCalculationParams): BodyAnalysisResult {
  const { bmi, category: bmiCategory } = calculateBmi(params.weightKg, params.heightCm);
  const bmrKcal = calculateMifflinStJeorBmr(
    params.weightKg,
    params.heightCm,
    params.age,
    params.biologicalSex
  );
  const { tdeeKcal, multiplier: activityMultiplier } = calculateTdee(bmrKcal, params.activityLevel);

  const minimumSafeCalories = params.biologicalSex === 'male' ? 1500 : 1200;
  let recommendedDelta = 0;
  let weeklyRateKg = 0;
  let safetyNote: string | undefined;

  switch (params.objective) {
    case 'fat_loss':
      recommendedDelta = -400; // Conservative ~0.36 kg/week deficit
      weeklyRateKg = -0.36;
      break;
    case 'muscle_gain':
      recommendedDelta = 275; // Lean surplus to limit excess fat gain
      weeklyRateKg = 0.25;
      break;
    case 'strength':
      recommendedDelta = 150;
      weeklyRateKg = 0.14;
      break;
    case 'weight_maintenance':
    case 'general_fitness':
    default:
      recommendedDelta = 0;
      weeklyRateKg = 0;
      break;
  }

  let targetCalories = Math.round(tdeeKcal + recommendedDelta);

  if (typeof params.customCaloriesOverride === 'number' && params.customCaloriesOverride > 0) {
    targetCalories = Math.round(params.customCaloriesOverride);
  }

  if (targetCalories < minimumSafeCalories) {
    targetCalories = minimumSafeCalories;
    safetyNote = `Adjusted to conservative floor (${minimumSafeCalories} kcal/day) to avoid overly aggressive restriction.`;
  }

  // Evidence-informed protein range: 1.6 - 2.0 g/kg body weight
  const proteinPerKg =
    params.objective === 'fat_loss'
      ? 1.9
      : params.objective === 'muscle_gain' || params.objective === 'strength'
      ? 1.8
      : 1.6;

  let proteinGrams =
    typeof params.customProteinGrams === 'number' && params.customProteinGrams > 0
      ? Math.round(params.customProteinGrams)
      : Math.round(params.weightKg * proteinPerKg);

  // Ensure protein does not exceed 45% of total calories
  const maxProteinGrams = Math.floor((targetCalories * 0.45) / 4);
  if (proteinGrams > maxProteinGrams) {
    proteinGrams = maxProteinGrams;
  }

  // Fat: ~28% of calories (minimum 0.6 g/kg for hormonal support, capped cleanly)
  const targetFatCalories = Math.max(
    Math.round(targetCalories * 0.27),
    Math.round(params.weightKg * 0.6 * 9)
  );
  let fatGrams = Math.round(targetFatCalories / 9);

  // Remaining calories allocated to carbohydrates
  let remainingForCarbs = targetCalories - proteinGrams * 4 - fatGrams * 9;
  if (remainingForCarbs < 160) {
    // Rebalance fat down slightly if calories are tight so carbs remain >= 40g
    fatGrams = Math.max(25, Math.floor((targetCalories - proteinGrams * 4 - 160) / 9));
    remainingForCarbs = targetCalories - proteinGrams * 4 - fatGrams * 9;
  }

  const carbsGrams = Math.max(0, Math.round(remainingForCarbs / 4));
  const reconciledMacroCalories = proteinGrams * 4 + carbsGrams * 4 + fatGrams * 9;

  // Adjust targetCalories by up to +/- 3 kcal rounding difference so macros and total match 1:1
  const exactTargetCalories = reconciledMacroCalories;

  const fiberGrams = Math.max(24, Math.round((exactTargetCalories / 1000) * 14));
  const waterMl = Math.round(params.weightKg * 35);

  let estimatedWeeksToGoal: number | null = null;
  const weightDiff = params.targetWeightKg - params.weightKg;
  if (Math.abs(weightDiff) >= 0.5 && Math.abs(weeklyRateKg) > 0.05) {
    const alignedDirection =
      (weightDiff < 0 && weeklyRateKg < 0) || (weightDiff > 0 && weeklyRateKg > 0);
    if (alignedDirection) {
      estimatedWeeksToGoal = Math.ceil(Math.abs(weightDiff) / Math.abs(weeklyRateKg));
    }
  }

  return {
    bmi,
    bmiCategory,
    bmrKcal,
    activityMultiplier,
    tdeeKcal,
    targetCalories: exactTargetCalories,
    weeklyRateKg,
    estimatedWeeksToGoal,
    proteinGrams,
    carbsGrams,
    fatGrams,
    fiberGrams,
    waterMl,
    reconciledMacroCalories,
    safetyNote,
  };
}

export function kgToLb(kg: number): number {
  return Math.round(kg * 2.20462 * 10) / 10;
}

export function lbToKg(lb: number): number {
  return Math.round((lb / 2.20462) * 10) / 10;
}

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return { feet, inches };
}

export function feetInchesToCm(feet: number, inches: number): number {
  return Math.round((feet * 12 + inches) * 2.54 * 10) / 10;
}

const PKR_EXCHANGE_APPROX: Record<CurrencyCode, { rate: number; symbol: string }> = {
  PKR: { rate: 1, symbol: 'PKR ' },
  USD: { rate: 1 / 278, symbol: '$' },
  GBP: { rate: 1 / 352, symbol: '£' },
  EUR: { rate: 1 / 302, symbol: '€' },
  AED: { rate: 1 / 75.7, symbol: 'AED ' },
};

export function formatCurrencyFromPkr(amountPkr: number, currency: CurrencyCode): string {
  const info = PKR_EXCHANGE_APPROX[currency] || PKR_EXCHANGE_APPROX.PKR;
  const converted = amountPkr * info.rate;
  if (currency === 'PKR') {
    return `${info.symbol}${Math.round(converted).toLocaleString()}`;
  }
  return `${info.symbol}${converted.toFixed(2)}`;
}
