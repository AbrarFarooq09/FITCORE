-- FITCORE PostgreSQL Schema & Row Level Security Migration
-- Run in Supabase SQL Editor or via Supabase CLI: supabase db push

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper function for automatic updated_at maintenance
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. profiles (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  date_of_birth DATE,
  age INTEGER CHECK (age IS NULL OR (age >= 13 AND age <= 110)),
  biological_sex TEXT CHECK (biological_sex IN ('male', 'female')),
  country TEXT NOT NULL DEFAULT 'Pakistan',
  preferred_units TEXT NOT NULL DEFAULT 'metric' CHECK (preferred_units IN ('metric', 'imperial')),
  preferred_currency TEXT NOT NULL DEFAULT 'PKR' CHECK (preferred_currency IN ('PKR', 'USD', 'GBP', 'EUR', 'AED')),
  experience_level TEXT NOT NULL DEFAULT 'beginner' CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
  activity_level TEXT NOT NULL DEFAULT 'moderately_active' CHECK (activity_level IN ('sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active')),
  dietary_preference TEXT NOT NULL DEFAULT 'halal' CHECK (dietary_preference IN ('no_restrictions', 'halal', 'vegetarian', 'vegan', 'other')),
  allergies TEXT[] NOT NULL DEFAULT '{}',
  disliked_foods TEXT[] NOT NULL DEFAULT '{}',
  preferred_meals TEXT[] NOT NULL DEFAULT '{}',
  daily_food_budget NUMERIC(10, 2),
  workout_days_per_week INTEGER DEFAULT 4 CHECK (workout_days_per_week >= 1 AND workout_days_per_week <= 7),
  workout_duration_mins INTEGER DEFAULT 45 CHECK (workout_duration_mins >= 15 AND workout_duration_mins <= 180),
  equipment_available TEXT[] NOT NULL DEFAULT '{"bodyweight", "dumbbells", "barbell"}',
  injuries_limitations TEXT DEFAULT '',
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  notification_prefs JSONB NOT NULL DEFAULT '{"workoutReminder": true, "foodReminder": true, "hydrationReminder": true, "weeklySummary": true}',
  privacy_prefs JSONB NOT NULL DEFAULT '{"privateProgressPhotos": true, "shareAnalyticsWithCoach": true}',
  avatar_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. fitness_goals
CREATE TABLE IF NOT EXISTS public.fitness_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  objective TEXT NOT NULL CHECK (objective IN ('muscle_gain', 'fat_loss', 'weight_maintenance', 'strength', 'general_fitness')),
  start_weight_kg NUMERIC(6, 2) NOT NULL,
  target_weight_kg NUMERIC(6, 2) NOT NULL,
  weekly_rate_kg NUMERIC(4, 2) NOT NULL DEFAULT 0.40,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. body_metrics
CREATE TABLE IF NOT EXISTS public.body_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recorded_on DATE NOT NULL DEFAULT CURRENT_DATE,
  height_cm NUMERIC(6, 2) NOT NULL,
  weight_kg NUMERIC(6, 2) NOT NULL,
  waist_cm NUMERIC(6, 2),
  chest_cm NUMERIC(6, 2),
  arms_cm NUMERIC(6, 2),
  thighs_cm NUMERIC(6, 2),
  hips_cm NUMERIC(6, 2),
  body_fat_pct NUMERIC(5, 2),
  body_fat_method TEXT,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. calorie_targets
CREATE TABLE IF NOT EXISTS public.calorie_targets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bmr_kcal INTEGER NOT NULL,
  tdee_kcal INTEGER NOT NULL,
  target_calories INTEGER NOT NULL,
  protein_g INTEGER NOT NULL,
  carbs_g INTEGER NOT NULL,
  fat_g INTEGER NOT NULL,
  fiber_g INTEGER NOT NULL DEFAULT 30,
  water_ml INTEGER NOT NULL DEFAULT 2800,
  is_custom_override BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. food_items (shared verified/reference nutrition dataset)
CREATE TABLE IF NOT EXISTS public.food_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  cuisine TEXT NOT NULL DEFAULT 'international',
  serving_label TEXT NOT NULL,
  serving_grams NUMERIC(7, 2) NOT NULL,
  calories NUMERIC(7, 2) NOT NULL,
  protein_g NUMERIC(6, 2) NOT NULL,
  carbs_g NUMERIC(6, 2) NOT NULL,
  fat_g NUMERIC(6, 2) NOT NULL,
  fiber_g NUMERIC(6, 2) DEFAULT 0,
  preparation_method TEXT,
  data_source TEXT NOT NULL DEFAULT 'USDA / South Asian Reference Estimate',
  is_verified BOOLEAN NOT NULL DEFAULT TRUE,
  is_halal BOOLEAN NOT NULL DEFAULT TRUE,
  estimated_cost_pkr NUMERIC(8, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. custom_foods (user-created foods)
CREATE TABLE IF NOT EXISTS public.custom_foods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  serving_label TEXT NOT NULL,
  serving_grams NUMERIC(7, 2) NOT NULL DEFAULT 100,
  calories NUMERIC(7, 2) NOT NULL,
  protein_g NUMERIC(6, 2) NOT NULL,
  carbs_g NUMERIC(6, 2) NOT NULL,
  fat_g NUMERIC(6, 2) NOT NULL,
  fiber_g NUMERIC(6, 2) DEFAULT 0,
  preparation_method TEXT,
  data_source TEXT NOT NULL DEFAULT 'User Estimate',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. food_diary_entries
CREATE TABLE IF NOT EXISTS public.food_diary_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  meal_slot TEXT NOT NULL CHECK (meal_slot IN ('breakfast', 'lunch', 'dinner', 'snacks')),
  food_name TEXT NOT NULL,
  serving_label TEXT NOT NULL,
  quantity NUMERIC(6, 2) NOT NULL DEFAULT 1,
  calories NUMERIC(7, 2) NOT NULL,
  protein_g NUMERIC(6, 2) NOT NULL,
  carbs_g NUMERIC(6, 2) NOT NULL,
  fat_g NUMERIC(6, 2) NOT NULL,
  fiber_g NUMERIC(6, 2) NOT NULL DEFAULT 0,
  source_type TEXT NOT NULL DEFAULT 'reference' CHECK (source_type IN ('reference', 'custom', 'ai_scan_confirmed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. meal_plans
CREATE TABLE IF NOT EXISTS public.meal_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  pakistani_mode BOOLEAN NOT NULL DEFAULT TRUE,
  daily_calorie_target INTEGER NOT NULL,
  daily_budget_pkr NUMERIC(10, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. meal_plan_items
CREATE TABLE IF NOT EXISTS public.meal_plan_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_plan_id UUID NOT NULL REFERENCES public.meal_plans(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 1 AND day_of_week <= 7),
  meal_slot TEXT NOT NULL CHECK (meal_slot IN ('breakfast', 'lunch', 'dinner', 'snacks')),
  food_name TEXT NOT NULL,
  portion_size TEXT NOT NULL,
  calories NUMERIC(7, 2) NOT NULL,
  protein_g NUMERIC(6, 2) NOT NULL,
  carbs_g NUMERIC(6, 2) NOT NULL,
  fat_g NUMERIC(6, 2) NOT NULL,
  prep_instructions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. exercises (shared exercise library)
CREATE TABLE IF NOT EXISTS public.exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  target_muscle TEXT NOT NULL,
  equipment TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  instructions TEXT NOT NULL,
  contraindications TEXT[] NOT NULL DEFAULT '{}',
  demo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. workout_plans
CREATE TABLE IF NOT EXISTS public.workout_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  split_type TEXT NOT NULL,
  goal TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  days_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. workout_sessions
CREATE TABLE IF NOT EXISTS public.workout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workout_plan_id UUID REFERENCES public.workout_plans(id) ON DELETE SET NULL,
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  title TEXT NOT NULL,
  duration_mins INTEGER DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. workout_sets
CREATE TABLE IF NOT EXISTS public.workout_sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.workout_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL,
  set_number INTEGER NOT NULL,
  target_reps INTEGER NOT NULL,
  completed_reps INTEGER DEFAULT 0,
  weight_kg NUMERIC(6, 2) DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. progress_photos (strictly private storage paths)
CREATE TABLE IF NOT EXISTS public.progress_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  taken_on DATE NOT NULL DEFAULT CURRENT_DATE,
  storage_path TEXT NOT NULL,
  angle TEXT NOT NULL CHECK (angle IN ('front', 'side', 'back')),
  weight_kg NUMERIC(6, 2),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. grocery_lists
CREATE TABLE IF NOT EXISTS public.grocery_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'PKR',
  estimated_total NUMERIC(10, 2) DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. grocery_items
CREATE TABLE IF NOT EXISTS public.grocery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grocery_list_id UUID NOT NULL REFERENCES public.grocery_lists(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('protein', 'vegetables', 'fruits', 'dairy', 'grains', 'other')),
  quantity TEXT NOT NULL,
  estimated_cost NUMERIC(10, 2) DEFAULT 0,
  purchased BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. hydration_logs
CREATE TABLE IF NOT EXISTS public.hydration_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  amount_ml INTEGER NOT NULL CHECK (amount_ml > 0 AND amount_ml <= 10000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. sleep_logs
CREATE TABLE IF NOT EXISTS public.sleep_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  duration_hours NUMERIC(4, 2) NOT NULL CHECK (duration_hours >= 0 AND duration_hours <= 24),
  sleep_quality INTEGER NOT NULL CHECK (sleep_quality >= 1 AND sleep_quality <= 5),
  energy_level INTEGER NOT NULL CHECK (energy_level >= 1 AND energy_level <= 5),
  soreness_level INTEGER NOT NULL CHECK (soreness_level >= 1 AND soreness_level <= 5),
  is_rest_day BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. saved_favorites
CREATE TABLE IF NOT EXISTS public.saved_favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('food', 'meal', 'exercise')),
  item_key TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, item_type, item_key)
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_fitness_goals_user ON public.fitness_goals(user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_body_metrics_user_date ON public.body_metrics(user_id, recorded_on DESC);
CREATE INDEX IF NOT EXISTS idx_food_diary_user_date ON public.food_diary_entries(user_id, entry_date DESC);
CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_date ON public.workout_sessions(user_id, session_date DESC);
CREATE INDEX IF NOT EXISTS idx_hydration_user_date ON public.hydration_logs(user_id, log_date DESC);
CREATE INDEX IF NOT EXISTS idx_sleep_user_date ON public.sleep_logs(user_id, log_date DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read, created_at DESC);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fitness_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.body_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calorie_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_diary_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_plan_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grocery_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grocery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hydration_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sleep_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_favorites ENABLE ROW LEVEL SECURITY;

-- Profiles policy (uses id = auth.uid())
CREATE POLICY "profiles_owner_all" ON public.profiles
  FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Shared reference tables (read-only for authenticated & anon, write restricted to service role)
CREATE POLICY "food_items_read_all" ON public.food_items
  FOR SELECT USING (true);
CREATE POLICY "exercises_read_all" ON public.exercises
  FOR SELECT USING (true);

-- Owner-scoped policies for all personal user tables
CREATE POLICY "fitness_goals_owner" ON public.fitness_goals FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "body_metrics_owner" ON public.body_metrics FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "calorie_targets_owner" ON public.calorie_targets FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "custom_foods_owner" ON public.custom_foods FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "food_diary_owner" ON public.food_diary_entries FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "meal_plans_owner" ON public.meal_plans FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "meal_plan_items_owner" ON public.meal_plan_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "workout_plans_owner" ON public.workout_plans FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "workout_sessions_owner" ON public.workout_sessions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "workout_sets_owner" ON public.workout_sets FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "progress_photos_owner" ON public.progress_photos FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "grocery_lists_owner" ON public.grocery_lists FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "grocery_items_owner" ON public.grocery_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "hydration_logs_owner" ON public.hydration_logs FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "sleep_logs_owner" ON public.sleep_logs FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "notifications_owner" ON public.notifications FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "saved_favorites_owner" ON public.saved_favorites FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Private Storage buckets for profile avatars and transformation photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('progress-photos', 'progress-photos', FALSE), ('profile-avatars', 'profile-avatars', FALSE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "progress_photos_storage_owner" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id IN ('progress-photos', 'profile-avatars') AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id IN ('progress-photos', 'profile-avatars') AND (storage.foldername(name))[1] = auth.uid()::text);
