-- ==============================================================
-- CRICKET HUSTLE — LIVE IPL AUCTION SYSTEM MIGRATION
-- Extends public.auctions & public.auction_players and adds
-- auction_teams, auction_registrations, auction_bids_log
-- with Supabase Realtime enabled.
-- ==============================================================

-- 0. Ensure base tables exist (in case initial schema.sql wasn't run yet)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'contributor',
  avatar_url TEXT,
  bio TEXT,
  twitter_handle TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.auctions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  season TEXT NOT NULL,
  edition TEXT,
  venue TEXT,
  date_str TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'live', 'completed')),
  total_purse_cr NUMERIC(8, 2) DEFAULT 1200.00,
  total_slots INT DEFAULT 200,
  overseas_slots INT DEFAULT 70,
  players_registered INT DEFAULT 0,
  players_sold INT DEFAULT 0,
  overview TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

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

-- 1. Extend public.auctions
ALTER TABLE public.auctions
  ADD COLUMN IF NOT EXISTS purse_per_team_cr NUMERIC(6, 2) NOT NULL DEFAULT 120.00,
  ADD COLUMN IF NOT EXISTS max_squad_size INT NOT NULL DEFAULT 25,
  ADD COLUMN IF NOT EXISTS max_overseas INT NOT NULL DEFAULT 8,
  ADD COLUMN IF NOT EXISTS current_set TEXT,
  ADD COLUMN IF NOT EXISTS current_player_id UUID,
  ADD COLUMN IF NOT EXISTS current_bid_cr NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS current_bidder_team TEXT,
  ADD COLUMN IF NOT EXISTS hammer_status TEXT NOT NULL DEFAULT 'idle'
    CHECK (hammer_status IN ('idle', 'bidding', 'going-once', 'going-twice', 'sold', 'unsold')),
  ADD COLUMN IF NOT EXISTS registration_open BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS mode TEXT NOT NULL DEFAULT 'verbal'
    CHECK (mode IN ('verbal', 'online')),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 2. Extend public.auction_players
ALTER TABLE public.auction_players
  ADD COLUMN IF NOT EXISTS is_overseas BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS rating INT DEFAULT 70,
  ADD COLUMN IF NOT EXISTS traits TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS ipl_avg NUMERIC(6, 2),
  ADD COLUMN IF NOT EXISTS ipl_sr NUMERIC(6, 2),
  ADD COLUMN IF NOT EXISTS ipl_econ NUMERIC(5, 2),
  ADD COLUMN IF NOT EXISTS ipl_hs TEXT,
  ADD COLUMN IF NOT EXISTS ipl_bb TEXT,
  ADD COLUMN IF NOT EXISTS sort_order INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS lot_number INT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_auction_players_auction_set
  ON public.auction_players(auction_id, set_name, sort_order);

CREATE INDEX IF NOT EXISTS idx_auction_players_status
  ON public.auction_players(auction_id, status);

-- 3. Per-Auction Franchise State
CREATE TABLE IF NOT EXISTS public.auction_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID NOT NULL REFERENCES public.auctions(id) ON DELETE CASCADE,
  team_code TEXT NOT NULL,
  team_name TEXT NOT NULL,
  logo TEXT,
  color TEXT DEFAULT '#E53935',
  purse_total_cr NUMERIC(6, 2) NOT NULL DEFAULT 120.00,
  purse_remaining_cr NUMERIC(6, 2) NOT NULL DEFAULT 120.00,
  squad_count INT NOT NULL DEFAULT 0,
  overseas_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(auction_id, team_code)
);

CREATE INDEX IF NOT EXISTS idx_auction_teams_auction
  ON public.auction_teams(auction_id);

-- 4. User Registrations for Auctions
CREATE TABLE IF NOT EXISTS public.auction_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID NOT NULL REFERENCES public.auctions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  display_name TEXT NOT NULL,
  email TEXT NOT NULL,
  requested_team_code TEXT,
  assigned_team_code TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(auction_id, email)
);

