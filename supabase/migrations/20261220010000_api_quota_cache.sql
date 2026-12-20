-- ==============================================================
-- CRICKET HUSTLE — EXTERNAL API CACHE & HARD 99/DAY QUOTA GUARD
-- Persists cached responses & daily hit counter across serverless
-- cold starts on Vercel so free-tier APIs never exceed 99/day.
-- ==============================================================

CREATE TABLE IF NOT EXISTS public.api_cache (
  cache_key TEXT PRIMARY KEY,
  payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  day_utc TEXT NOT NULL DEFAULT TO_CHAR(NOW() AT TIME ZONE 'UTC', 'YYYY-MM-DD'),
  daily_calls INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.api_cache ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read api_cache" ON public.api_cache;
CREATE POLICY "Public read api_cache"
  ON public.api_cache FOR SELECT USING (true);
