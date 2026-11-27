import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBmi,
  calculateBodyAnalysis,
  calculateMifflinStJeorBmr,
  calculateTdee,
  cmToFeetInches,
  feetInchesToCm,
  kgToLb,
  lbToKg,
} from '../src/lib/calculations.ts';
import { generateWeeklyDietPlan, extractGroceryListFromPlan } from '../src/lib/dietPlanner.ts';
import { generateWorkoutPlan } from '../src/lib/workoutPlanner.ts';
import type { UserProfile } from '../src/types/fitness.ts';

test('calculateBmi computes accurate BMI and adult categories', () => {
  const normal = calculateBmi(70, 175);
  assert.equal(normal.bmi, 22.9);
  assert.equal(normal.category, 'Normal Weight');

  const overweight = calculateBmi(85, 175);
  assert.equal(overweight.bmi, 27.8);
  assert.equal(overweight.category, 'Overweight');
});

test('calculateMifflinStJeorBmr matches sex-specific constants', () => {
  // Male: 10*75 + 6.25*175 - 5*25 + 5 = 750 + 1093.75 - 125 + 5 = 1723.75 -> 1724
  assert.equal(calculateMifflinStJeorBmr(75, 175, 25, 'male'), 1724);
  // Female: 10*60 + 6.25*165 - 5*28 - 161 = 600 + 1031.25 - 140 - 161 = 1330.25 -> 1330
  assert.equal(calculateMifflinStJeorBmr(60, 165, 28, 'female'), 1330);
});

test('calculateTdee applies activity multiplier cleanly', () => {
  const res = calculateTdee(1724, 'moderately_active');
  assert.equal(res.multiplier, 1.55);
  assert.equal(res.tdeeKcal, 2672);
});

test('calculateBodyAnalysis reconciles macro calories 1:1 and enforces safe calorie floor', () => {
  const result = calculateBodyAnalysis({
    weightKg: 76,
    targetWeightKg: 72,
    heightCm: 175,
    age: 26,
    biologicalSex: 'male',
    activityLevel: 'moderately_active',
    objective: 'fat_loss',
  });

  const computedMacroKcal =
    result.proteinGrams * 4 + result.carbsGrams * 4 + result.fatGrams * 9;
  assert.equal(computedMacroKcal, result.targetCalories);
  assert.equal(result.reconciledMacroCalories, result.targetCalories);
  assert.ok(result.estimatedWeeksToGoal !== null && result.estimatedWeeksToGoal > 0);

  // Extreme low override should clamp to safe floor (1200 female)
  const lowClamp = calculateBodyAnalysis({
    weightKg: 52,
    targetWeightKg: 50,
    heightCm: 160,
    age: 24,
    biologicalSex: 'female',
    activityLevel: 'sedentary',
    objective: 'fat_loss',
    customCaloriesOverride: 800,
  });
  assert.ok(lowClamp.targetCalories >= 1200);
  assert.ok(Boolean(lowClamp.safetyNote));
});

test('unit conversions round-trip accurately', () => {
  assert.equal(lbToKg(kgToLb(75)), 75);
  const imp = cmToFeetInches(178);
  assert.equal(imp.feet, 5);
  assert.equal(imp.inches, 10);
  assert.ok(Math.abs(feetInchesToCm(5, 10) - 177.8) < 0.2);
});

test('dietPlanner respects allergies, vegetarian mode, and extracts groceries', () => {
  const sampleProfile: UserProfile = {
    id: 'test',
    email: 'test@example.com',
    fullName: 'Test User',
    age: 25,
    biologicalSex: 'male',
    country: 'Pakistan',
    preferredUnits: 'metric',
    preferredCurrency: 'PKR',
    heightCm: 175,
    currentWeightKg: 74,
    targetWeightKg: 70,
    objective: 'fat_loss',
    experienceLevel: 'beginner',
    activityLevel: 'moderately_active',
    dietaryPreference: 'vegetarian',
    allergies: ['peanut', 'nut'],
    dislikedFoods: [],
    preferredMeals: [],
    dailyFoodBudget: 800,
    workoutDaysPerWeek: 3,
    workoutDurationMins: 45,
    equipmentAvailable: ['Bodyweight', 'Dumbbell'],
    injuriesLimitations: 'lower back sensitivity',
    onboardingCompleted: true,
    notificationPrefs: {
      workoutReminder: true,
      foodReminder: true,
      hydrationReminder: true,
      weeklySummary: true,
    },
    privacyPrefs: {
      privateProgressPhotos: true,
      shareAnalyticsWithCoach: true,
    },
  };

  const plan = generateWeeklyDietPlan(sampleProfile, 2000, { pakistaniMode: true, budgetPkr: 800 });
  assert.equal(plan.length, 28); // 7 days × 4 meal slots
  for (const meal of plan) {
    assert.ok(!meal.foodName.toLowerCase().includes('chicken'));
    assert.ok(!meal.foodName.toLowerCase().includes('beef'));
    assert.ok(!meal.foodName.toLowerCase().includes('peanut'));
    assert.ok(!meal.foodName.toLowerCase().includes('almond'));
  }

  const groceries = extractGroceryListFromPlan(plan);
  assert.ok(groceries.length > 0);
});

test('workoutPlanner filters exercises conflicting with reported injuries', () => {
  const plan = generateWorkoutPlan({
    splitType: 'full_body',
    goal: 'general_fitness',
    difficulty: 'beginner',
    equipmentAvailable: ['Bodyweight', 'Dumbbell', 'Barbell'],
    injuriesLimitations: 'lower back and knee',
  });

  assert.equal(plan.days.length, 3);
  const allNames = plan.days.flatMap((d) => d.exercises.map((e) => e.exerciseName));
  assert.ok(!allNames.includes('Barbell Back Squat'));
  assert.ok(!allNames.includes('Romanian Deadlift (RDL)'));
  assert.ok(!allNames.includes('Bent-Over Barbell Row'));
});
