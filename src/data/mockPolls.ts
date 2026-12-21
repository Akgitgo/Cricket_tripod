import { FanPoll, LiveMatchSnippet } from "@/types";

export const MOCK_POLLS: FanPoll[] = [
  {
    id: "poll-1",
    question: "Who was the most impactful buy of the IPL 2027 Mini-Auction in Goa?",
    question_hi: "आईपीएल 2027 मिनी-ऑक्शन (गोवा) में सबसे प्रभावशाली खरीद कौन साबित होगी?",
    category: "IPL 2027 Mini-Auction",
    total_votes: 0,
    created_at: "2026-12-17T12:00:00Z",
    expires_at: "2027-03-31T23:59:59Z",
    options: [
      { id: "opt-1", text: "Matheesha Pathirana (₹28 Cr to MI)", text_hi: "मथीशा पथिराना (₹28 करोड़ - एमआई)", votes: 0 },
      { id: "opt-2", text: "Sonny Baker (₹24 Cr to DC)", text_hi: "सॉनी बेकर (₹24 करोड़ - डीसी)", votes: 0 },
      { id: "opt-3", text: "Siddharth Joon (₹19.75 Cr to LSG)", text_hi: "सिद्धार्थ जून (₹19.75 करोड़ - एलएसजी)", votes: 0 },
      { id: "opt-4", text: "Ben Stokes (₹14 Cr to KKR)", text_hi: "बेन स्टोक्स (₹14 करोड़ - केकेआर)", votes: 0 },
    ],
    is_demo: false,
  },
  {
    id: "poll-2",
    question: "Can Royal Challengers Bengaluru complete a historic IPL three-peat in 2027?",
    question_hi: "क्या आरसीबी 2027 में ऐतिहासिक आईपीएल हैट्रिक पूरी कर पाएगी?",
    category: "IPL 2027 Season",
    total_votes: 0,
    created_at: "2026-12-18T10:00:00Z",
    expires_at: "2027-03-31T23:59:59Z",
    options: [
      { id: "opt-a", text: "Yes, Rajat Patidar & Kohli look unstoppable", text_hi: "हाँ, पाटीदार और कोहली शानदार फॉर्म में हैं", votes: 0 },
      { id: "opt-b", text: "No, MI or GT will stop them in 2027", text_hi: "नहीं, एमआई या जीटी उन्हें रोकेंगी", votes: 0 },
      { id: "opt-c", text: "Too early to call before the opener", text_hi: "सीज़न शुरू होने से पहले कहना जल्दबाजी है", votes: 0 },
    ],
    is_demo: false,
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
