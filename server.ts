import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Simple in-memory rate limiter for AI & sensitive endpoints
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const record = rateLimitStore.get(key);
    if (!record || now > record.resetAt) {
      rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (record.count >= maxRequests) {
      res.status(429).json({
        error: 'Too many requests. Please wait a moment before trying again.',
      });
      return;
    }
    record.count += 1;
    next();
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getSupabaseServerConfig() {
  const url = process.env.VITE_SUPABASE_URL?.trim() || '';
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY?.trim() || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
  return { url, anonKey, serviceKey };
}

interface AuthenticatedRequest extends Request {
  verifiedUserId?: string;
}

async function requireAuthOrSandbox(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const { url, anonKey, serviceKey } = getSupabaseServerConfig();
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (url && (serviceKey || anonKey)) {
    if (!token) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    try {
      const supabaseServer = createClient(url, serviceKey || anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await supabaseServer.auth.getUser(token);
      if (error || !data?.user) {
        res.status(401).json({ error: 'Invalid or expired session token.' });
        return;
      }
      req.verifiedUserId = data.user.id;
      next();
      return;
    } catch {
      res.status(401).json({ error: 'Unable to verify authentication session.' });
      return;
    }
  }

  // When Supabase is not configured yet, require explicit sandbox opt-in header
  if (req.headers['x-fitcore-sandbox'] === 'true') {
    req.verifiedUserId = 'preview-sandbox';
    next();
    return;
  }

  res.status(401).json({
    error: 'Authentication is required. Configure Supabase or enter Preview Sandbox mode.',
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);

  app.use(express.json({ limit: '6mb' }));

  // Basic security headers (iFrame compatible for AI Studio preview)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    const sb = getSupabaseServerConfig();
    res.json({
      ok: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      supabaseConfigured: Boolean(sb.url && sb.anonKey),
      supabaseAdminConfigured: Boolean(sb.url && sb.serviceKey),
    });
  });

  // Food Photo Scanner using Gemini (gemini-4-hydrogen)
  app.post(
    '/api/ai/food-scan',
    rateLimit(15, 5 * 60 * 1000),
    requireAuthOrSandbox,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const ai = getGeminiClient();
        if (!ai) {
          res.status(503).json({
            error:
              'Gemini AI is not configured on the server. Use manual food search to log your meal.',
          });
          return;
        }

        const { imageBase64, mimeType, mealNotes } = req.body ?? {};
        const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (typeof mimeType !== 'string' || !allowedMimeTypes.includes(mimeType)) {
          res.status(400).json({
            error: 'Unsupported image format. Please upload a JPEG, PNG, or WebP photo.',
          });
          return;
        }
        if (typeof imageBase64 !== 'string' || imageBase64.length < 50) {
          res.status(400).json({ error: 'Valid image data is required.' });
          return;
        }

        const approxBytes = Math.ceil((imageBase64.length * 3) / 4);
        if (approxBytes > 4 * 1024 * 1024) {
          res.status(400).json({
            error: 'Image exceeds the 4 MB limit. Please choose a smaller photograph.',
          });
          return;
        }

        const cleanNotes =
          typeof mealNotes === 'string' ? mealNotes.slice(0, 240).trim() : '';

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: imageBase64,
                },
              },
              {
                text: `Identify the visible foods and estimate reasonable portion sizes and approximate macronutrients. Pay special attention to South Asian / Pakistani dishes (roti, chapati, paratha, daal, biryani, chicken curry, raita/dahi, kabab, rice) as well as international dishes. ${
                  cleanNotes ? `User context: ${cleanNotes}` : ''
                }`,
              },
            ],
          },
          config: {
            systemInstruction:
              'You are a nutrition estimation assistant. Photo-based macro estimates are approximate, never exact. Return realistic portion estimates and clearly mark any hidden cooking oil/ghee uncertainty in confidenceNote.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: {
                  type: Type.STRING,
                  description: 'Brief 1-sentence visual description of the meal.',
                },
                disclaimer: {
                  type: Type.STRING,
                  description: 'Short reminder that visual estimates are approximate.',
                },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      foodName: { type: Type.STRING },
                      portionEstimate: { type: Type.STRING },
                      calories: { type: Type.NUMBER },
                      proteinG: { type: Type.NUMBER },
                      carbsG: { type: Type.NUMBER },
                      fatG: { type: Type.NUMBER },
                      fiberG: { type: Type.NUMBER },
                      confidenceNote: { type: Type.STRING },
                    },
                    required: [
                      'foodName',
                      'portionEstimate',
                      'calories',
                      'proteinG',
                      'carbsG',
                      'fatG',
                    ],
                  },
                },
              },
              required: ['summary', 'disclaimer', 'items'],
            },
          },
        });

        const parsed = JSON.parse(response.text || '{}');
        res.json({
          summary: parsed.summary || 'Meal analyzed',
          disclaimer:
            parsed.disclaimer ||
            'Visual food recognition provides approximate estimates. Please confirm or adjust portions before logging.',
          items: Array.isArray(parsed.items) ? parsed.items : [],
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to analyze food photo right now.';
        res.status(502).json({
          error: `Food recognition failed: ${message}. You can manually search and log foods in your Food Diary.`,
        });
      }
    }
  );

  // AI Fitness Coach using Gemini (gemini-4-hydrogen)
  app.post(
    '/api/ai/coach',
    rateLimit(25, 5 * 60 * 1000),
    requireAuthOrSandbox,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const ai = getGeminiClient();
        if (!ai) {
          res.status(503).json({
            error:
              'Gemini AI Coach is currently unavailable because GEMINI_API_KEY is not configured on the server.',
          });
          return;
        }

        const { question, history, userContext } = req.body ?? {};
        if (typeof question !== 'string' || question.trim().length < 2 || question.length > 1500) {
          res.status(400).json({
            error: 'Please enter a clear question between 2 and 1,500 characters.',
          });
          return;
        }

        const safeHistory = Array.isArray(history)
          ? history
              .slice(-8)
              .filter(
                (m) =>
                  m &&
                  (m.role === 'user' || m.role === 'assistant') &&
                  typeof m.content === 'string'
              )
              .map((m) => `${m.role === 'user' ? 'User' : 'Coach'}: ${m.content.slice(0, 600)}`)
              .join('\n')
          : '';

        const contextBlock = userContext
          ? JSON.stringify(userContext).slice(0, 4000)
          : 'No personal metrics shared.';

        const prompt = `${
          safeHistory ? `Recent conversation:\n${safeHistory}\n\n` : ''
        }Permitted User Fitness Context (actual logged records & deterministic targets only):\n${contextBlock}\n\nUser Question: ${question.trim()}`;

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction: `You are FITCORE AI Coach, an evidence-informed fitness and nutrition advisor.
Strict Safety & Honesty Rules:
1. Never fabricate user history, workouts, or measurements not present in the Permitted User Fitness Context. If history is empty, say so plainly.
2. Distinguish between logged records and estimates (such as TDEE or meal approximations).
3. Support Pakistani and international dietary habits practically (e.g., eggs, daal, roti, chicken, dahi, seasonal sabzi) when asked for affordable meals or grocery lists.
4. Never diagnose diseases, prescribe medical treatment, or suggest steroids, PEDs, dangerous fat burners, or extreme starvation diets.
5. For pain, injuries, pregnancy, eating disorder concerns, or medical conditions, direct the user to a qualified physician, physical therapist, or registered dietitian.
6. Format answers cleanly with concise headings and bullet points.`,
          },
        });

        res.json({
          reply:
            response.text?.trim() ||
            'I could not generate a response right now. Please try asking again.',
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'AI service error.';
        res.status(502).json({
          error: `AI Coach is temporarily unavailable (${message}). Please try again shortly.`,
        });
      }
    }
  );

  // Account deletion endpoint (requires verified Supabase user + server-side service role key)
  app.post(
    '/api/account/delete',
    rateLimit(5, 15 * 60 * 1000),
    requireAuthOrSandbox,
    async (req: AuthenticatedRequest, res: Response) => {
      const sb = getSupabaseServerConfig();
      if (!sb.url || !sb.serviceKey || !req.verifiedUserId || req.verifiedUserId === 'preview-sandbox') {
        res.status(501).json({
          error:
            'Full server-side account deletion requires SUPABASE_SERVICE_ROLE_KEY and an authenticated Supabase user.',
        });
        return;
      }

      try {
        const supabaseAdmin = createClient(sb.url, sb.serviceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const userId = req.verifiedUserId;

        // Clean up private storage folders
        for (const bucket of ['progress-photos', 'profile-avatars']) {
          const { data: files } = await supabaseAdmin.storage.from(bucket).list(userId);
          if (files && files.length > 0) {
            const paths = files.map((f) => `${userId}/${f.name}`);
            await supabaseAdmin.storage.from(bucket).remove(paths);
          }
        }

        const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
        if (error) {
          res.status(500).json({ error: error.message });
          return;
        }

        res.json({ ok: true, message: 'Account and associated personal records removed.' });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to delete account.',
        });
      }
    }
  );

  // Vite middleware in dev / static dist in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FITCORE server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
