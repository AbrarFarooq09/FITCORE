import { EXERCISE_LIBRARY } from '../data/exerciseLibrary';
import type { Exercise, ExperienceLevel, FitnessObjective, PlannedExercise, WorkoutDayPlan, WorkoutPlan } from '../types/fitness';

export type SplitType = 'full_body' | 'upper_lower' | 'push_pull_legs' | 'four_day' | 'five_day';

const SPLIT_TEMPLATES: Record<SplitType, Array<{ dayLabel: string; focus: string; muscles: Exercise['targetMuscle'][] }>> = {
  full_body: [
    { dayLabel: 'Day 1', focus: 'Full Body Strength A', muscles: ['Legs', 'Chest', 'Back', 'Shoulders', 'Core'] },
    { dayLabel: 'Day 2', focus: 'Full Body Conditioning B', muscles: ['Legs', 'Back', 'Chest', 'Arms', 'Core'] },
    { dayLabel: 'Day 3', focus: 'Full Body Hypertrophy C', muscles: ['Legs', 'Chest', 'Shoulders', 'Back', 'Conditioning'] },
  ],
  upper_lower: [
    { dayLabel: 'Day 1', focus: 'Upper Body Strength', muscles: ['Chest', 'Back', 'Shoulders', 'Arms'] },
    { dayLabel: 'Day 2', focus: 'Lower Body & Core', muscles: ['Legs', 'Core'] },
    { dayLabel: 'Day 3', focus: 'Upper Body Hypertrophy', muscles: ['Back', 'Chest', 'Shoulders', 'Arms'] },
    { dayLabel: 'Day 4', focus: 'Lower Body Posterior & Core', muscles: ['Legs', 'Conditioning', 'Core'] },
  ],
  push_pull_legs: [
    { dayLabel: 'Day 1', focus: 'Push (Chest, Shoulders, Triceps)', muscles: ['Chest', 'Shoulders', 'Arms'] },
    { dayLabel: 'Day 2', focus: 'Pull (Back, Rear Delts, Biceps)', muscles: ['Back', 'Shoulders', 'Arms'] },
    { dayLabel: 'Day 3', focus: 'Legs & Core', muscles: ['Legs', 'Core'] },
  ],
  four_day: [
    { dayLabel: 'Day 1', focus: 'Chest & Triceps', muscles: ['Chest', 'Arms', 'Core'] },
    { dayLabel: 'Day 2', focus: 'Back & Biceps', muscles: ['Back', 'Arms'] },
    { dayLabel: 'Day 3', focus: 'Legs & Posterior Chain', muscles: ['Legs', 'Core'] },
    { dayLabel: 'Day 4', focus: 'Shoulders & Conditioning', muscles: ['Shoulders', 'Conditioning', 'Core'] },
  ],
  five_day: [
    { dayLabel: 'Day 1', focus: 'Chest Focus', muscles: ['Chest', 'Core'] },
    { dayLabel: 'Day 2', focus: 'Back Focus', muscles: ['Back', 'Shoulders'] },
    { dayLabel: 'Day 3', focus: 'Legs Focus', muscles: ['Legs', 'Core'] },
    { dayLabel: 'Day 4', focus: 'Shoulders & Arms', muscles: ['Shoulders', 'Arms'] },
    { dayLabel: 'Day 5', focus: 'Full Posterior & Conditioning', muscles: ['Legs', 'Back', 'Conditioning'] },
  ],
};

function isExerciseSafe(exercise: Exercise, injuriesText: string, equipmentAvailable: string[], difficulty: ExperienceLevel): boolean {
  const lowerInjuries = injuriesText.toLowerCase();
  for (const tag of exercise.contraindications) {
    if (tag === 'lower_back' && (lowerInjuries.includes('back') || lowerInjuries.includes('spine') || lowerInjuries.includes('disc'))) {
      return false;
    }
    if (tag === 'knee' && (lowerInjuries.includes('knee') || lowerInjuries.includes('acl') || lowerInjuries.includes('meniscus'))) {
      return false;
    }
    if (tag === 'shoulder' && (lowerInjuries.includes('shoulder') || lowerInjuries.includes('rotator'))) {
      return false;
    }
    if (tag === 'wrist' && lowerInjuries.includes('wrist')) {
      return false;
    }
  }

  if (difficulty === 'beginner' && exercise.difficulty === 'advanced') {
    return false;
  }

  if (equipmentAvailable.length > 0) {
    const normalizedEq = equipmentAvailable.map((e) => e.toLowerCase());
    const exEq = exercise.equipment.toLowerCase();
    if (exEq !== 'bodyweight' && !normalizedEq.some((eq) => eq.includes(exEq) || exEq.includes(eq) || eq === 'full_gym')) {
      return false;
    }
  }

  return true;
}

export function generateWorkoutPlan(params: {
  splitType: SplitType;
  goal: FitnessObjective;
  difficulty: ExperienceLevel;
  equipmentAvailable: string[];
  injuriesLimitations: string;
}): WorkoutPlan {
  const templateDays = SPLIT_TEMPLATES[params.splitType] || SPLIT_TEMPLATES.upper_lower;
  const safePool = EXERCISE_LIBRARY.filter((ex) =>
    isExerciseSafe(ex, params.injuriesLimitations, params.equipmentAvailable, params.difficulty)
  );
  const effectivePool = safePool.length >= 6 ? safePool : EXERCISE_LIBRARY.filter((ex) => ex.equipment === 'Bodyweight');

  const days: WorkoutDayPlan[] = templateDays.map((dayTpl, dayIdx) => {
    const selected: PlannedExercise[] = [];
    const usedIds = new Set<string>();

    for (const muscle of dayTpl.muscles) {
      const candidates = effectivePool.filter((ex) => ex.targetMuscle === muscle && !usedIds.has(ex.id));
      const pick = candidates[dayIdx % Math.max(1, candidates.length)] || candidates[0];
      if (pick) {
        usedIds.add(pick.id);
        const reps =
          params.goal === 'strength'
            ? '4–6'
            : params.goal === 'general_fitness' || params.goal === 'fat_loss'
            ? '12–15'
            : pick.defaultReps;
        const restSeconds = params.goal === 'strength' ? Math.max(120, pick.restSeconds) : pick.restSeconds;

        selected.push({
          id: `${dayTpl.dayLabel.toLowerCase().replace(/\s+/g, '-')}-${pick.id}`,
          exerciseName: pick.name,
          targetMuscle: pick.targetMuscle,
          equipment: pick.equipment,
          sets: pick.defaultSets,
          reps,
          restSeconds,
          instructions: pick.instructions,
        });
      }
    }

    return {
      id: `day-${dayIdx + 1}`,
      dayLabel: dayTpl.dayLabel,
      focus: dayTpl.focus,
      exercises: selected,
    };
  });

  const splitTitleMap: Record<SplitType, string> = {
    full_body: 'Full Body Foundation',
    upper_lower: 'Upper / Lower Split',
    push_pull_legs: 'Push / Pull / Legs Split',
    four_day: '4-Day Performance Split',
    five_day: '5-Day Hypertrophy Split',
  };

  return {
    id: `plan-${Date.now()}`,
    title: splitTitleMap[params.splitType],
    splitType: params.splitType,
    goal: params.goal,
    difficulty: params.difficulty,
    days,
    createdAt: new Date().toISOString(),
  };
}
