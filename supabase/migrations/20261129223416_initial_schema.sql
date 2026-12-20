-- ==============================================================
-- CRICKET HUSTLE — SUPABASE POSTGRESQL PRODUCTION SCHEMA
-- ==============================================================

-- 1. Authors & Editorial Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'contributor', -- 'superadmin', 'editor', 'writer', 'contributor'
  avatar_url TEXT,
  bio TEXT,
  twitter_handle TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Articles Table
CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('ipl', 'team-india', 'trades', 'auction', 'opinions', 'match-analysis', 'interviews', 'breaking')),
  tags TEXT[] DEFAULT '{}',
  cover_image TEXT NOT NULL,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reading_time_mins INT DEFAULT 5,
  is_featured BOOLEAN DEFAULT FALSE,
  is_breaking BOOLEAN DEFAULT FALSE,
  is_trending BOOLEAN DEFAULT FALSE,
  views_count BIGINT DEFAULT 0,
  likes_count BIGINT DEFAULT 0,
  published_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_category ON public.articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_published_at ON public.articles(published_at DESC);

-- 3. IPL Trade Rumours & Transfers Table
CREATE TABLE IF NOT EXISTS public.trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  player_name TEXT NOT NULL,
  player_image TEXT,
  role TEXT NOT NULL CHECK (role IN ('Batsman', 'Bowler', 'All-Rounder', 'Wicket-Keeper')),
  country TEXT DEFAULT 'India',
  from_team TEXT NOT NULL,
  to_team TEXT NOT NULL,
  estimated_fee_cr NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
  status TEXT NOT NULL CHECK (status IN ('rumour', 'in-talks', 'advanced', 'confirmed', 'official', 'rejected')),
  confidence_score INT CHECK (confidence_score BETWEEN 0 AND 100),
  headline TEXT NOT NULL,
  summary TEXT NOT NULL,
  full_story TEXT NOT NULL,
  key_points TEXT[] DEFAULT '{}',
  timeline JSONB DEFAULT '[]'::JSONB,
  source TEXT DEFAULT 'Cricket Hustle Insider',
  reported_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trades_slug ON public.trades(slug);
CREATE INDEX IF NOT EXISTS idx_trades_status ON public.trades(status);

-- 4. Auctions Table
CREATE TABLE IF NOT EXISTS public.auctions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  season TEXT NOT NULL,
  edition TEXT,
  venue TEXT,
  date_str TEXT,
  status TEXT NOT NULL CHECK (status IN ('upcoming', 'live', 'completed')),
  total_purse_cr NUMERIC(8, 2) DEFAULT 1200.00,
  total_slots INT DEFAULT 200,
  overseas_slots INT DEFAULT 70,
  players_registered INT DEFAULT 0,
  players_sold INT DEFAULT 0,
  overview TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Auction Players Table
CREATE TABLE IF NOT EXISTS public.auction_players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID REFERENCES public.auctions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  role TEXT NOT NULL,
  age INT,
  base_price_cr NUMERIC(6, 2) NOT NULL DEFAULT 2.00,
  sold_price_cr NUMERIC(6, 2),
  sold_to_team TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'bidding', 'sold', 'unsold')),
  set_name TEXT NOT NULL,
  ipl_matches INT DEFAULT 0,
  ipl_runs INT DEFAULT 0,
  ipl_wickets INT DEFAULT 0,
  image TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. YouTube Videos Table
CREATE TABLE IF NOT EXISTS public.videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  youtube_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('long', 'short', 'podcast')),
  category TEXT NOT NULL CHECK (category IN ('analysis', 'trade-talk', 'match-preview', 'interview', 'reaction')),
  thumbnail TEXT NOT NULL,
  duration TEXT NOT NULL,
  views TEXT DEFAULT '0',
  description TEXT,
  published_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Fan Engagement Polls & Votes
CREATE TABLE IF NOT EXISTS public.polls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  category TEXT NOT NULL,
  total_votes BIGINT DEFAULT 0,
  options JSONB NOT NULL DEFAULT '[]'::JSONB, -- Array of { id, text, votes }
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.poll_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID REFERENCES public.polls(id) ON DELETE CASCADE,
  user_ip_or_id TEXT NOT NULL,
  option_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(poll_id, user_ip_or_id)
);

-- 8. Row Level Security (RLS) Setup
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auctions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auction_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.polls ENABLE ROW LEVEL SECURITY;

-- Public Read Policies
CREATE POLICY "Public articles read access" ON public.articles FOR SELECT USING (true);
CREATE POLICY "Public trades read access" ON public.trades FOR SELECT USING (true);
CREATE POLICY "Public auctions read access" ON public.auctions FOR SELECT USING (true);
CREATE POLICY "Public auction players read access" ON public.auction_players FOR SELECT USING (true);
CREATE POLICY "Public videos read access" ON public.videos FOR SELECT USING (true);
CREATE POLICY "Public polls read access" ON public.polls FOR SELECT USING (true);

-- Admin Write Policies (Based on auth.jwt()->>'role')
CREATE POLICY "Admin full access articles" ON public.articles FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access trades" ON public.trades FOR ALL TO authenticated USING (true);
