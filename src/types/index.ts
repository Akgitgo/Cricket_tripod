export type ArticleCategory =
  | "ipl"
  | "team-india"
  | "trades"
  | "auction"
  | "opinions"
  | "match-analysis"
  | "interviews"
  | "breaking";

export interface Author {
  id: string;
  name: string;
  role: string;
  avatar: string;
  bio?: string;
  twitter?: string;
}

export interface Article {
  id: string;
  title: string;
  title_hi?: string;
  slug: string;
  summary: string;
  summary_hi?: string;
  content: string;
  content_hi?: string;
  category: ArticleCategory;
  tags: string[];
  cover_image: string;
  author: Author;
  reading_time_mins: number;
  published_at: string;
  updated_at?: string;
  is_featured?: boolean;
  is_breaking?: boolean;
  is_trending?: boolean;
  is_sample: boolean;
  views_count?: number;
  likes_count?: number;
}

export type TradeStatus =
  | "CONFIRMED"
  | "OFFICIALLY REPORTED"
  | "ADVANCED DISCUSSIONS"
  | "RUMOURED"
  | "SPECULATION"
  | "REJECTED";

export interface TradeRumour {
  id: string;
  slug: string;
  player_name: string;
  player_image: string;
  role: "Batsman" | "Bowler" | "All-Rounder" | "Wicket-Keeper";
  country: string;
  from_team: string; // Team Code e.g. "MI", "CSK"
  to_team: string; // Team Code e.g. "RCB"
  estimated_fee_cr: number;
  status: TradeStatus;
  confidence_score: number; // 0 - 100%
  headline: string;
  headline_hi?: string;
  summary: string;
  summary_hi?: string;
  full_story: string;
  reported_at: string;
  source: string;
  key_points: string[];
  timeline: {
    date: string;
    stage: string;
    description: string;
  }[];
  is_sample: boolean; // Identifies illustrative sample data
}

export interface IPLTeam {
  id: string;
  name: string;
  code: string;
  short_name: string;
  primary_color: string;
  secondary_color: string;
  logo: string;
  titles: number[];
  home_venue: string;
  captain: string;
  coach: string;
  remaining_purse_cr: number;
  squad_count: number;
}

export interface AuctionPlayer {
  id: string;
  name: string;
  country: string;
  role: "Batsman" | "Bowler" | "All-Rounder" | "Wicket-Keeper";
  age: number;
  base_price_cr: number;
  sold_price_cr?: number;
  sold_to_team?: string;
  status: "upcoming" | "bidding" | "sold" | "unsold";
  set_name: string;
  ipl_matches: number;
  ipl_runs?: number;
  ipl_wickets?: number;
  image: string;
}

export interface AuctionEvent {
  id: string;
  title: string;
  slug: string;
  season: string;
  edition: string;
  venue: string;
  date: string;
  status: "live" | "upcoming" | "completed";
  total_purse_cr: number;
  total_slots: number;
  overseas_slots: number;
  players_registered: number;
  players_sold: number;
  top_buys: {
    player: string;
    team: string;
    amount_cr: number;
  }[];
  overview: string;
  rules?: string[];
  is_sample: boolean;
}

export interface CricketVideo {
  id: string;
  title: string;
  slug: string;
  youtube_id: string;
  type: "long" | "short" | "podcast";
  category: "analysis" | "trade-talk" | "match-preview" | "interview" | "reaction";
  thumbnail: string;
  duration: string;
  views: string;
  published_at: string;
  description: string;
  is_sample: boolean;
}

export interface PollOption {
  id: string;
  text: string;
  text_hi?: string;
  votes: number;
}

export interface FanPoll {
  id: string;
  question: string;
  question_hi?: string;
  category: string;
  options: PollOption[];
  total_votes: number;
  created_at: string;
  expires_at: string;
  user_voted_id?: string;
  is_demo: boolean;
}

export interface LiveMatchSnippet {
  id: string;
  series: string;
  match_number: string;
  team_a: {
    code: string;
    name: string;
    score: string;
    overs?: string;
    flag: string;
  };
  team_b: {
    code: string;
    name: string;
    score: string;
    overs?: string;
    flag: string;
  };
  status_text: string;
  is_live: boolean;
  venue: string;
}
