export type BiologicalSex = 'male' | 'female';
export type UnitSystem = 'metric' | 'imperial';
export type CurrencyCode = 'PKR' | 'USD' | 'GBP' | 'EUR' | 'AED';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type ActivityLevel =
  | 'sedentary'
  | 'lightly_active'
  | 'moderately_active'
  | 'very_active'
  | 'extremely_active';
export type FitnessObjective =
  | 'muscle_gain'
  | 'fat_loss'
  | 'weight_maintenance'
  | 'strength'
  | 'general_fitness';
export type DietaryPreference =
  | 'no_restrictions'
  | 'halal'
  | 'vegetarian'
  | 'vegan'
  | 'other';
export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export interface NotificationPrefs {
  workoutReminder: boolean;
  foodReminder: boolean;
  hydrationReminder: boolean;
  weeklySummary: boolean;
}

export interface PrivacyPrefs {
  privateProgressPhotos: boolean;
  shareAnalyticsWithCoach: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  age: number;
  biologicalSex: BiologicalSex;
  country: string;
  preferredUnits: UnitSystem;
  preferredCurrency: CurrencyCode;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  waistCm?: number;
  objective: FitnessObjective;
  experienceLevel: ExperienceLevel;
  activityLevel: ActivityLevel;
  dietaryPreference: DietaryPreference;
  allergies: string[];
  dislikedFoods: string[];
  preferredMeals: string[];
  dailyFoodBudget?: number;
  workoutDaysPerWeek: number;
  workoutDurationMins: number;
  equipmentAvailable: string[];
  injuriesLimitations: string;
  onboardingCompleted: boolean;
  notificationPrefs: NotificationPrefs;
  privacyPrefs: PrivacyPrefs;
  customCaloriesOverride?: number;
  customProteinGrams?: number;
}

export interface BodyAnalysisResult {
  bmi: number;
  bmiCategory: 'Underweight' | 'Normal Weight' | 'Overweight' | 'Obesity Class I' | 'Obesity Class II+';
  bmrKcal: number;
  activityMultiplier: number;
  tdeeKcal: number;
  targetCalories: number;
  weeklyRateKg: number;
  estimatedWeeksToGoal: number | null;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  waterMl: number;
  reconciledMacroCalories: number;
  safetyNote?: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: 'protein' | 'grains' | 'dairy' | 'vegetables' | 'fruits' | 'mixed_meal' | 'fats';
  cuisine: 'pakistani' | 'international';
  servingLabel: string;
  servingGrams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  preparationMethod: string;
  dataSource: string;
  isVerified: boolean;
  isHalal: boolean;
  estimatedCostPkr?: number;
  isUserCustom?: boolean;
}

export interface FoodDiaryEntry {
  id: string;
  entryDate: string; // YYYY-MM-DD
  mealSlot: MealSlot;
  foodName: string;
  servingLabel: string;
  quantity: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sourceType: 'reference' | 'custom' | 'ai_scan_confirmed';
}

export interface DietPlanMeal {
  id: string;
  dayOfWeek: number; // 1..7
  mealSlot: MealSlot;
  foodName: string;
  portionSize: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  prepInstructions: string;
  estimatedCostPkr: number;
  alternatives: Array<{
    foodName: string;
    portionSize: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    prepInstructions: string;
    estimatedCostPkr: number;
  }>;
}

export interface Exercise {
  id: string;
  name: string;
  targetMuscle: 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core' | 'Conditioning';
  equipment: 'Barbell' | 'Dumbbell' | 'Machine' | 'Cable' | 'Bodyweight' | 'Kettlebell';
  difficulty: ExperienceLevel;
  instructions: string;
  contraindications: string[];
  defaultSets: number;
  defaultReps: string;
  restSeconds: number;
  demoSearchUrl?: string;
}

export interface PlannedExercise {
  id: string;
  exerciseName: string;
  targetMuscle: string;
  equipment: string;
  sets: number;
  reps: string;
  restSeconds: number;
  instructions: string;
}

export interface WorkoutDayPlan {
  id: string;
  dayLabel: string;
  focus: string;
  exercises: PlannedExercise[];
}

export interface WorkoutPlan {
  id: string;
  title: string;
  splitType: string;
  goal: FitnessObjective;
  difficulty: ExperienceLevel;
  days: WorkoutDayPlan[];
  createdAt: string;
}

export interface WorkoutSetLog {
  id: string;
  exerciseName: string;
  setNumber: number;
  targetReps: number;
  completedReps: number;
  weightKg: number;
  completed: boolean;
}

export interface WorkoutSessionLog {
  id: string;
  sessionDate: string;
  title: string;
  durationMins: number;
  completed: boolean;
  notes: string;
  sets: WorkoutSetLog[];
}

export interface BodyMetricEntry {
  id: string;
  recordedOn: string;
  weightKg: number;
  waistCm?: number;
  chestCm?: number;
  armsCm?: number;
  thighsCm?: number;
  hipsCm?: number;
  bodyFatPct?: number;
  bodyFatMethod?: string;
  notes?: string;
}

export interface ProgressPhotoEntry {
  id: string;
  takenOn: string;
  angle: 'front' | 'side' | 'back';
  storagePath: string;
  previewUrl?: string; // signed private URL or local object URL in sandbox
  weightKg?: number;
  notes?: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  category: 'protein' | 'vegetables' | 'fruits' | 'dairy' | 'grains' | 'other';
  quantity: string;
  estimatedCostPkr: number;
  purchased: boolean;
}

export interface HydrationLog {
  id: string;
  logDate: string;
  amountMl: number;
}

export interface SleepRecoveryLog {
  id: string;
  logDate: string;
  durationHours: number;
  sleepQuality: number;
  energyLevel: number;
  sorenessLevel: number;
  isRestDay: boolean;
}

export interface AppNotification {
  id: string;
  type: 'workout' | 'nutrition' | 'hydration' | 'progress' | 'grocery';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
