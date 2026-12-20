import { FanPoll, LiveMatchSnippet } from "@/types";

export const MOCK_POLLS: FanPoll[] = [
  {
    id: "poll-1",
    question: "Who was the most impactful buy in the Mega Auction marquee rounds?",
    question_hi: "मेगा ऑक्शन के मार्की राउंड में सबसे प्रभावशाली खरीद कौन साबित होगी?",
    category: "IPL 2026 Mega Auction",
    total_votes: 14820,
    created_at: "2026-11-28T12:00:00Z",
    expires_at: "2026-12-05T23:59:59Z",
    options: [
      { id: "opt-1", text: "Jos Buttler (₹15.75 Cr to GT)", text_hi: "जोस बटलर (₹15.75 करोड़ - जीटी)", votes: 4120 },
      { id: "opt-2", text: "Mitchell Starc (₹11.75 Cr to DC)", text_hi: "मिचेल स्टार्क (₹11.75 करोड़ - डीसी)", votes: 2310 },
      { id: "opt-3", text: "Arshdeep Singh (₹18.0 Cr to PBKS)", text_hi: "अर्शदीप सिंह (₹18.0 करोड़ - पंजाब)", votes: 3890 },
      { id: "opt-4", text: "Bhuvneshwar Kumar (₹10.75 Cr to RCB)", text_hi: "भुवनेश्वर कुमार (₹10.75 करोड़ - आरसीबी)", votes: 4500 },
    ],
    is_demo: true,
  },
  {
    id: "poll-2",
    question: "Should KL Rahul take over as full-time captain if his RCB trade goes through?",
    question_hi: "यदि केएल राहुल का आरसीबी में ट्रेड होता है, तो क्या उन्हें कप्तानी सौंपनी चाहिए?",
    category: "Franchise Trade Desk",
    total_votes: 9430,
    created_at: "2026-11-27T10:00:00Z",
    expires_at: "2026-12-03T23:59:59Z",
    options: [
      { id: "opt-a", text: "Yes, perfect local leader to take over from Faf", text_hi: "हाँ, स्थानीय नेतृत्व के लिए सबसे उपयुक्त विकल्प", votes: 6120 },
      { id: "opt-b", text: "No, let him play purely as anchor batsman & keeper", text_hi: "नहीं, केवल विकेटकीपर-बल्लेबाज के रूप में खेलें", votes: 2540 },
      { id: "opt-c", text: "Virat Kohli should captain instead", text_hi: "विराट कोहली को पुनः कप्तान बनाया जाए", votes: 770 },
    ],
    is_demo: true,
  },
];

export const MOCK_MATCHES: LiveMatchSnippet[] = [
  {
    id: "match-1",
    series: "Border-Gavaskar Trophy",
    match_number: "2nd Test, Day 3",
    team_a: {
      code: "IND",
      name: "India",
      score: "180 & 285/5",
      overs: "78.4 ov",
      flag: "🇮🇳",
    },
    team_b: {
      code: "AUS",
      name: "Australia",
      score: "240",
      overs: "69.2 ov",
      flag: "🇦🇺",
    },
    status_text: "India lead by 225 runs (Kohli 64*, Pant 41*)",
    is_live: true,
    venue: "Adelaide Oval",
  },
  {
    id: "match-2",
    series: "T20 International Series",
    match_number: "3rd T20I",
    team_a: {
      code: "SA",
      name: "South Africa",
      score: "192/4",
      overs: "20.0 ov",
      flag: "🇿🇦",
    },
    team_b: {
      code: "IND",
      name: "India",
      score: "195/6",
      overs: "19.2 ov",
      flag: "🇮🇳",
    },
    status_text: "India won by 4 wickets (Player of Match: Suryakumar)",
    is_live: false,
    venue: "Wanderers Stadium, Johannesburg",
  },
  {
    id: "match-3",
    series: "Syed Mushtaq Ali Trophy",
    match_number: "Final",
    team_a: {
      code: "MUM",
      name: "Mumbai",
      score: "214/5",
      overs: "20.0 ov",
      flag: "🏏",
    },
    team_b: {
      code: "KAR",
      name: "Karnataka",
      score: "208/8",
      overs: "20.0 ov",
      flag: "🏏",
    },
    status_text: "Mumbai won by 6 runs in thrilling finish",
    is_live: false,
    venue: "M. Chinnaswamy Stadium, Bengaluru",
  },
];
