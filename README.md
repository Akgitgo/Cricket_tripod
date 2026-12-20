# Cricket Hustle — Sports Media Platform

**Cricket Hustle** is a modern, high-octane cricket digital media platform and intelligence hub inspired by CricTracker's structural breadth and newsroom authority, built with an original premium sports newsroom visual identity.

---

## 🎨 Visual Identity & Design Tokens

- **Atmosphere:** Dark sports newsroom broadcast aesthetic
- **Base Background:** Deep charcoal (`#090a0d`, `#0d0f12`, `#12151b`)
- **Primary Accent:** Hustle Crimson Red (`#ff1b44`) with high-voltage glow
- **Secondary Accents:** Gold (`#f59e0b`), Team India Sky Blue (`#0284c7`), Emerald Green (`#10b981`)
- **Typography:** Space Grotesk (Editorial Headlines) & Inter (Body Prose)
- **Visuals:** High-resolution cricket match imagery, franchise color badges, live hammer status indicators

---

## 🚀 Public Routes Implemented (Phase 1)

| Route | Purpose & Key Features |
|---|---|
| `/` | Dynamic Homepage: Live match ticker, lead editorial story, secondary radar cards, trade tracker widget, fan poll, and Hustle TV video desk |
| `/ipl` | IPL Hub: 10 Franchise filter cards, purse meters, squad sizes, and franchise-specific newsfeeds |
| `/trades` | Dedicated IPL Trade Tracker: Status labels (*Rumour*, *In Talks*, *Advanced*, *Confirmed*, *Official*, *Rejected*), confidence rating meters, search filter |
| `/trades/[slug]` | Individual Trade Intel Dossier: Player bio, from/to franchise corridor, valuation, key takeaways, and chronological rumour timeline |
| `/team-india` | Men in Blue Tactical HQ: WTC campaign metrics, Gautam Gambhir tactics, and international match reports |
| `/auction` | Mega Auction Headquarters: Marquee buy records, set filters, and interactive live Virtual Bid Simulator |
| `/auction/[slug]` | Specific Auction Editions: Jeddah Mega Auction and Fan Simulation War Rooms |
| `/news/[slug]` | SEO-Optimized Article Detail: Author bios, reading time, share actions, tag taxonomy, and related editorial feeds |
| `/opinions` | The Press Box: Columnist profiles, debate pieces, and Hawkeye biomechanical breakdowns |
| `/videos` | Hustle TV: YouTube video embeds, 60s shorts, and tactical podcasts with built-in modal player |
| `/about` | Newsroom mission, editorial standards, and analyst leadership |
| `/contact` | Confidential trade tip submission, editorial pitch desk, and press inquiries |

---

## 🛡️ Admin CMS Portal

All admin routes feature dedicated newsroom command navigation and schema readiness:

- `/admin` — High-level editorial telemetry, readership metrics, and trade verification desk
- `/admin/articles` — Article management table, filter by desk, search, and Compose Story modal
- `/admin/trades` — IPL trade desk logger, status controller, and confidence score manager
- `/admin/videos` — YouTube embed manager and video asset library
- `/admin/auctions` — Auction controller and purse regulator
- `/admin/polls` — Community poll creator and fan sentiment analytics
- `/admin/media` — Cloud asset vault ready for Supabase Storage buckets
- `/admin/users` — Role-based access control (Super Admin, Chief Editor, Columnist)
- `/admin/settings` — Newsroom metadata, wire speed, and database configuration

---

## 🗄️ Supabase PostgreSQL Architecture (Phase 2 & 3 Ready)

The PostgreSQL production schema is provided in `supabase/schema.sql` and includes:

1. `profiles` — Authors, journalists, and role-based permissions (Super Admin, Editor, Contributor)
2. `articles` — Slugs, categories, markdown content, tags, breaking wire flags, view counters
3. `trades` — Origin/target teams, fee valuations, confidence percentages, status enums, JSONB timelines
4. `auctions` & `auction_players` — Auction sets, base prices, sold amounts, franchise assignments
5. `videos` — YouTube IDs, category tags, duration, view metrics
6. `polls` & `poll_votes` — Real-time options, votes tally, deduplication
7. `RLS Policies` — Row-level security for public read access and authenticated admin management

---

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router, Turbopack, TypeScript)
- **Styling:** Tailwind CSS, PostCSS, Custom Scrollbars & Newsroom Glassmorphism
- **Icons & Motion:** Lucide React, Framer Motion
- **Database / Auth / Storage:** Supabase PostgreSQL Client (`@supabase/supabase-js`)
- **Deployment:** Vercel optimized
