export type HammerStatus =
  | "idle"
  | "bidding"
  | "going-once"
  | "going-twice"
  | "sold"
  | "unsold";

export type AuctionEventStatus = "upcoming" | "live" | "completed";
export type AuctionPlayerStatus = "upcoming" | "bidding" | "sold" | "unsold";
export type RegistrationStatus = "pending" | "approved" | "rejected";
export type BidLogAction =
  | "start-lot"
  | "bid"
  | "going-once"
  | "going-twice"
  | "sold"
  | "unsold"
  | "undo"
  | "paddle-ping"
  | "note";

export interface LiveAuction {
  id: string;
  title: string;
  slug: string;
  season: string;
  edition: string | null;
  venue: string | null;
  date_str: string | null;
  status: AuctionEventStatus;
  total_purse_cr: number;
  purse_per_team_cr: number;
  max_squad_size: number;
  max_overseas: number;
  total_slots: number;
  overseas_slots: number;
  players_registered: number;
  players_sold: number;
  overview: string | null;
  current_set: string | null;
  current_player_id: string | null;
  current_bid_cr: number;
  current_bidder_team: string | null;
  hammer_status: HammerStatus;
  registration_open: boolean;
  mode: "verbal" | "online";
  created_at: string;
  updated_at?: string;
}

export interface LiveAuctionPlayer {
  id: string;
  auction_id: string;
  name: string;
  country: string;
  role: string;
  age: number | null;
  base_price_cr: number;
  sold_price_cr: number | null;
  sold_to_team: string | null;
  status: AuctionPlayerStatus;
  set_name: string;
  is_overseas: boolean;
  rating: number | null;
  traits: string[];
  ipl_matches: number;
  ipl_runs: number;
  ipl_wickets: number;
  ipl_avg: number | null;
  ipl_sr: number | null;
  ipl_econ: number | null;
  ipl_hs: string | null;
  ipl_bb: string | null;
  image: string | null;
  sort_order: number;
  lot_number: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface LiveAuctionTeam {
  id: string;
  auction_id: string;
  team_code: string;
  team_name: string;
  logo: string | null;
  color: string;
  purse_total_cr: number;
  purse_remaining_cr: number;
  squad_count: number;
  overseas_count: number;
}

export interface AuctionRegistration {
  id: string;
  auction_id: string;
  user_id: string | null;
  display_name: string;
  email: string;
  requested_team_code: string | null;
  assigned_team_code: string | null;
  status: RegistrationStatus;
  notes: string | null;
  created_at: string;
}

export interface AuctionBidLog {
  id: string;
  auction_id: string;
  player_id: string | null;
  team_code: string | null;
  amount_cr: number | null;
  action: BidLogAction;
  message: string | null;
  created_by: string | null;
  created_at: string;
}