CREATE INDEX IF NOT EXISTS idx_auction_registrations_auction
  ON public.auction_registrations(auction_id, status);

-- 5. Immutable Bid & Hammer Audit Log
CREATE TABLE IF NOT EXISTS public.auction_bids_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID NOT NULL REFERENCES public.auctions(id) ON DELETE CASCADE,
  player_id UUID REFERENCES public.auction_players(id) ON DELETE SET NULL,
  team_code TEXT,
  amount_cr NUMERIC(6, 2),
  action TEXT NOT NULL
    CHECK (action IN ('start-lot', 'bid', 'going-once', 'going-twice', 'sold', 'unsold', 'undo', 'paddle-ping', 'note')),
  message TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_auction_bids_log_auction
  ON public.auction_bids_log(auction_id, created_at DESC);

-- 6. Row Level Security
ALTER TABLE public.auctions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auction_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auction_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auction_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auction_bids_log ENABLE ROW LEVEL SECURITY;

-- Drop old policies if re-running migration
DROP POLICY IF EXISTS "Public auctions read access" ON public.auctions;
DROP POLICY IF EXISTS "Public auction players read access" ON public.auction_players;
DROP POLICY IF EXISTS "Public auction teams read" ON public.auction_teams;
DROP POLICY IF EXISTS "Public auction bids read" ON public.auction_bids_log;
DROP POLICY IF EXISTS "Users read own registrations" ON public.auction_registrations;
DROP POLICY IF EXISTS "Users create own registrations" ON public.auction_registrations;
DROP POLICY IF EXISTS "Authenticated users paddle ping" ON public.auction_bids_log;
DROP POLICY IF EXISTS "Admin full access auctions" ON public.auctions;
DROP POLICY IF EXISTS "Admin full access auction_players" ON public.auction_players;
DROP POLICY IF EXISTS "Admin full access auction_teams" ON public.auction_teams;
DROP POLICY IF EXISTS "Admin full access auction_registrations" ON public.auction_registrations;
DROP POLICY IF EXISTS "Admin full access auction_bids_log" ON public.auction_bids_log;

-- Public Read
CREATE POLICY "Public auctions read access"
  ON public.auctions FOR SELECT USING (true);

CREATE POLICY "Public auction players read access"
  ON public.auction_players FOR SELECT USING (true);

CREATE POLICY "Public auction teams read"
  ON public.auction_teams FOR SELECT USING (true);

CREATE POLICY "Public auction bids read"
  ON public.auction_bids_log FOR SELECT USING (true);

-- Registrations: users see their own, authenticated users can register themselves
CREATE POLICY "Users read own registrations"
  ON public.auction_registrations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'editor')
  ));

CREATE POLICY "Users create own registrations"
  ON public.auction_registrations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Approved participants can send paddle pings
CREATE POLICY "Authenticated users paddle ping"
  ON public.auction_bids_log FOR INSERT
  TO authenticated
  WITH CHECK (
    action = 'paddle-ping' AND (
      EXISTS (
        SELECT 1 FROM public.auction_registrations r
        WHERE r.auction_id = auction_bids_log.auction_id
          AND r.user_id = auth.uid()
          AND r.status = 'approved'
      )
      OR EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'editor')
      )
    )
  );

-- Admin full access (profiles role check)
CREATE POLICY "Admin full access auctions"
  ON public.auctions FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'editor')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'editor')
  ));

CREATE POLICY "Admin full access auction_players"
  ON public.auction_players FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'editor')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'editor')
  ));

CREATE POLICY "Admin full access auction_teams"
  ON public.auction_teams FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'editor')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'editor')
  ));

CREATE POLICY "Admin full access auction_registrations"
  ON public.auction_registrations FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'editor')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'editor')
  ));

CREATE POLICY "Admin full access auction_bids_log"
  ON public.auction_bids_log FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'editor')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'editor')
  ));

-- 7. Enable Supabase Realtime for live auction sync
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'auctions'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.auctions;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'auction_players'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.auction_players;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'auction_teams'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.auction_teams;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'auction_bids_log'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.auction_bids_log;
  END IF;
END $$;
