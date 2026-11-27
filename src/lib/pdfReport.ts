import { jsPDF } from 'jspdf';
import type {
  BodyAnalysisResult,
  BodyMetricEntry,
  FoodDiaryEntry,
  SleepRecoveryLog,
  UserProfile,
  WorkoutSessionLog,
} from '../types/fitness';
import { kgToLb } from './calculations';

export function generateMonthlyFitnessPdf(params: {
  profile: UserProfile;
  analysis: BodyAnalysisResult;
  dateFrom: string;
  dateTo: string;
  diaryEntries: FoodDiaryEntry[];
  bodyMetrics: BodyMetricEntry[];
  workoutSessions: WorkoutSessionLog[];
  sleepLogs: SleepRecoveryLog[];
}): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const isImperial = params.profile.preferredUnits === 'imperial';
  const weightUnit = isImperial ? 'lb' : 'kg';
  const fmtWeight = (kg: number) => (isImperial ? `${kgToLb(kg)} lb` : `${kg.toFixed(1)} kg`);

  let y = 52;
  doc.setFillColor(12, 14, 17);
  doc.rect(0, 0, 595, 92, 'F');
  doc.setTextColor(163, 230, 53);
  doc.setFontSize(22);
  doc.text('FITCORE', 42, 42);
  doc.setTextColor(241, 245, 249);
  doc.setFontSize(11);
  doc.text('Personal Fitness & Nutrition Summary Report', 42, 62);
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(9);
  doc.text(`Date Range: ${params.dateFrom} to ${params.dateTo}   |   Units: ${weightUnit.toUpperCase()}`, 42, 78);

  y = 124;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.text('1. Athlete Profile & Metabolic Targets', 42, y);
  y += 18;
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text(`Name: ${params.profile.fullName || 'FITCORE Member'}   |   Objective: ${params.profile.objective.replace('_', ' ')}`, 42, y);
  y += 16;
  doc.text(
    `Current Weight: ${fmtWeight(params.profile.currentWeightKg)}   |   Target Weight: ${fmtWeight(params.profile.targetWeightKg)}   |   BMI: ${params.analysis.bmi} (${params.analysis.bmiCategory})`,
    42,
    y
  );
  y += 16;
  doc.text(
    `BMR (Mifflin-St Jeor): ${params.analysis.bmrKcal} kcal   |   Estimated TDEE: ${params.analysis.tdeeKcal} kcal   |   Target: ${params.analysis.targetCalories} kcal/day`,
    42,
    y
  );
  y += 16;
  doc.text(
    `Daily Macro Targets: Protein ${params.analysis.proteinGrams}g  |  Carbs ${params.analysis.carbsGrams}g  |  Fat ${params.analysis.fatGrams}g  |  Fiber ${params.analysis.fiberGrams}g`,
    42,
    y
  );

  // Filter period data
  const periodDiary = params.diaryEntries.filter((e) => e.entryDate >= params.dateFrom && e.entryDate <= params.dateTo);
  const periodWorkouts = params.workoutSessions.filter((w) => w.sessionDate >= params.dateFrom && w.sessionDate <= params.dateTo);
  const periodSleep = params.sleepLogs.filter((s) => s.logDate >= params.dateFrom && s.logDate <= params.dateTo);
  const periodMetrics = params.bodyMetrics.filter((m) => m.recordedOn >= params.dateFrom && m.recordedOn <= params.dateTo);

  y += 32;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.text('2. Period Consistency Summary', 42, y);
  y += 18;
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);

  const uniqueDaysLogged = new Set(periodDiary.map((d) => d.entryDate)).size;
  const totalPeriodCalories = periodDiary.reduce((s, d) => s + d.calories, 0);
  const totalPeriodProtein = periodDiary.reduce((s, d) => s + d.proteinG, 0);
  const avgCalories = uniqueDaysLogged ? Math.round(totalPeriodCalories / uniqueDaysLogged) : 0;
  const avgProtein = uniqueDaysLogged ? Math.round(totalPeriodProtein / uniqueDaysLogged) : 0;

  doc.text(`Food Diary Days Logged: ${uniqueDaysLogged}   |   Avg Intake: ${avgCalories} kcal/day   |   Avg Protein: ${avgProtein} g/day`, 42, y);
  y += 16;
  const completedWorkouts = periodWorkouts.filter((w) => w.completed).length;
  doc.text(`Workout Sessions Recorded: ${periodWorkouts.length}   |   Completed Sessions: ${completedWorkouts}`, 42, y);
  y += 16;
  const avgSleep = periodSleep.length
    ? (periodSleep.reduce((s, l) => s + l.durationHours, 0) / periodSleep.length).toFixed(1)
    : 'N/A';
  doc.text(`Sleep Entries: ${periodSleep.length}   |   Average Sleep Duration: ${avgSleep} hrs`, 42, y);

  y += 32;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.text('3. Recorded Body Measurements in Range', 42, y);
  y += 18;
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);

  if (periodMetrics.length === 0) {
    doc.text('No body measurement entries recorded in the selected date range.', 42, y);
    y += 16;
  } else {
    periodMetrics.slice(0, 12).forEach((m) => {
      doc.text(
        `${m.recordedOn} — Weight: ${fmtWeight(m.weightKg)}${m.waistCm ? ` | Waist: ${m.waistCm} cm` : ''}${m.bodyFatPct ? ` | Est. Body Fat: ${m.bodyFatPct}%` : ''}`,
        42,
        y
      );
      y += 14;
    });
  }

  y += 24;
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Disclaimer: Calculations are evidence-informed estimates for educational fitness planning and are not medical diagnoses or guaranteed outcomes.',
    42,
    y,
    { maxWidth: 510 }
  );

  doc.save(`FITCORE-Report-${params.dateFrom}-to-${params.dateTo}.pdf`);
}
