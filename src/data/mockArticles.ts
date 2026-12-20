import { Article } from "@/types";

export const MOCK_AUTHORS = {
  arjun: {
    id: "auth-1",
    name: "Arjun Venkat",
    role: "Chief Cricket Editor",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop",
    bio: "Covering Indian cricket and IPL since 2012. Veteran press-box analyst and podcast host.",
    twitter: "@arjunv_cricket",
  },
  rohit: {
    id: "auth-2",
    name: "Rohit Saxena",
    role: "Senior Tactics & Analytics Writer",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&auto=format&fit=crop",
    bio: "Specialises in Hawkeye data, pitch mapping, T20 matchup analytics, and auction models.",
    twitter: "@rohits_analytics",
  },
  priya: {
    id: "auth-3",
    name: "Priya Nair",
    role: "Feature Writer & Investigative Reporter",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=300&auto=format&fit=crop",
    bio: "Focuses on grassroots Indian talent, franchise insider trade rooms, and dressing room culture.",
    twitter: "@priyanair_hustle",
  },
};

export const MOCK_ARTICLES: Article[] = [
  {
    id: "art-1",
    title: "IPL Mega Auction Dynamics: Why All-Rounders Will Shatter the ₹25-Crore Ceiling in Jeddah",
    title_hi: "आईपीएल मेगा ऑक्शन: क्यों जेद्दा में ऑलराउंडर्स पर टूटेगा ₹25 करोड़ का रिकॉर्ड",
    slug: "ipl-mega-auction-allrounders-25-crore-ceiling",
    summary: "As purse sizes swell to ₹120 Crore per team, franchises are ready to break bank accounts for multidimensional impact players who defeat the modern impact player rule.",
    summary_hi: "₹120 करोड़ के बढ़े हुए पर्स के साथ फ्रेंचाइजियां दोहरी क्षमता वाले ऑलराउंडर्स के लिए सबसे बड़ी बोलियां लगाने को तैयार हैं।",
    content: `The economics of the Indian Premier League have entered uncharted territory. With every franchise carrying a bolstered ₹120 Crore war chest, the supply-and-demand curve has tilted violently toward proven, battle-tested all-rounders.

### The Impact Player Myth Debunked
When the Impact Player rule was introduced, purists predicted the death of the genuine all-rounder. Why pay premium bucks for a player who bowls two overs and bats at number seven when you can bring in a specialist power hitter and a specialist death bowler?

Two seasons of empirical evidence have proved the exact opposite:
- **Roster Flexibility:** Franchises with dual-threat players gain tactical variance that substitutes cannot match mid-innings when wickets tumble in clusters.
- **Matchup Hegemony:** Bowling captains need an extra option when matchups dictate a left-arm spinner against right-hand dominant middle orders.

### The Contenders for the Top Bid
Three names dominate every franchise war room whiteboard:
1. **Hardik Pandya:** The rarest commodity — a pace-bowling leader who bats at number five and bowls 140 kph.
2. **Glenn Maxwell & Liam Livingstone:** Overseas destructive engines capable of flipping win probability within 18 deliveries.
3. **Washington Sundar:** Surging value following heroic Test series spells, providing powerplay economy and top-six composure.

### What the Analysts Are Saying
According to Hustle's proprietary Auction Index, team bids in Jeddah will escalate rapidly during Sets 1 and 2. "We anticipate at least four bids crossing the historic ₹20-Crore threshold within the opening ninety minutes," says senior analyst Rohit Saxena.`,
    content_hi: `आईपीएल का आर्थिक ढांचा एक नए दौर में प्रवेश कर चुका है। प्रत्येक फ्रेंचाइजी के पास ₹120 करोड़ का पर्स होने से बहुआयामी ऑलराउंडर्स की मांग में भारी उछाल आया है।

इम्पैक्ट प्लेयर नियम के बावजूद कप्तान ऐसे खिलाड़ियों को प्राथमिकता दे रहे हैं जो दोनों विभागों में मैच जिताने का दम रखते हैं।`,
    category: "ipl",
    tags: ["IPL Auction", "Team Strategy", "Mega Auction", "Salary Cap", "All-Rounders"],
    cover_image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=1200&auto=format&fit=crop",
    author: MOCK_AUTHORS.rohit,
    reading_time_mins: 5,
    published_at: "2026-11-29T10:00:00Z",
    is_featured: true,
    is_breaking: false,
    is_trending: true,
    is_sample: true,
    views_count: 48200,
    likes_count: 1240,
  },
  {
    id: "art-2",
    title: "Breaking: BCCI Finalises Strict Overseas Player Pullout Regulations for Upcoming IPL Cycles",
    title_hi: "ब्रेकिंग: विदेशी खिलाड़ियों के अचानक हटने पर बीसीसीआई ने बनाए कड़े नियम",
    slug: "bcci-finalises-strict-overseas-player-pullout-regulations",
    summary: "Overseas players who register for the mega auction and withdraw post-purchase without medical grounds face a two-season ban under new operational mandates.",
    summary_hi: "नीलामी में बिकने के बाद बिना वैध मेडिकल कारण के नाम वापस लेने वाले विदेशी खिलाड़ियों पर दो सत्र का प्रतिबंध लगेगा।",
    content: `In a landmark move safeguarding franchise integrity and investment stability, the Board of Control for Cricket in India (BCCI) has codified stern penalties for abrupt withdrawals.

Under the new operational directive approved at the Special General Meeting:
- **Two-Season Ineligibility:** Any player picked at the auction who subsequently withdraws before the tournament without legitimate injury clearance certified by their home board's chief medical officer will be disqualified from registering for the subsequent two auction cycles.
- **Max Salary Cap on Mini Auctions:** Overseas players entering mini-auctions can no longer earn more than the highest retention tier fee of the previous mega auction. The excess bid amount will be channeled into the BCCI Players' Welfare Fund.

Franchise owners have widely applauded the clarification, citing repeated instances where late withdrawals derailed squad planning.`,
    category: "ipl",
    tags: ["BCCI", "IPL Rules", "Overseas Players", "Breaking News"],
    cover_image: "https://images.unsplash.com/photo-1531415074868-036b107e775a?q=80&w=1200&auto=format&fit=crop",
    author: MOCK_AUTHORS.arjun,
    reading_time_mins: 4,
    published_at: "2026-11-29T08:30:00Z",
    is_featured: false,
    is_breaking: true,
    is_trending: true,
    is_sample: true,
    views_count: 62100,
    likes_count: 2890,
  },
  {
    id: "art-3",
    title: "Team India's Red-Ball Blueprint: How Gautam Gambhir Is Redefining Aggression in Test Arenas",
    title_hi: "टीम इंडिया का रेड-बॉल ब्लूप्रिंट: टेस्ट क्रिकेट में गंभीर का नया आक्रामक दृष्टिकोण",
    slug: "team-india-red-ball-blueprint-gautam-gambhir-tactics",
    summary: "From batting deep to demanding seam-bowling all-rounders, a deep dive into the strategic overhaul shaping India's World Test Championship campaign.",
    summary_hi: "गंभीर के नेतृत्व में भारतीय टेस्ट टीम का ध्यान लगातार रन गति और निचले क्रम की बल्लेबाजी गहराई पर केंद्रित है।",
    content: `When Gautam Gambhir assumed the mantle of Indian head coach, critics wondered how his aggressive philosophy would translate to five-day Test cricket.

Four months into his tenure, the blueprint is unmistakable:
1. Scoring intent from ball one rather than absorbing excessive dots.
2. Fielding intensity with sharp cordon conversion.
3. Multi-skilled bowling depth where tailenders chip in valuable 20-30 run stands.`,
    category: "team-india",
    tags: ["Team India", "Gautam Gambhir", "Test Cricket", "WTC", "Rohit Sharma"],
    cover_image: "https://images.unsplash.com/photo-1589487391730-58f20eb2c308?q=80&w=1200&auto=format&fit=crop",
    author: MOCK_AUTHORS.priya,
    reading_time_mins: 6,
    published_at: "2026-11-28T18:00:00Z",
    is_featured: true,
    is_breaking: false,
    is_trending: true,
    is_sample: true,
    views_count: 34100,
    likes_count: 980,
  },
  {
    id: "art-4",
    title: "Opinion: The Relentless Devaluation of the Anchor Batsman in Modern T20 Cricket",
    title_hi: "विचार: आधुनिक टी20 क्रिकेट में 130 स्ट्राइक रेट वाले एंकर बल्लेबाज की घटती अहमियत",
    slug: "opinion-devaluation-anchor-batsman-modern-t20",
    summary: "With 200+ scores now par across world franchise leagues, the 130-strike-rate steady hand is fast becoming an extinct tactical concept.",
    summary_hi: "200 से अधिक के पार स्कोर वाले मैचों में अब स्थिर बल्लेबाजी के बजाय निस्वार्थ तेज रन बनाने वाले बल्लेबाजों की मांग है।",
    content: `Cricket was once a game where patience was the premier virtue. In ODI and early T20 cricket, the 'anchor' was the revered cornerstone of the innings — the batsman who absorbed dot balls, rotated singles, and ensured his team was not bowled out.

In 2026, that role is obsolete. Modern statistics indicate a 50 off 38 deliveries actively lowers winning probability in high-scoring venues.`,
    category: "opinions",
    tags: ["Opinions", "T20 Cricket", "Strike Rate", "Modern Batting", "Cricket Analytics"],
    cover_image: "https://images.unsplash.com/photo-1517649763962-0c623266ddc0?q=80&w=1200&auto=format&fit=crop",
    author: MOCK_AUTHORS.rohit,
    reading_time_mins: 5,
    published_at: "2026-11-28T12:00:00Z",
    is_featured: false,
    is_breaking: false,
    is_trending: false,
    is_sample: true,
    views_count: 19500,
    likes_count: 850,
  },
  {
    id: "art-5",
    title: "Jasprit Bumrah's Masterclass: Decoding the Biomechanics of the World's Most Lethal Yorker",
    title_hi: "जसप्रीत बुमराह की मास्टरक्लास: दुनिया के सबसे घातक यॉर्कर की बायोमैकेनिक्स का विश्लेषण",
    slug: "jasprit-bumrah-biomechanics-lethal-yorker-masterclass",
    summary: "High-speed camera telemetry reveals how Bumrah's hyper-extended elbow release and subtle seam tilts create late dip that defies batsman reflexes.",
    summary_hi: "हाई-स्पीड कैमरा फुटेज से पता चलता है कि बुमराह का अनोखा रिलीज एंगल गेंद को अंतिम पलों में कैसे स्विंग और डिप कराता है।",
    content: `When batsmen speak of facing Jasprit Bumrah at the death, the recurring phrase is 'deceptive optics'. The ball arrives at their boots half a yard quicker than expected, swinging inwards with late, vicious drop.`,
    category: "match-analysis",
    tags: ["Jasprit Bumrah", "Bowling Analysis", "Fast Bowling", "Team India"],
    cover_image: "https://images.unsplash.com/photo-1562077772-3ab1214041d0?q=80&w=1200&auto=format&fit=crop",
    author: MOCK_AUTHORS.arjun,
    reading_time_mins: 7,
    published_at: "2026-11-27T15:30:00Z",
    is_featured: false,
    is_breaking: false,
    is_trending: true,
    is_sample: true,
    views_count: 42300,
    likes_count: 3100,
  },
  {
    id: "art-6",
    title: "RCB's 18-Year Blueprint: Can a Redefined Home Strategy Finally Deliver the Elusive Trophy?",
    title_hi: "आरसीबी की रणनीति: क्या चिन्नास्वामी की चुनौतियों से पार पाकर मिलेगी ट्रॉफी?",
    slug: "rcb-18-year-blueprint-chinnaswamy-strategy-trophy",
    summary: "A breakdown of Chinnaswamy's short boundaries, high altitude, and the bowling archetypes RCB must target in the upcoming auction.",
    summary_hi: "चिन्नास्वामी स्टेडियम की छोटी बाउंड्री और सपाट पिचों को ध्यान में रखते हुए आरसीबी को किन गेंदबाजों पर दांव लगाना होगा।",
    content: `For 18 seasons, the Chinnaswamy Stadium has been both Royal Challengers Bengaluru's greatest blessing and their most agonizing curse. Defending totals under 210 in Bengaluru has proved statistically near-impossible.`,
    category: "ipl",
    tags: ["RCB", "Virat Kohli", "Chinnaswamy", "IPL 2026", "Franchise Strategy"],
    cover_image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=1200&auto=format&fit=crop",
    author: MOCK_AUTHORS.priya,
    reading_time_mins: 5,
    published_at: "2026-11-27T09:15:00Z",
    is_featured: false,
    is_breaking: false,
    is_trending: false,
    is_sample: true,
    views_count: 29800,
    likes_count: 1420,
  },
  {
    id: "art-7",
    title: "Exclusive Interview: Yashasvi Jaiswal on Conquering Hard Pitches and Mental Fearlessness",
    title_hi: "एक्सक्लूसिव बातचीत: यशस्वी जायसवाल ने बताया तेज पिचों पर निडर बल्लेबाजी का रहस्य",
    slug: "yashasvi-jaiswal-exclusive-interview-fearless-batting",
    summary: "From sleeping in Mumbai maidan tents to dominating world attacks, India's young batting marvel discusses mental grit and his relentless work ethic.",
    summary_hi: "मुंबई के मैदानों से अंतरराष्ट्रीय क्रिकेट के शीर्ष तक, यशस्वी जायसवाल ने अपने सफर और तकनीक पर खुलकर बात की।",
    content: `Yashasvi Jaiswal speaks with the quiet poise of someone who has stared down hardship far tougher than 150 kph bouncers. In this Cricket Hustle exclusive, Jaiswal reflects on hard Australian pitches and preparation.`,
    category: "interviews",
    tags: ["Yashasvi Jaiswal", "Interviews", "Young Talent", "Team India"],
    cover_image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=1200&auto=format&fit=crop",
    author: MOCK_AUTHORS.arjun,
    reading_time_mins: 6,
    published_at: "2026-11-26T11:00:00Z",
    is_featured: false,
    is_breaking: false,
    is_trending: true,
    is_sample: true,
    views_count: 37400,
    likes_count: 2190,
  },
  {
    id: "art-8",
    title: "Debate: Should Bilateral T20 Internationals Be Reduced to Accommodate Longer Franchise Windows?",
    title_hi: "बहस: क्या फ्रेंचाइजी लीग्स के विस्तार के लिए द्विपक्षीय टी20 मैचों की संख्या घटनी चाहिए?",
    slug: "debate-bilateral-t20-series-vs-franchise-expansion",
    summary: "Two seasoned voices lock horns: Does international cricket risk becoming a mere feeder system for worldwide franchise leagues?",
    summary_hi: "क्रिकेट कैलेंडर में लगातार बढ़ रहे लीग टूर्नामेंट्स के बीच अंतरराष्ट्रीय क्रिकेट के भविष्य पर विस्तृत चर्चा।",
    content: `The cricket calendar has reached saturation point. With leagues running year-round — IPL, BBL, PSL, The Hundred, SA20, MLC, ILT20 — players are routinely forced into agonizing club vs country ultimatums.`,
    category: "opinions",
    tags: ["Opinions", "Cricket Calendar", "ICC", "Franchise Leagues", "Future of Cricket"],
    cover_image: "https://images.unsplash.com/photo-1531415074868-036b107e775a?q=80&w=1200&auto=format&fit=crop",
    author: MOCK_AUTHORS.rohit,
    reading_time_mins: 5,
    published_at: "2026-11-25T14:45:00Z",
    is_featured: false,
    is_breaking: false,
    is_trending: false,
    is_sample: true,
    views_count: 18200,
    likes_count: 670,
  },
];

