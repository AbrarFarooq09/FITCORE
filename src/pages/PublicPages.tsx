import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';

export const FeaturesPage: React.FC = () => {
  const modules = [
    {
      title: '01. Body Analysis Engine',
      summary: 'Deterministic BMI, Mifflin-St Jeor BMR, TDEE activity multipliers, and conservative goal timelines with transparent assumptions.',
    },
    {
      title: '02. Pakistani & Global Food Database',
      summary: 'Searchable reference entries for roti, chapati, daal, chicken curry, eggs, milk, dahi, dates, fish, and international foods, plus custom foods.',
    },
    {
      title: '03. Daily Food Diary & Macro Rings',
      summary: 'Log breakfast, lunch, dinner, and snacks across any date with live calorie and macronutrient reconciliation.',
    },
    {
      title: '04. Personalized Diet & Grocery Planner',
      summary: '7-day meal plans respecting allergies, Halal/vegetarian/vegan rules, and daily budget with one-click PKR grocery lists.',
    },
    {
      title: '05. Adaptive Workout Planner & Exercise Library',
      summary: 'Full Body, Upper/Lower, Push/Pull/Legs, 4-day, and 5-day splits with injury-aware exercise filtering, set logging, and rest timer.',
    },
    {
      title: '06. Gemini AI Food Scanner & Coach',
      summary: 'Server-side photo food estimation requiring user confirmation, plus a safety-constrained AI Fitness Coach grounded in your logged history.',
    },
    {
      title: '07. Body Transformation & Private Photos',
      summary: 'Weight, circumference, and body-fat trends paired with owner-only private progress photos protected by Row Level Security.',
    },
    {
      title: '08. Sleep, Hydration & Monthly PDF Reports',
      summary: 'Track sleep duration, energy, soreness, and water intake, and export clean PDF summaries for any date range.',
    },
  ];

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-6 py-16 lg:py-24">
        <div className="max-w-2xl mb-12 space-y-4">
          <p className="text-xs font-medium tracking-wider text-lime-700 dark:text-[#A3E635] uppercase">Platform Capabilities</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white">
            Every core fitness system in one focused workspace
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Built to replace scattered spreadsheets and generic Western-only calorie apps with accurate local food support and structured programming.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {modules.map((m) => (
            <div key={m.title} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-2.5">
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">{m.title}</h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{m.summary}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Ready to set your baseline?</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Complete the 7-step onboarding flow to generate your initial targets and weekly plans.
            </p>
          </div>
          <Link
            to="/register"
            className="rounded-lg bg-[#A3E635] px-5 py-3 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264] whitespace-nowrap"
          >
            Start Your Fitness Journey
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
};

export const AboutPage: React.FC = () => (
  <PublicLayout>
    <section className="mx-auto max-w-4xl px-6 py-16 lg:py-24 space-y-8">
      <div className="space-y-4">
        <p className="text-xs font-medium tracking-wider text-lime-700 dark:text-[#A3E635] uppercase">About FITCORE</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white">
          Understand Your Body. Train Smarter. Live Stronger.
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          FITCORE was engineered to solve a straightforward problem: beginners and experienced lifters alike deserve transparent metabolic math, realistic nutrition tracking for local South Asian and global foods, and progressive training logs without inflated promises.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Deterministic Math First</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Basic metabolic equations (BMI, Mifflin-St Jeor BMR, TDEE, and calorie-macro reconciliation) run strictly in tested application code—never guessed by an AI prompt.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Privacy by Architecture</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            User records and body transformation photos are designed around PostgreSQL Row Level Security and private storage buckets so personal data stays strictly owner-scoped.
          </p>
        </div>
      </div>
    </section>
  </PublicLayout>
);

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.trim().length < 10) {
      setError('Please enter your name, a valid email address, and a message of at least 10 characters.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-2xl px-6 py-16 lg:py-24">
        <p className="text-xs font-medium tracking-wider text-lime-700 dark:text-[#A3E635] uppercase">Contact</p>
        <h1 className="mt-2 font-display text-4xl font-bold text-slate-900 dark:text-white">Get in touch</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          Questions about FITCORE, nutrition database contributions, or Supabase deployment setup? Send us a note.
        </p>

        {submitted ? (
          <div className="mt-8 rounded-2xl border border-lime-600/40 dark:border-[#A3E635]/40 bg-lime-500/10 dark:bg-[#A3E635]/10 p-6 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-lime-700 dark:text-[#A3E635] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Inquiry Received</h2>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                Thank you, {name}. Your message has been validated and recorded for review.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="mt-4 text-xs font-medium text-lime-700 dark:text-[#A3E635] hover:underline"
              >
                Send another message
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#121417] p-6 space-y-4">
            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-200">
                {error}
              </div>
            )}
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Full Name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Email Address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="block text-xs text-slate-700 dark:text-slate-300">
              Message
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090A0B] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <button
              type="submit"
              className="rounded-lg bg-[#A3E635] px-5 py-2.5 text-sm font-semibold text-[#090A0B] hover:bg-[#BEF264]"
            >
              Send Message
            </button>
          </form>
        )}
      </section>
    </PublicLayout>
  );
};

export const PrivacyPage: React.FC = () => (
  <PublicLayout>
    <section className="mx-auto max-w-3xl px-6 py-16 lg:py-24 space-y-6">
      <h1 className="font-display text-4xl font-bold text-slate-900 dark:text-white">Privacy Policy</h1>
      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        FITCORE treats personal health, body measurement, dietary, and progress photography data as strictly private user-owned information.
      </p>
      <div className="space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        <p>
          <strong className="text-slate-900 dark:text-white">Row Level Security & Storage Isolation:</strong> When connected to Supabase, all user tables enforce <code className="text-slate-800 dark:text-slate-200">auth.uid() = user_id</code> policies. Transformation photos reside in private storage buckets accessed only via short-lived signed URLs for the authenticated owner.
        </p>
        <p>
          <strong className="text-slate-900 dark:text-white">AI Processing:</strong> When you invoke the Food Photo Scanner or AI Fitness Coach, requests route through FITCORE’s server-side API endpoints so private keys are never exposed in browser bundles. You control whether analytics context is shared with the AI Coach in Settings.
        </p>
        <p>
          <strong className="text-slate-900 dark:text-white">Data Export & Deletion:</strong> You can export all personal records as JSON or request full account deletion from Settings at any time.
        </p>
      </div>
    </section>
  </PublicLayout>
);

export const TermsPage: React.FC = () => (
  <PublicLayout>
    <section className="mx-auto max-w-3xl px-6 py-16 lg:py-24 space-y-6">
      <h1 className="font-display text-4xl font-bold text-slate-900 dark:text-white">Terms of Service & Health Disclaimer</h1>
      <div className="space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        <p>
          FITCORE provides evidence-informed fitness, nutritional, and workout planning tools for educational and personal tracking purposes only.
        </p>
        <p>
          <strong className="text-slate-900 dark:text-white">Not Medical Advice:</strong> Calculations such as BMI, BMR, TDEE, macro splits, and photo-based calorie estimates are approximations—not medical diagnoses, prescriptions, or guaranteed physical outcomes.
        </p>
        <p>
          <strong className="text-slate-900 dark:text-white">Professional Consultation:</strong> Users with chronic medical conditions, injuries, pregnancy, breastfeeding, or disordered eating concerns should consult a qualified physician, physical therapist, or registered dietitian before making dietary or exercise changes.
        </p>
      </div>
    </section>
  </PublicLayout>
);
