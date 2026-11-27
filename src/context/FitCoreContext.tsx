import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { calculateBodyAnalysis } from '../lib/calculations';
import { generateWeeklyDietPlan, extractGroceryListFromPlan } from '../lib/dietPlanner';
import { generateWorkoutPlan, type SplitType } from '../lib/workoutPlanner';
import type {
  AppNotification,
  BodyAnalysisResult,
  BodyMetricEntry,
  DietPlanMeal,
  FoodDiaryEntry,
  FoodItem,
  GroceryItem,
  HydrationLog,
  MealSlot,
  ProgressPhotoEntry,
  SleepRecoveryLog,
  UserProfile,
  WorkoutPlan,
  WorkoutSessionLog,
} from '../types/fitness';

export type AuthMode = 'unauthenticated' | 'supabase' | 'sandbox';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

const DEFAULT_PROFILE: UserProfile = {
  id: 'sandbox-user',
  email: '',
  fullName: '',
  age: 26,
  biologicalSex: 'male',
  country: 'Pakistan',
  preferredUnits: 'metric',
  preferredCurrency: 'PKR',
  heightCm: 175,
  currentWeightKg: 76,
  targetWeightKg: 72,
  waistCm: 84,
  objective: 'fat_loss',
  experienceLevel: 'intermediate',
  activityLevel: 'moderately_active',
  dietaryPreference: 'halal',
  allergies: [],
  dislikedFoods: [],
  preferredMeals: ['Eggs', 'Chicken', 'Daal', 'Roti', 'Dahi'],
  dailyFoodBudget: 850,
  workoutDaysPerWeek: 4,
  workoutDurationMins: 50,
  equipmentAvailable: ['Bodyweight', 'Dumbbell', 'Barbell', 'Cable', 'Machine'],
  injuriesLimitations: '',
  onboardingCompleted: false,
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

interface FitCoreContextValue {
  isSupabaseConfigured: boolean;
  authMode: AuthMode;
  authLoading: boolean;
  dataLoading: boolean;
  user: User | null;
  session: Session | null;
  accessToken: string | null;
  profile: UserProfile;
  analysis: BodyAnalysisResult;
  customFoods: FoodItem[];
  favoriteFoodIds: string[];
  diaryEntries: FoodDiaryEntry[];
  dietPlan: DietPlanMeal[];
  pakistaniMode: boolean;
  setPakistaniMode: (val: boolean) => void;
  workoutPlans: WorkoutPlan[];
  workoutSessions: WorkoutSessionLog[];
  bodyMetrics: BodyMetricEntry[];
  progressPhotos: ProgressPhotoEntry[];
  groceryItems: GroceryItem[];
  hydrationLogs: HydrationLog[];
  sleepLogs: SleepRecoveryLog[];
  notifications: AppNotification[];
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;
  enterSandboxMode: (name?: string) => void;
  exitSession: () => Promise<void>;
  signInWithSupabase: (email: string, password: string) => Promise<{ error?: string }>;
  registerWithSupabase: (email: string, password: string, fullName: string) => Promise<{ error?: string; needsEmailVerification?: boolean }>;
  sendPasswordReset: (email: string) => Promise<{ error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ error?: string }>;
  saveProfile: (updates: Partial<UserProfile>) => Promise<void>;
  completeOnboarding: (updates: Partial<UserProfile>) => Promise<void>;
  addCustomFood: (food: Omit<FoodItem, 'id' | 'isVerified' | 'dataSource' | 'isUserCustom'>) => Promise<void>;
  toggleFavoriteFood: (foodId: string) => Promise<void>;
  addDiaryEntry: (entry: Omit<FoodDiaryEntry, 'id'>) => Promise<void>;
  updateDiaryEntryQuantity: (id: string, quantity: number) => Promise<void>;
  deleteDiaryEntry: (id: string) => Promise<void>;
  regenerateDietPlan: (opts?: { pakistaniMode?: boolean; budgetPkr?: number }) => Promise<void>;
  swapDietMeal: (mealId: string, alternativeIdx: number) => void;
  regenerateSingleDietMeal: (mealId: string) => void;
  syncGroceryFromDietPlan: () => Promise<void>;
  toggleGroceryPurchased: (id: string) => Promise<void>;
  addCustomGroceryItem: (item: Omit<GroceryItem, 'id' | 'purchased'>) => Promise<void>;
  deleteGroceryItem: (id: string) => Promise<void>;
  createWorkoutPlanFromSplit: (splitType: SplitType) => Promise<WorkoutPlan>;
  addCustomWorkoutPlan: (plan: Omit<WorkoutPlan, 'id' | 'createdAt'>) => Promise<WorkoutPlan>;
  logWorkoutSession: (session: Omit<WorkoutSessionLog, 'id'>) => Promise<void>;
  addBodyMetric: (entry: Omit<BodyMetricEntry, 'id'>) => Promise<void>;
  uploadProgressPhoto: (file: File, angle: ProgressPhotoEntry['angle'], takenOn: string, weightKg?: number, notes?: string) => Promise<void>;
  deleteProgressPhoto: (id: string) => Promise<void>;
  logHydration: (amountMl: number, logDate?: string) => Promise<void>;
  logSleepRecovery: (entry: Omit<SleepRecoveryLog, 'id'>) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  exportAllUserDataJson: () => void;
  deleteAccount: () => Promise<{ error?: string }>;
  getAiRequestHeaders: () => Record<string, string>;
}

const FitCoreContext = createContext<FitCoreContextValue | null>(null);

export const FitCoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authMode, setAuthMode] = useState<AuthMode>('unauthenticated');
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [customFoods, setCustomFoods] = useState<FoodItem[]>([]);
  const [favoriteFoodIds, setFavoriteFoodIds] = useState<string[]>([]);
  const [diaryEntries, setDiaryEntries] = useState<FoodDiaryEntry[]>([]);
  const [dietPlan, setDietPlan] = useState<DietPlanMeal[]>([]);
  const [pakistaniMode, setPakistaniMode] = useState<boolean>(true);
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [workoutSessions, setWorkoutSessions] = useState<WorkoutSessionLog[]>([]);
  const [bodyMetrics, setBodyMetrics] = useState<BodyMetricEntry[]>([]);
  const [progressPhotos, setProgressPhotos] = useState<ProgressPhotoEntry[]>([]);
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([]);
  const [hydrationLogs, setHydrationLogs] = useState<HydrationLog[]>([]);
  const [sleepLogs, setSleepLogs] = useState<SleepRecoveryLog[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: ToastMessage['type'], text: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const analysis = useMemo<BodyAnalysisResult>(() => {
    return calculateBodyAnalysis({
      weightKg: profile.currentWeightKg,
      targetWeightKg: profile.targetWeightKg,
      heightCm: profile.heightCm,
      age: profile.age,
      biologicalSex: profile.biologicalSex,
      activityLevel: profile.activityLevel,
      objective: profile.objective,
      customCaloriesOverride: profile.customCaloriesOverride,
      customProteinGrams: profile.customProteinGrams,
    });
  }, [profile]);

  const loadSupabaseUserData = useCallback(async (sbUser: User) => {
    if (!supabase) return;
    setDataLoading(true);
    try {
      const [
        profRes,
        goalRes,
        metricsRes,
        customFoodRes,
        diaryRes,
        workoutPlanRes,
        workoutSessRes,
        hydrationRes,
        sleepRes,
        notifRes,
        favRes,
        groceryRes,
        photosRes,
      ] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', sbUser.id).maybeSingle(),
        supabase.from('fitness_goals').select('*').eq('user_id', sbUser.id).eq('is_active', true).maybeSingle(),
        supabase.from('body_metrics').select('*').eq('user_id', sbUser.id).order('recorded_on', { ascending: false }),
        supabase.from('custom_foods').select('*').eq('user_id', sbUser.id),
        supabase.from('food_diary_entries').select('*').eq('user_id', sbUser.id).order('created_at', { ascending: false }),
        supabase.from('workout_plans').select('*').eq('user_id', sbUser.id).order('created_at', { ascending: false }),
        supabase.from('workout_sessions').select('*, workout_sets(*)').eq('user_id', sbUser.id).order('session_date', { ascending: false }),
        supabase.from('hydration_logs').select('*').eq('user_id', sbUser.id).order('log_date', { ascending: false }),
        supabase.from('sleep_logs').select('*').eq('user_id', sbUser.id).order('log_date', { ascending: false }),
        supabase.from('notifications').select('*').eq('user_id', sbUser.id).order('created_at', { ascending: false }),
        supabase.from('saved_favorites').select('*').eq('user_id', sbUser.id).eq('item_type', 'food'),
        supabase.from('grocery_items').select('*').eq('user_id', sbUser.id),
        supabase.from('progress_photos').select('*').eq('user_id', sbUser.id).order('taken_on', { ascending: false }),
      ]);

      const latestMetric = metricsRes.data?.[0];
      const p = profRes.data;
      const g = goalRes.data;

      if (p) {
        setProfile({
          id: sbUser.id,
          email: sbUser.email || '',
          fullName: p.full_name || '',
          age: p.age || 26,
          biologicalSex: p.biological_sex || 'male',
          country: p.country || 'Pakistan',
          preferredUnits: p.preferred_units || 'metric',
          preferredCurrency: p.preferred_currency || 'PKR',
          heightCm: Number(latestMetric?.height_cm || 175),
          currentWeightKg: Number(latestMetric?.weight_kg || 75),
          targetWeightKg: Number(g?.target_weight_kg || latestMetric?.weight_kg || 72),
          waistCm: latestMetric?.waist_cm ? Number(latestMetric.waist_cm) : undefined,
          objective: g?.objective || 'fat_loss',
          experienceLevel: p.experience_level || 'beginner',
          activityLevel: p.activity_level || 'moderately_active',
          dietaryPreference: p.dietary_preference || 'halal',
          allergies: p.allergies || [],
          dislikedFoods: p.disliked_foods || [],
          preferredMeals: p.preferred_meals || [],
          dailyFoodBudget: p.daily_food_budget ? Number(p.daily_food_budget) : undefined,
          workoutDaysPerWeek: p.workout_days_per_week || 4,
          workoutDurationMins: p.workout_duration_mins || 45,
          equipmentAvailable: p.equipment_available || ['Bodyweight', 'Dumbbell', 'Barbell'],
          injuriesLimitations: p.injuries_limitations || '',
          onboardingCompleted: Boolean(p.onboarding_completed),
          notificationPrefs: p.notification_prefs || DEFAULT_PROFILE.notificationPrefs,
          privacyPrefs: p.privacy_prefs || DEFAULT_PROFILE.privacyPrefs,
        });
      } else {
        setProfile({
          ...DEFAULT_PROFILE,
          id: sbUser.id,
          email: sbUser.email || '',
          fullName: (sbUser.user_metadata?.full_name as string) || '',
        });
      }

      if (metricsRes.data) {
        setBodyMetrics(
          metricsRes.data.map((m) => ({
            id: m.id,
            recordedOn: m.recorded_on,
            weightKg: Number(m.weight_kg),
            waistCm: m.waist_cm ? Number(m.waist_cm) : undefined,
            chestCm: m.chest_cm ? Number(m.chest_cm) : undefined,
            armsCm: m.arms_cm ? Number(m.arms_cm) : undefined,
            thighsCm: m.thighs_cm ? Number(m.thighs_cm) : undefined,
            hipsCm: m.hips_cm ? Number(m.hips_cm) : undefined,
            bodyFatPct: m.body_fat_pct ? Number(m.body_fat_pct) : undefined,
            bodyFatMethod: m.body_fat_method || undefined,
            notes: m.notes || undefined,
          }))
        );
      }

      if (customFoodRes.data) {
        setCustomFoods(
          customFoodRes.data.map((cf) => ({
            id: cf.id,
            name: cf.name,
            category: 'mixed_meal',
            cuisine: 'international',
            servingLabel: cf.serving_label,
            servingGrams: Number(cf.serving_grams),
            calories: Number(cf.calories),
            proteinG: Number(cf.protein_g),
            carbsG: Number(cf.carbs_g),
            fatG: Number(cf.fat_g),
            fiberG: Number(cf.fiber_g || 0),
            preparationMethod: cf.preparation_method || 'User defined',
            dataSource: 'User Estimate',
            isVerified: false,
            isHalal: true,
            isUserCustom: true,
          }))
        );
      }

      if (diaryRes.data) {
        setDiaryEntries(
          diaryRes.data.map((d) => ({
            id: d.id,
            entryDate: d.entry_date,
            mealSlot: d.meal_slot as MealSlot,
            foodName: d.food_name,
            servingLabel: d.serving_label,
            quantity: Number(d.quantity),
            calories: Number(d.calories),
            proteinG: Number(d.protein_g),
            carbsG: Number(d.carbs_g),
            fatG: Number(d.fat_g),
            fiberG: Number(d.fiber_g || 0),
            sourceType: d.source_type,
          }))
        );
      }

      if (workoutPlanRes.data) {
        setWorkoutPlans(
          workoutPlanRes.data.map((wp) => ({
            id: wp.id,
            title: wp.title,
            splitType: wp.split_type,
            goal: wp.goal,
            difficulty: wp.difficulty,
            days: wp.days_json || [],
            createdAt: wp.created_at,
          }))
        );
      }

      if (workoutSessRes.data) {
        setWorkoutSessions(
          workoutSessRes.data.map((ws) => ({
            id: ws.id,
            sessionDate: ws.session_date,
            title: ws.title,
            durationMins: ws.duration_mins || 0,
            completed: Boolean(ws.completed),
            notes: ws.notes || '',
            sets: Array.isArray(ws.workout_sets)
              ? ws.workout_sets.map((s: Record<string, unknown>) => ({
                  id: String(s.id),
                  exerciseName: String(s.exercise_name),
                  setNumber: Number(s.set_number),
                  targetReps: Number(s.target_reps),
                  completedReps: Number(s.completed_reps || 0),
                  weightKg: Number(s.weight_kg || 0),
                  completed: Boolean(s.completed),
                }))
              : [],
          }))
        );
      }

      if (hydrationRes.data) {
        setHydrationLogs(
          hydrationRes.data.map((h) => ({
            id: h.id,
            logDate: h.log_date,
            amountMl: Number(h.amount_ml),
          }))
        );
      }

      if (sleepRes.data) {
        setSleepLogs(
          sleepRes.data.map((s) => ({
            id: s.id,
            logDate: s.log_date,
            durationHours: Number(s.duration_hours),
            sleepQuality: Number(s.sleep_quality),
            energyLevel: Number(s.energy_level),
            sorenessLevel: Number(s.soreness_level),
            isRestDay: Boolean(s.is_rest_day),
          }))
        );
      }

      if (notifRes.data) {
        setNotifications(
          notifRes.data.map((n) => ({
            id: n.id,
            type: n.type,
            title: n.title,
            message: n.message,
            isRead: Boolean(n.is_read),
            createdAt: n.created_at,
          }))
        );
      }

      if (favRes.data) {
        setFavoriteFoodIds(favRes.data.map((f) => f.item_key));
      }

      if (groceryRes.data) {
        setGroceryItems(
          groceryRes.data.map((gi) => ({
            id: gi.id,
            name: gi.name,
            category: gi.category,
            quantity: gi.quantity,
            estimatedCostPkr: Number(gi.estimated_cost || 0),
            purchased: Boolean(gi.purchased),
          }))
        );
      }

      if (photosRes.data) {
        const mappedPhotos: ProgressPhotoEntry[] = [];
        for (const ph of photosRes.data) {
          const { data: signed } = await supabase.storage
            .from('progress-photos')
            .createSignedUrl(ph.storage_path, 3600);
          mappedPhotos.push({
            id: ph.id,
            takenOn: ph.taken_on,
            angle: ph.angle,
            storagePath: ph.storage_path,
            previewUrl: signed?.signedUrl,
            weightKg: ph.weight_kg ? Number(ph.weight_kg) : undefined,
            notes: ph.notes || undefined,
          });
        }
        setProgressPhotos(mappedPhotos);
      }
    } catch {
      pushToast('error', 'Failed to load some records from Supabase.');
    } finally {
      setDataLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setSession(data.session);
        setUser(data.session.user);
        setAuthMode('supabase');
        loadSupabaseUserData(data.session.user);
      }
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        setAuthMode('supabase');
        loadSupabaseUserData(nextSession.user);
      } else {
        setAuthMode('unauthenticated');
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [loadSupabaseUserData]);

  const enterSandboxMode = useCallback(
    (name?: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setAuthMode('sandbox');
      setUser(null);
      setSession(null);
      const initialProfile: UserProfile = {
        ...DEFAULT_PROFILE,
        fullName: name || 'Preview Athlete',
        email: 'sandbox@fitcore.local',
        onboardingCompleted: false,
      };
      setProfile(initialProfile);
      const computed = calculateBodyAnalysis({
        weightKg: initialProfile.currentWeightKg,
        targetWeightKg: initialProfile.targetWeightKg,
        heightCm: initialProfile.heightCm,
        age: initialProfile.age,
        biologicalSex: initialProfile.biologicalSex,
        activityLevel: initialProfile.activityLevel,
        objective: initialProfile.objective,
      });
      const initialPlan = generateWeeklyDietPlan(initialProfile, computed.targetCalories, {
        pakistaniMode: true,
        budgetPkr: initialProfile.dailyFoodBudget,
      });
      setDietPlan(initialPlan);
      setGroceryItems(extractGroceryListFromPlan(initialPlan));
      setWorkoutPlans([
        generateWorkoutPlan({
          splitType: 'upper_lower',
          goal: initialProfile.objective,
          difficulty: initialProfile.experienceLevel,
          equipmentAvailable: initialProfile.equipmentAvailable,
          injuriesLimitations: initialProfile.injuriesLimitations,
        }),
      ]);
      setNotifications([
        {
          id: 'notif-welcome',
          type: 'progress',
          title: 'Preview Sandbox Active',
          message:
            'Changes made in Preview Sandbox stay in memory for this session only. Configure Supabase credentials to enable persistent accounts.',
          isRead: false,
          createdAt: today,
        },
      ]);
      pushToast('info', 'Entered Preview Sandbox (in-memory only — no database persistence).');
    },
    [pushToast]
  );

  const exitSession = useCallback(async () => {
    if (supabase && authMode === 'supabase') {
      await supabase.auth.signOut();
    }
    setAuthMode('unauthenticated');
    setUser(null);
    setSession(null);
    setProfile(DEFAULT_PROFILE);
    setDiaryEntries([]);
    setBodyMetrics([]);
    setWorkoutSessions([]);
    setProgressPhotos([]);
    setHydrationLogs([]);
    setSleepLogs([]);
    setNotifications([]);
    pushToast('info', 'Signed out cleanly.');
  }, [authMode, pushToast]);

  const signInWithSupabase = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return { error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return {};
  }, []);

  const registerWithSupabase = useCallback(
    async (email: string, password: string, fullName: string) => {
      if (!supabase) {
        return { error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (error) return { error: error.message };
      const needsEmailVerification = Boolean(data.user && !data.session);
      return { needsEmailVerification };
    },
    []
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!supabase) {
      return { error: 'Supabase is not configured.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/settings`,
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { error: error.message };
    return {};
  }, []);

  const saveProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      const next = { ...profile, ...updates };
      setProfile(next);

      if (authMode === 'supabase' && supabase && user) {
        await supabase.from('profiles').upsert({
          id: user.id,
          full_name: next.fullName,
          age: next.age,
          biological_sex: next.biologicalSex,
          country: next.country,
          preferred_units: next.preferredUnits,
          preferred_currency: next.preferredCurrency,
          experience_level: next.experienceLevel,
          activity_level: next.activityLevel,
          dietary_preference: next.dietaryPreference,
          allergies: next.allergies,
          disliked_foods: next.dislikedFoods,
          preferred_meals: next.preferredMeals,
          daily_food_budget: next.dailyFoodBudget ?? null,
          workout_days_per_week: next.workoutDaysPerWeek,
          workout_duration_mins: next.workoutDurationMins,
          equipment_available: next.equipmentAvailable,
          injuries_limitations: next.injuriesLimitations,
          onboarding_completed: next.onboardingCompleted,
          notification_prefs: next.notificationPrefs,
          privacy_prefs: next.privacyPrefs,
        });

        await supabase
          .from('fitness_goals')
          .update({ is_active: false })
          .eq('user_id', user.id);

        await supabase.from('fitness_goals').insert({
          user_id: user.id,
          objective: next.objective,
          start_weight_kg: next.currentWeightKg,
          target_weight_kg: next.targetWeightKg,
          is_active: true,
        });

        const nextAnalysis = calculateBodyAnalysis({
          weightKg: next.currentWeightKg,
          targetWeightKg: next.targetWeightKg,
          heightCm: next.heightCm,
          age: next.age,
          biologicalSex: next.biologicalSex,
          activityLevel: next.activityLevel,
          objective: next.objective,
          customCaloriesOverride: next.customCaloriesOverride,
          customProteinGrams: next.customProteinGrams,
        });

        await supabase.from('calorie_targets').insert({
          user_id: user.id,
          bmr_kcal: nextAnalysis.bmrKcal,
          tdee_kcal: nextAnalysis.tdeeKcal,
          target_calories: nextAnalysis.targetCalories,
          protein_g: nextAnalysis.proteinGrams,
          carbs_g: nextAnalysis.carbsGrams,
          fat_g: nextAnalysis.fatGrams,
          fiber_g: nextAnalysis.fiberGrams,
          water_ml: nextAnalysis.waterMl,
          is_custom_override: Boolean(next.customCaloriesOverride || next.customProteinGrams),
        });
      }
      pushToast('success', 'Profile and targets updated.');
    },
    [authMode, profile, pushToast, user]
  );

  const completeOnboarding = useCallback(
    async (updates: Partial<UserProfile>) => {
      const next = { ...profile, ...updates, onboardingCompleted: true };
      await saveProfile(next);

      const today = new Date().toISOString().slice(0, 10);
      if (bodyMetrics.length === 0) {
        const metric: BodyMetricEntry = {
          id: `bm-${Date.now()}`,
          recordedOn: today,
          weightKg: next.currentWeightKg,
          waistCm: next.waistCm,
          notes: 'Initial onboarding baseline',
        };
        setBodyMetrics([metric]);
        if (authMode === 'supabase' && supabase && user) {
          await supabase.from('body_metrics').insert({
            user_id: user.id,
            recorded_on: today,
            height_cm: next.heightCm,
            weight_kg: next.currentWeightKg,
            waist_cm: next.waistCm ?? null,
            notes: 'Initial onboarding baseline',
          });
        }
      }

      const computed = calculateBodyAnalysis({
        weightKg: next.currentWeightKg,
        targetWeightKg: next.targetWeightKg,
        heightCm: next.heightCm,
        age: next.age,
        biologicalSex: next.biologicalSex,
        activityLevel: next.activityLevel,
        objective: next.objective,
      });

      const generatedPlan = generateWeeklyDietPlan(next, computed.targetCalories, {
        pakistaniMode: next.country.toLowerCase().includes('pakistan') || pakistaniMode,
        budgetPkr: next.dailyFoodBudget,
      });
      setDietPlan(generatedPlan);
      setGroceryItems(extractGroceryListFromPlan(generatedPlan));

      const split: SplitType =
        next.workoutDaysPerWeek <= 3
          ? 'full_body'
          : next.workoutDaysPerWeek === 4
          ? 'upper_lower'
          : 'five_day';
      const wPlan = generateWorkoutPlan({
        splitType: split,
        goal: next.objective,
        difficulty: next.experienceLevel,
        equipmentAvailable: next.equipmentAvailable,
        injuriesLimitations: next.injuriesLimitations,
      });
      setWorkoutPlans((prev) => [wPlan, ...prev]);

      if (authMode === 'supabase' && supabase && user) {
        await supabase.from('workout_plans').insert({
          user_id: user.id,
          title: wPlan.title,
          split_type: wPlan.splitType,
          goal: wPlan.goal,
          difficulty: wPlan.difficulty,
          days_json: wPlan.days,
        });
      }
    },
    [authMode, bodyMetrics.length, pakistaniMode, profile, saveProfile, user]
  );

  const addCustomFood = useCallback(
    async (food: Omit<FoodItem, 'id' | 'isVerified' | 'dataSource' | 'isUserCustom'>) => {
      const tempId = `custom-${Date.now()}`;
      const newFood: FoodItem = {
        ...food,
        id: tempId,
        dataSource: 'User Estimate',
        isVerified: false,
        isUserCustom: true,
      };
      setCustomFoods((prev) => [newFood, ...prev]);

      if (authMode === 'supabase' && supabase && user) {
        const { data } = await supabase
          .from('custom_foods')
          .insert({
            user_id: user.id,
            name: food.name,
            serving_label: food.servingLabel,
            serving_grams: food.servingGrams,
            calories: food.calories,
            protein_g: food.proteinG,
            carbs_g: food.carbsG,
            fat_g: food.fatG,
            fiber_g: food.fiberG,
            preparation_method: food.preparationMethod,
          })
          .select('id')
          .single();
        if (data?.id) {
          setCustomFoods((prev) => prev.map((f) => (f.id === tempId ? { ...f, id: data.id } : f)));
        }
      }
      pushToast('success', `${food.name} added to your custom foods.`);
    },
    [authMode, pushToast, user]
  );

  const toggleFavoriteFood = useCallback(
    async (foodId: string) => {
      const exists = favoriteFoodIds.includes(foodId);
      setFavoriteFoodIds((prev) => (exists ? prev.filter((id) => id !== foodId) : [...prev, foodId]));
      if (authMode === 'supabase' && supabase && user) {
        if (exists) {
          await supabase
            .from('saved_favorites')
            .delete()
            .eq('user_id', user.id)
            .eq('item_type', 'food')
            .eq('item_key', foodId);
        } else {
          await supabase.from('saved_favorites').insert({
            user_id: user.id,
            item_type: 'food',
            item_key: foodId,
            payload: { foodId },
          });
        }
      }
    },
    [authMode, favoriteFoodIds, user]
  );

  const addDiaryEntry = useCallback(
    async (entry: Omit<FoodDiaryEntry, 'id'>) => {
      const tempId = `diary-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const item: FoodDiaryEntry = { ...entry, id: tempId };
      setDiaryEntries((prev) => [item, ...prev]);

      if (authMode === 'supabase' && supabase && user) {
        const { data } = await supabase
          .from('food_diary_entries')
          .insert({
            user_id: user.id,
            entry_date: entry.entryDate,
            meal_slot: entry.mealSlot,
            food_name: entry.foodName,
            serving_label: entry.servingLabel,
            quantity: entry.quantity,
            calories: entry.calories,
            protein_g: entry.proteinG,
            carbs_g: entry.carbsG,
            fat_g: entry.fatG,
            fiber_g: entry.fiberG,
            source_type: entry.sourceType,
          })
          .select('id')
          .single();
        if (data?.id) {
          setDiaryEntries((prev) => prev.map((e) => (e.id === tempId ? { ...e, id: data.id } : e)));
        }
      }
      pushToast('success', `Logged ${entry.foodName} to ${entry.mealSlot}.`);
    },
    [authMode, pushToast, user]
  );

  const updateDiaryEntryQuantity = useCallback(
    async (id: string, quantity: number) => {
      if (quantity <= 0) return;
      let updatedRow: FoodDiaryEntry | undefined;
      setDiaryEntries((prev) =>
        prev.map((e) => {
          if (e.id !== id) return e;
          const ratio = quantity / (e.quantity || 1);
          updatedRow = {
            ...e,
            quantity,
            calories: Math.round(e.calories * ratio),
            proteinG: Math.round(e.proteinG * ratio * 10) / 10,
            carbsG: Math.round(e.carbsG * ratio * 10) / 10,
            fatG: Math.round(e.fatG * ratio * 10) / 10,
            fiberG: Math.round(e.fiberG * ratio * 10) / 10,
          };
          return updatedRow;
        })
      );

      if (authMode === 'supabase' && supabase && user && updatedRow) {
        await supabase
          .from('food_diary_entries')
          .update({
            quantity: updatedRow.quantity,
            calories: updatedRow.calories,
            protein_g: updatedRow.proteinG,
            carbs_g: updatedRow.carbsG,
            fat_g: updatedRow.fatG,
            fiber_g: updatedRow.fiberG,
          })
          .eq('id', id)
          .eq('user_id', user.id);
      }
    },
    [authMode, user]
  );

  const deleteDiaryEntry = useCallback(
    async (id: string) => {
      setDiaryEntries((prev) => prev.filter((e) => e.id !== id));
      if (authMode === 'supabase' && supabase && user) {
        await supabase.from('food_diary_entries').delete().eq('id', id).eq('user_id', user.id);
      }
      pushToast('info', 'Removed food diary entry.');
    },
    [authMode, pushToast, user]
  );

  const regenerateDietPlan = useCallback(
    async (opts?: { pakistaniMode?: boolean; budgetPkr?: number }) => {
      const usePk = opts?.pakistaniMode ?? pakistaniMode;
      const plan = generateWeeklyDietPlan(profile, analysis.targetCalories, {
        pakistaniMode: usePk,
        budgetPkr: opts?.budgetPkr ?? profile.dailyFoodBudget,
      });
      setDietPlan(plan);

      if (authMode === 'supabase' && supabase && user) {
        const { data: planHeader } = await supabase
          .from('meal_plans')
          .insert({
            user_id: user.id,
            title: usePk ? 'Pakistani Fitness Meal Plan' : 'Balanced International Plan',
            pakistani_mode: usePk,
            daily_calorie_target: analysis.targetCalories,
            daily_budget_pkr: opts?.budgetPkr ?? profile.dailyFoodBudget ?? null,
          })
          .select('id')
          .single();

        if (planHeader?.id) {
          await supabase.from('meal_plan_items').insert(
            plan.map((m) => ({
              meal_plan_id: planHeader.id,
              user_id: user.id,
              day_of_week: m.dayOfWeek,
              meal_slot: m.mealSlot,
              food_name: m.foodName,
              portion_size: m.portionSize,
              calories: m.calories,
              protein_g: m.proteinG,
              carbs_g: m.carbsG,
              fat_g: m.fatG,
              prep_instructions: m.prepInstructions,
            }))
          );
        }
      }
      pushToast('success', 'Generated updated 7-day personalized meal plan.');
    },
    [analysis.targetCalories, authMode, pakistaniMode, profile, pushToast, user]
  );

  const swapDietMeal = useCallback(
    (mealId: string, alternativeIdx: number) => {
      setDietPlan((prev) =>
        prev.map((m) => {
          if (m.id !== mealId) return m;
          const alt = m.alternatives[alternativeIdx];
          if (!alt) return m;
          const oldAsAlt = {
            foodName: m.foodName,
            portionSize: m.portionSize,
            calories: m.calories,
            proteinG: m.proteinG,
            carbsG: m.carbsG,
            fatG: m.fatG,
            prepInstructions: m.prepInstructions,
            estimatedCostPkr: m.estimatedCostPkr,
          };
          const remainingAlts = m.alternatives.filter((_, idx) => idx !== alternativeIdx);
          return {
            ...m,
            ...alt,
            alternatives: [oldAsAlt, ...remainingAlts],
          };
        })
      );
      pushToast('success', 'Meal swapped with nutritional equivalent.');
    },
    [pushToast]
  );

  const regenerateSingleDietMeal = useCallback(
    (mealId: string) => {
      setDietPlan((prev) =>
        prev.map((m) => {
          if (m.id !== mealId || m.alternatives.length === 0) return m;
          const nextAlt = m.alternatives[0];
          const oldAsAlt = {
            foodName: m.foodName,
            portionSize: m.portionSize,
            calories: m.calories,
            proteinG: m.proteinG,
            carbsG: m.carbsG,
            fatG: m.fatG,
            prepInstructions: m.prepInstructions,
            estimatedCostPkr: m.estimatedCostPkr,
          };
          return {
            ...m,
            ...nextAlt,
            alternatives: [...m.alternatives.slice(1), oldAsAlt],
          };
        })
      );
      pushToast('info', 'Meal refreshed with next option.');
    },
    [pushToast]
  );

  const syncGroceryFromDietPlan = useCallback(async () => {
    const items = extractGroceryListFromPlan(dietPlan);
    setGroceryItems(items);

    if (authMode === 'supabase' && supabase && user && items.length > 0) {
      const total = items.reduce((s, i) => s + i.estimatedCostPkr, 0);
      const { data: list } = await supabase
        .from('grocery_lists')
        .insert({
          user_id: user.id,
          title: 'Weekly Diet Plan Groceries',
          currency: profile.preferredCurrency,
          estimated_total: total,
        })
        .select('id')
        .single();

      if (list?.id) {
        await supabase.from('grocery_items').insert(
          items.map((gi) => ({
            grocery_list_id: list.id,
            user_id: user.id,
            name: gi.name,
            category: gi.category,
            quantity: gi.quantity,
            estimated_cost: gi.estimatedCostPkr,
            purchased: false,
          }))
        );
      }
    }
    pushToast('success', `Generated grocery list with ${items.length} items.`);
  }, [authMode, dietPlan, profile.preferredCurrency, pushToast, user]);

  const toggleGroceryPurchased = useCallback(
    async (id: string) => {
      let nextVal = false;
      setGroceryItems((prev) =>
        prev.map((i) => {
          if (i.id !== id) return i;
          nextVal = !i.purchased;
          return { ...i, purchased: nextVal };
        })
      );
      if (authMode === 'supabase' && supabase && user) {
        await supabase
          .from('grocery_items')
          .update({ purchased: nextVal })
          .eq('id', id)
          .eq('user_id', user.id);
      }
    },
    [authMode, user]
  );

  const addCustomGroceryItem = useCallback(
    async (item: Omit<GroceryItem, 'id' | 'purchased'>) => {
      const newItem: GroceryItem = {
        ...item,
        id: `groc-${Date.now()}`,
        purchased: false,
      };
      setGroceryItems((prev) => [newItem, ...prev]);
      pushToast('success', `Added ${item.name} to grocery list.`);
    },
    [pushToast]
  );

  const deleteGroceryItem = useCallback(
    async (id: string) => {
      setGroceryItems((prev) => prev.filter((i) => i.id !== id));
      if (authMode === 'supabase' && supabase && user) {
        await supabase.from('grocery_items').delete().eq('id', id).eq('user_id', user.id);
      }
    },
    [authMode, user]
  );

  const createWorkoutPlanFromSplit = useCallback(
    async (splitType: SplitType) => {
      const plan = generateWorkoutPlan({
        splitType,
        goal: profile.objective,
        difficulty: profile.experienceLevel,
        equipmentAvailable: profile.equipmentAvailable,
        injuriesLimitations: profile.injuriesLimitations,
      });
      setWorkoutPlans((prev) => [plan, ...prev]);
      if (authMode === 'supabase' && supabase && user) {
        await supabase.from('workout_plans').insert({
          user_id: user.id,
          title: plan.title,
          split_type: plan.splitType,
          goal: plan.goal,
          difficulty: plan.difficulty,
          days_json: plan.days,
        });
      }
      pushToast('success', `Created ${plan.title} tailored to your equipment & profile.`);
      return plan;
    },
    [authMode, profile, pushToast, user]
  );

  const addCustomWorkoutPlan = useCallback(
    async (planInput: Omit<WorkoutPlan, 'id' | 'createdAt'>) => {
      const plan: WorkoutPlan = {
        ...planInput,
        id: `plan-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setWorkoutPlans((prev) => [plan, ...prev]);
      if (authMode === 'supabase' && supabase && user) {
        await supabase.from('workout_plans').insert({
          user_id: user.id,
          title: plan.title,
          split_type: plan.splitType,
          goal: plan.goal,
          difficulty: plan.difficulty,
          days_json: plan.days,
        });
      }
      pushToast('success', `Saved custom plan "${plan.title}".`);
      return plan;
    },
    [authMode, pushToast, user]
  );

  const logWorkoutSession = useCallback(
    async (sess: Omit<WorkoutSessionLog, 'id'>) => {
      const tempId = `ws-${Date.now()}`;
      const record: WorkoutSessionLog = { ...sess, id: tempId };
      setWorkoutSessions((prev) => [record, ...prev]);

      if (authMode === 'supabase' && supabase && user) {
        const { data: created } = await supabase
          .from('workout_sessions')
          .insert({
            user_id: user.id,
            session_date: sess.sessionDate,
            title: sess.title,
            duration_mins: sess.durationMins,
            completed: sess.completed,
            notes: sess.notes,
          })
          .select('id')
          .single();

        if (created?.id && sess.sets.length > 0) {
          await supabase.from('workout_sets').insert(
            sess.sets.map((s) => ({
              session_id: created.id,
              user_id: user.id,
              exercise_name: s.exerciseName,
              set_number: s.setNumber,
              target_reps: s.targetReps,
              completed_reps: s.completedReps,
              weight_kg: s.weightKg,
              completed: s.completed,
            }))
          );
        }
      }
      pushToast('success', `Logged workout "${sess.title}".`);
    },
    [authMode, pushToast, user]
  );

  const addBodyMetric = useCallback(
    async (entry: Omit<BodyMetricEntry, 'id'>) => {
      const tempId = `bm-${Date.now()}`;
      const record: BodyMetricEntry = { ...entry, id: tempId };
      setBodyMetrics((prev) =>
        [record, ...prev].sort((a, b) => b.recordedOn.localeCompare(a.recordedOn))
      );
      setProfile((prev) => ({
        ...prev,
        currentWeightKg: entry.weightKg,
        waistCm: entry.waistCm ?? prev.waistCm,
      }));

      if (authMode === 'supabase' && supabase && user) {
        await supabase.from('body_metrics').insert({
          user_id: user.id,
          recorded_on: entry.recordedOn,
          height_cm: profile.heightCm,
          weight_kg: entry.weightKg,
          waist_cm: entry.waistCm ?? null,
          chest_cm: entry.chestCm ?? null,
          arms_cm: entry.armsCm ?? null,
          thighs_cm: entry.thighsCm ?? null,
          hips_cm: entry.hipsCm ?? null,
          body_fat_pct: entry.bodyFatPct ?? null,
          body_fat_method: entry.bodyFatMethod ?? null,
          notes: entry.notes ?? '',
        });
      }
      pushToast('success', 'Body measurement recorded.');
    },
    [authMode, profile.heightCm, pushToast, user]
  );

  const uploadProgressPhoto = useCallback(
    async (
      file: File,
      angle: ProgressPhotoEntry['angle'],
      takenOn: string,
      weightKg?: number,
      notes?: string
    ) => {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        pushToast('error', 'Only JPEG, PNG, and WebP photos are supported.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        pushToast('error', 'Progress photo must be 5 MB or smaller.');
        return;
      }

      if (authMode === 'supabase' && supabase && user) {
        const ext = file.name.split('.').pop() || 'jpg';
        const storagePath = `${user.id}/${Date.now()}-${angle}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('progress-photos')
          .upload(storagePath, file, { upsert: false, contentType: file.type });

        if (uploadError) {
          pushToast('error', `Upload failed: ${uploadError.message}`);
          return;
        }

        const { data: signed } = await supabase.storage
          .from('progress-photos')
          .createSignedUrl(storagePath, 3600);

        const { data: row } = await supabase
          .from('progress_photos')
          .insert({
            user_id: user.id,
            taken_on: takenOn,
            storage_path: storagePath,
            angle,
            weight_kg: weightKg ?? null,
            notes: notes ?? '',
          })
          .select('id')
          .single();

        setProgressPhotos((prev) => [
          {
            id: row?.id || `ph-${Date.now()}`,
            takenOn,
            angle,
            storagePath,
            previewUrl: signed?.signedUrl,
            weightKg,
            notes,
          },
          ...prev,
        ]);
      } else {
        const localUrl = URL.createObjectURL(file);
        setProgressPhotos((prev) => [
          {
            id: `ph-${Date.now()}`,
            takenOn,
            angle,
            storagePath: `sandbox/${file.name}`,
            previewUrl: localUrl,
            weightKg,
            notes,
          },
          ...prev,
        ]);
      }
      pushToast('success', 'Progress photo stored privately.');
    },
    [authMode, pushToast, user]
  );

  const deleteProgressPhoto = useCallback(
    async (id: string) => {
      const target = progressPhotos.find((p) => p.id === id);
      setProgressPhotos((prev) => prev.filter((p) => p.id !== id));
      if (authMode === 'supabase' && supabase && user && target) {
        await supabase.storage.from('progress-photos').remove([target.storagePath]);
        await supabase.from('progress_photos').delete().eq('id', id).eq('user_id', user.id);
      }
      pushToast('info', 'Progress photo deleted.');
    },
    [authMode, progressPhotos, pushToast, user]
  );

  const logHydration = useCallback(
    async (amountMl: number, logDate?: string) => {
      const dateStr = logDate || new Date().toISOString().slice(0, 10);
      const entry: HydrationLog = {
        id: `hyd-${Date.now()}`,
        logDate: dateStr,
        amountMl,
      };
      setHydrationLogs((prev) => [entry, ...prev]);

      if (authMode === 'supabase' && supabase && user) {
        await supabase.from('hydration_logs').insert({
          user_id: user.id,
          log_date: dateStr,
          amount_ml: amountMl,
        });
      }
      pushToast('success', `Logged ${amountMl} ml water intake.`);
    },
    [authMode, pushToast, user]
  );

  const logSleepRecovery = useCallback(
    async (entry: Omit<SleepRecoveryLog, 'id'>) => {
      const item: SleepRecoveryLog = { ...entry, id: `slp-${Date.now()}` };
      setSleepLogs((prev) => [item, ...prev]);

      if (authMode === 'supabase' && supabase && user) {
        await supabase.from('sleep_logs').insert({
          user_id: user.id,
          log_date: entry.logDate,
          duration_hours: entry.durationHours,
          sleep_quality: entry.sleepQuality,
          energy_level: entry.energyLevel,
          soreness_level: entry.sorenessLevel,
          is_rest_day: entry.isRestDay,
        });
      }
      pushToast('success', 'Sleep & recovery entry saved.');
    },
    [authMode, pushToast, user]
  );

  const markNotificationRead = useCallback(
    async (id: string) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      if (authMode === 'supabase' && supabase && user) {
        await supabase
          .from('notifications')
          .update({ is_read: true })
          .eq('id', id)
          .eq('user_id', user.id);
      }
    },
    [authMode, user]
  );

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    if (authMode === 'supabase' && supabase && user) {
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false);
    }
  }, [authMode, user]);

  const exportAllUserDataJson = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      analysis,
      bodyMetrics,
      foodDiary: diaryEntries,
      customFoods,
      workoutPlans,
      workoutSessions,
      hydrationLogs,
      sleepLogs,
      groceryItems,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitcore-data-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', 'Personal data exported as JSON.');
  }, [
    analysis,
    bodyMetrics,
    customFoods,
    diaryEntries,
    groceryItems,
    hydrationLogs,
    profile,
    pushToast,
    sleepLogs,
    workoutPlans,
    workoutSessions,
  ]);

  const getAiRequestHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (session?.access_token) {
      headers.Authorization = `Bearer ${session.access_token}`;
    } else if (authMode === 'sandbox') {
      headers['X-Fitcore-Sandbox'] = 'true';
    }
    return headers;
  }, [authMode, session]);

  const deleteAccount = useCallback(async () => {
    if (authMode !== 'supabase') {
      await exitSession();
      return {};
    }
    try {
      const res = await fetch('/api/account/delete', {
        method: 'POST',
        headers: getAiRequestHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        return { error: data.error || 'Could not delete account.' };
      }
      await exitSession();
      return {};
    } catch {
      return { error: 'Network error while requesting account deletion.' };
    }
  }, [authMode, exitSession, getAiRequestHeaders]);

  return (
    <FitCoreContext.Provider
      value={{
        isSupabaseConfigured,
        authMode,
        authLoading,
        dataLoading,
        user,
        session,
        accessToken: session?.access_token ?? null,
        profile,
        analysis,
        customFoods,
        favoriteFoodIds,
        diaryEntries,
        dietPlan,
        pakistaniMode,
        setPakistaniMode,
        workoutPlans,
        workoutSessions,
        bodyMetrics,
        progressPhotos,
        groceryItems,
        hydrationLogs,
        sleepLogs,
        notifications,
        toasts,
        pushToast,
        dismissToast,
        enterSandboxMode,
        exitSession,
        signInWithSupabase,
        registerWithSupabase,
        sendPasswordReset,
        updatePassword,
        saveProfile,
        completeOnboarding,
        addCustomFood,
        toggleFavoriteFood,
        addDiaryEntry,
        updateDiaryEntryQuantity,
        deleteDiaryEntry,
        regenerateDietPlan,
        swapDietMeal,
        regenerateSingleDietMeal,
        syncGroceryFromDietPlan,
        toggleGroceryPurchased,
        addCustomGroceryItem,
        deleteGroceryItem,
        createWorkoutPlanFromSplit,
        addCustomWorkoutPlan,
        logWorkoutSession,
        addBodyMetric,
        uploadProgressPhoto,
        deleteProgressPhoto,
        logHydration,
        logSleepRecovery,
        markNotificationRead,
        markAllNotificationsRead,
        exportAllUserDataJson,
        deleteAccount,
        getAiRequestHeaders,
      }}
    >
      {children}
    </FitCoreContext.Provider>
  );
};

export function useFitCore() {
  const ctx = useContext(FitCoreContext);
  if (!ctx) {
    throw new Error('useFitCore must be used inside FitCoreProvider');
  }
  return ctx;
}