export const BREAKING_TICKER_ITEMS = [
  { en: "BCCI approves ₹120 Cr salary cap for upcoming IPL Mega Auction cycle in Jeddah", hi: "बीसीसीआई ने जेद्दा में होने वाले आईपीएल मेगा ऑक्शन के लिए ₹120 करोड़ का पर्स मंजूर किया" },
  { en: "TRADE TALKS: Advanced discussions reported between RCB and LSG leadership regarding KL Rahul", hi: "ट्रेड अपडेट: केएल राहुल को लेकर आरसीबी और एलएसजी के बीच सकारात्मक बातचीत" },
  { en: "TEAM INDIA: Mohammed Shami certified 100% fit by NCA medical committee ahead of Test selection", hi: "टीम इंडिया: एनसीए ने तेज गेंदबाज मोहम्मद शमी को पूरी तरह फिट घोषित किया" },
  { en: "AUCTION INTEL: Marquee Indian stars enter Set 1 with ₹2 Cr base price bracket", hi: "ऑक्शन अपडेट: मार्की भारतीय खिलाड़ी ₹2 करोड़ के बेस प्राइस के साथ सेट 1 में शामिल" },
  { en: "TACTICAL WIRE: Franchises shift auction priority towards multi-utility powerplay seamers", hi: "रणनीति: पावरप्ले में दोनों तरफ स्विंग कराने वाले गेंदबाजों पर फ्रेंचाइजियों की विशेष नजर" },
];
