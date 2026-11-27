import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { FitCoreProvider } from './context/FitCoreContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastContainer } from './components/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import {
  AboutPage,
  ContactPage,
  FeaturesPage,
  PrivacyPage,
  TermsPage,
} from './pages/PublicPages';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
} from './pages/AuthPages';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import {
  BodyAnalysisPage,
  CalorieCalculatorPage,
} from './pages/BodyAnalysisPages';
import {
  FoodDiaryPage,
  NutritionPage,
} from './pages/NutritionPages';
import {
  DietPlannerPage,
  GroceryListPage,
} from './pages/PlanningPages';
import {
  ExerciseLibraryPage,
  WorkoutPlannerPage,
} from './pages/WorkoutPages';
import {
  AiCoachPage,
  FoodScannerPage,
} from './pages/AiPages';
import {
  BodyMeasurementsPage,
  ProgressPage,
} from './pages/ProgressPages';
import {
  ReportsPage,
  SleepRecoveryPage,
} from './pages/RecoveryReportsPages';
import {
  ProfilePage,
  SettingsPage,
} from './pages/AccountPages';

export default function App() {
  return (
    <ThemeProvider>
      <FitCoreProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />

            {/* Authenticated Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/body-analysis" element={<ProtectedRoute><BodyAnalysisPage /></ProtectedRoute>} />
            <Route path="/calorie-calculator" element={<ProtectedRoute><CalorieCalculatorPage /></ProtectedRoute>} />
            <Route path="/nutrition" element={<ProtectedRoute><NutritionPage /></ProtectedRoute>} />
            <Route path="/food-diary" element={<ProtectedRoute><FoodDiaryPage /></ProtectedRoute>} />
            <Route path="/diet-planner" element={<ProtectedRoute><DietPlannerPage /></ProtectedRoute>} />
            <Route path="/workout-planner" element={<ProtectedRoute><WorkoutPlannerPage /></ProtectedRoute>} />
            <Route path="/exercise-library" element={<ProtectedRoute><ExerciseLibraryPage /></ProtectedRoute>} />
            <Route path="/progress" element={<ProtectedRoute><ProgressPage /></ProtectedRoute>} />
            <Route path="/body-measurements" element={<ProtectedRoute><BodyMeasurementsPage /></ProtectedRoute>} />
            <Route path="/food-scanner" element={<ProtectedRoute><FoodScannerPage /></ProtectedRoute>} />
            <Route path="/ai-coach" element={<ProtectedRoute><AiCoachPage /></ProtectedRoute>} />
            <Route path="/grocery-list" element={<ProtectedRoute><GroceryListPage /></ProtectedRoute>} />
            <Route path="/sleep-recovery" element={<ProtectedRoute><SleepRecoveryPage /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </FitCoreProvider>
    </ThemeProvider>
  );
}
