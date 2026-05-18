import {
  AMHARIC_LESSONS_BASICS,
  AMHARIC_LESSONS_PSYCHOLOGY,
  AMHARIC_LESSONS_RISK,
  AMHARIC_LESSONS_TECHNICAL,
} from "./amharic";

export type ModuleLevel = "Basics" | "Intermediate" | "Advanced" | "Mastery";

export interface Question {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  /** Omit or `"English"` for the default English track; `"Amharic"` for አማርኛ curriculum. */
  language?: "English" | "Amharic";
  title: string;
  duration: number;
  intro: string;
  sections: { heading: string; body: string; bullets?: string[] }[];
  tips: string[];
  warnings: string[];
  xp: number;
  isPremium: boolean;
  quiz: Question[];
}

export function getLessonLanguage(lesson: Lesson): "English" | "Amharic" {
  return lesson.language ?? "English";
}

export function lessonsForAppLanguage(
  lessons: Lesson[],
  appLanguage: "English" | "Amharic",
): Lesson[] {
  return lessons.filter((l) => getLessonLanguage(l) === appLanguage);
}

export interface Module {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  level: ModuleLevel;
  icon: string;
  color: string;
  lessons: Lesson[];
  isPremium: boolean;
  finalExam: Question[];
}

export interface LibraryItem {
  id: string;
  title: string;
  type: "PDF" | "Video" | "Note";
  language: "English" | "Amharic";
  duration?: string;
  size?: string;
  description: string;
  isPremium: boolean;
  /** HTTPS URL to open in the in-app PDF viewer (PDF items). */
  pdfUrl?: string;
  /** Cover image for library cards (typically PDF items). */
  thumbnailUrl?: string;
}

export interface Signal {
  id: string;
  pair: string;
  direction: "BUY" | "SELL";
  entry: number;
  takeProfit: number;
  stopLoss: number;
  timeframe: string;
  rationale: string;
  postedAt: string;
  status: "active" | "tp_hit" | "sl_hit" | "closed";
  isPremium: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  xp: number;
  target: number;
  progress: number;
  type: "complete_lesson" | "take_quiz" | "open_app" | "read_signal";
}

export const LEVEL_TIERS = [
  { min: 0, name: "Novice" },
  { min: 250, name: "Beginner Trader" },
  { min: 700, name: "Apprentice" },
  { min: 1500, name: "Chartist" },
  { min: 3000, name: "Pro Trader" },
  { min: 6000, name: "Mastery" },
];

export function levelFromXp(xp: number) {
  let idx = 0;
  for (let i = 0; i < LEVEL_TIERS.length; i++) {
    if (xp >= LEVEL_TIERS[i].min) idx = i;
  }
  const current = LEVEL_TIERS[idx];
  const next = LEVEL_TIERS[idx + 1];
  const into = xp - current.min;
  const span = next ? next.min - current.min : 1;
  const progress = next ? Math.min(1, into / span) : 1;
  return {
    level: idx + 1,
    name: current.name,
    nextName: next?.name ?? "Max",
    xpInto: into,
    xpForNext: next ? next.min - xp : 0,
    progress,
  };
}

export const BADGES: Badge[] = [
  {
    id: "first_step",
    name: "First Step",
    description: "Complete your first lesson",
    icon: "footsteps",
    color: "#4ECDC4",
  },
  {
    id: "quiz_master",
    name: "Quiz Master",
    description: "Pass 10 quizzes",
    icon: "trophy",
    color: "#F4B740",
  },
  {
    id: "streak_7",
    name: "Week Warrior",
    description: "Maintain a 7-day streak",
    icon: "flame",
    color: "#F59E0B",
  },
  {
    id: "streak_30",
    name: "Iron Discipline",
    description: "Maintain a 30-day streak",
    icon: "shield-checkmark",
    color: "#EF4444",
  },
  {
    id: "module_basics",
    name: "Forex Basics",
    description: "Complete the Basics module",
    icon: "school",
    color: "#1E3A8A",
  },
  {
    id: "risk_manager",
    name: "Risk Manager",
    description: "Complete Risk Management",
    icon: "lock-closed",
    color: "#10B981",
  },
];

export const DAILY_MISSIONS: DailyMission[] = [
  {
    id: "m1",
    title: "Complete a lesson",
    description: "Finish any lesson today",
    xp: 50,
    target: 1,
    progress: 0,
    type: "complete_lesson",
  },
  {
    id: "m2",
    title: "Pass a quiz",
    description: "Score at least 70% on a quiz",
    xp: 75,
    target: 1,
    progress: 0,
    type: "take_quiz",
  },
  {
    id: "m3",
    title: "Review a signal",
    description: "Open a Forex signal and read the rationale",
    xp: 25,
    target: 1,
    progress: 0,
    type: "read_signal",
  },
];

const q = (
  id: string,
  prompt: string,
  options: string[],
  correctIndex: number,
  explanation: string,
): Question => ({
  id,
  prompt,
  options,
  correctIndex,
  explanation,
});

export const MODULES: Module[] = [
  {
    id: "basics",
    title: "Forex Basics",
    subtitle: "Foundations of currency markets",
    description:
      "Understand how the global currency market works, what moves prices, and how to read your first chart with confidence.",
    level: "Basics",
    icon: "globe-outline",
    color: "#1E3A8A",
    isPremium: false,
    finalExam: [
      q(
        "b-fe1",
        "What does Forex stand for?",
        ["Foreign Exchange", "Forecast Exchange", "Forward Execution", "Federal Exchange"],
        0,
        "Forex is short for Foreign Exchange — the market for trading currencies.",
      ),
      q(
        "b-fe2",
        "Which currency pair is most traded globally?",
        ["GBP/JPY", "EUR/USD", "USD/ETB", "AUD/CAD"],
        1,
        "EUR/USD is the most liquid pair, accounting for over 20% of daily Forex volume.",
      ),
      q(
        "b-fe3",
        "What is a pip on EUR/USD?",
        ["0.1", "0.01", "0.001", "0.0001"],
        3,
        "A pip is the 4th decimal place on most pairs.",
      ),
    ],
    lessons: [
      {
        id: "b1",
        moduleId: "basics",
        title: "What is Forex?",
        duration: 6,
        intro:
          "Forex is the global marketplace where currencies are exchanged. It is the largest and most liquid financial market in the world, trading around $7.5 trillion per day.",
        sections: [
          {
            heading: "How it works",
            body: "Currencies are always traded in pairs. When you buy EUR/USD you are buying euros and selling US dollars at the same time.",
          },
          {
            heading: "Who participates",
            body: "The market is made up of:",
            bullets: [
              "Central banks managing monetary policy",
              "Commercial banks settling international trade",
              "Hedge funds and institutional investors",
              "Retail traders like you",
            ],
          },
          {
            heading: "When it trades",
            body: "Forex runs 24 hours, 5 days a week, across the Sydney, Tokyo, London and New York sessions.",
          },
        ],
        tips: [
          "Start with major pairs like EUR/USD — they are the most predictable.",
          "The London-New York overlap (15:00–18:00 EAT) is the most liquid window.",
        ],
        warnings: [
          "Forex is high risk. Most beginners lose money in their first 3 months.",
          "Never trade with funds you cannot afford to lose.",
        ],
        xp: 50,
        isPremium: false,
        quiz: [
          q(
            "b1q1",
            "How many hours per day does the Forex market operate?",
            ["8", "12", "24", "16"],
            2,
            "Forex runs 24 hours a day, 5 days a week.",
          ),
          q(
            "b1q2",
            "When you buy EUR/USD you are…",
            [
              "Selling euros, buying dollars",
              "Buying euros, selling dollars",
              "Buying both",
              "Selling both",
            ],
            1,
            "Buying the base currency means simultaneously selling the quote currency.",
          ),
        ],
      },
      {
        id: "b2",
        moduleId: "basics",
        title: "Currency Pairs Explained",
        duration: 7,
        intro:
          "Every Forex price involves two currencies. The first is the base, the second is the quote. The price tells you how much of the quote currency you need to buy one unit of the base.",
        sections: [
          {
            heading: "Major pairs",
            body: "Pairs that include the US dollar — EUR/USD, USD/JPY, GBP/USD, USD/CHF, AUD/USD, USD/CAD, NZD/USD.",
          },
          {
            heading: "Cross pairs",
            body: "Pairs without the US dollar — EUR/GBP, EUR/JPY, GBP/JPY.",
          },
          {
            heading: "Exotic pairs",
            body: "A major paired with an emerging market currency. Often wider spreads and lower liquidity.",
            bullets: ["USD/TRY", "USD/ZAR", "EUR/PLN"],
          },
        ],
        tips: [
          "Stick to majors while you learn — narrower spreads save you money.",
          'Read the pair name out loud: "euro against dollar" makes it click.',
        ],
        warnings: ["Exotic pairs can swing violently on local political news."],
        xp: 50,
        isPremium: false,
        quiz: [
          q(
            "b2q1",
            "Which is a major pair?",
            ["EUR/TRY", "GBP/USD", "USD/ZAR", "EUR/PLN"],
            1,
            "Major pairs always include the US dollar.",
          ),
          q(
            "b2q2",
            "In USD/JPY, the base currency is…",
            ["JPY", "EUR", "USD", "GBP"],
            2,
            "The first currency listed is always the base.",
          ),
        ],
      },
      {
        id: "b3",
        moduleId: "basics",
        title: "Pips, Lots and Leverage",
        duration: 8,
        intro:
          "Three terms shape every trade you place: a pip (smallest price move), a lot (your position size), and leverage (borrowed buying power from your broker).",
        sections: [
          { heading: "Pip", body: "On most pairs, a pip is 0.0001. On JPY pairs, it is 0.01." },
          {
            heading: "Lots",
            body: "Standard lot = 100,000 units. Mini = 10,000. Micro = 1,000.",
            bullets: [
              "1 pip on a standard lot ≈ $10",
              "1 pip on a mini lot ≈ $1",
              "1 pip on a micro lot ≈ $0.10",
            ],
          },
          {
            heading: "Leverage",
            body: "Leverage of 1:100 lets you control $10,000 with $100. It magnifies gains AND losses equally.",
          },
        ],
        tips: [
          "Beginners should never exceed 1:30 leverage.",
          "Always size positions so a single trade risks no more than 1–2% of your account.",
        ],
        warnings: [
          "High leverage is the single biggest reason new traders blow accounts.",
          "Brokers offering 1:1000 leverage are not your friend.",
        ],
        xp: 75,
        isPremium: false,
        quiz: [
          q(
            "b3q1",
            "Approximately how much is one pip on a standard lot of EUR/USD?",
            ["$1", "$10", "$100", "$0.10"],
            1,
            "A pip on a 100,000-unit position is roughly $10.",
          ),
          q(
            "b3q2",
            "Leverage of 1:100 means…",
            [
              "You risk 100x more capital",
              "Your broker pays 100% of losses",
              "$1 controls $100 of currency",
              "You earn 100% guaranteed",
            ],
            2,
            "Leverage amplifies your buying power, but also your loss.",
          ),
        ],
      },
      {
        id: "b4",
        moduleId: "basics",
        title: "Reading a Price Chart",
        duration: 9,
        intro:
          "Charts are how traders see price action. The most popular format is the Japanese candlestick — each candle shows open, high, low and close for a chosen time interval.",
        sections: [
          {
            heading: "Anatomy of a candle",
            body: "Body shows open and close. Wicks show the high and low for that period.",
          },
          {
            heading: "Common timeframes",
            body: "Day traders watch M5–H1. Swing traders watch H4–D1. Investors watch W1.",
          },
          {
            heading: "Trend basics",
            body: "Higher highs and higher lows = uptrend. Lower lows and lower highs = downtrend. Sideways = range.",
          },
        ],
        tips: [
          "Always check the higher timeframe first — it shows the bigger story.",
          "A green candle means close was above open, red means close was below open.",
        ],
        warnings: [
          "Patterns alone do not predict the future. Always confirm with structure and risk plan.",
        ],
        xp: 75,
        isPremium: false,
        quiz: [
          q(
            "b4q1",
            "What does the body of a candle show?",
            ["High and low", "Open and close", "Volume", "Spread"],
            1,
            "The body is the open-to-close range.",
          ),
          q(
            "b4q2",
            "Higher highs and higher lows describe a…",
            ["Downtrend", "Range", "Reversal", "Uptrend"],
            3,
            "That is the classic definition of an uptrend.",
          ),
        ],
      },
      {
        id: "b5",
        moduleId: "basics",
        title: "Sessions, Liquidity & the Bid–Ask Spread",
        duration: 12,
        intro:
          "Not every hour on the chart is equal. Liquidity concentrates when major centres overlap, and the bid–ask spread is the invisible tax on every entry and exit. Understanding when and how the market is ‘thick’ or ‘thin’ protects you from being the counterparty on a quiet feed.",
        sections: [
          {
            heading: "The four sessions (deep note)",
            body: "Sydney opens first but is typically the quietest for majors. Tokyo adds yen flow. London brings European banks, commodity hedgers and macro desks — often the first real directional push after the Asian range. New York overlaps London for several hours; that overlap is the deepest liquidity pool of the day for pairs like EUR/USD and GBP/USD. When New York winds down, spreads can widen again as liquidity fragments across time zones.",
            bullets: [
              "Asian range often sets the high/low sweep targets for London.",
              "London–New York overlap: usually highest volume; avoid blind mean reversion scalps into strong NY momentum.",
            ],
          },
          {
            heading: "Liquidity, not just volume",
            body: "High turnover does not always mean your stop is safe. Liquidity is where resting orders cluster — above obvious highs, below obvious lows, and around round numbers. Retail stops are visible to dealers in aggregate. A ‘liquidity grab’ or stop hunt is price briefly piercing a level to trigger orders before reversing. Your notes should record: session, whether price swept Asia high/low, and whether your stop sat in an obvious cluster.",
          },
          {
            heading: "Spread & slippage in your journal",
            body: "The spread is the difference between bid and sell at the moment you trade. On majors it is tiny; on exotics or around news it explodes. Slippage is paying worse than the price you saw when tapping execute — common on breakouts or NFP. Deep practice: log spread at entry/exit and flag any fill worse than one extra pip versus your platform quote.",
          },
        ],
        tips: [
          "Avoid opening new positions in the first minute after high-impact news unless you accept lottery-style variance.",
          "If spread doubles versus yesterday at the same time, reduce size or wait — the market is telling you liquidity is poor.",
          "Mark your charts with vertical lines for London open and NY open for one week; you will see habits you did not notice.",
        ],
        warnings: [
          "Trading illiquid exotics at 3 a.m. local time is how ‘small’ trades become >10 pip surprises on the spread alone.",
          "Never compare a strategy tested on tight spreads to live fills during rollover or holidays.",
        ],
        xp: 85,
        isPremium: false,
        quiz: [
          q(
            "b5q1",
            "Which overlap typically shows the deepest liquidity for EUR/USD?",
            ["Sydney–Tokyo", "Tokyo–London", "London–New York", "Sydney–New York"],
            2,
            "London and New York share several hours of heavy institutional flow.",
          ),
          q(
            "b5q2",
            "A ‘liquidity sweep’ under a prior low often refers to…",
            [
              "Price parking sideways",
              "Price quickly taking stops below a level then reversing",
              "Spread shrinking to zero",
              "Central bank fixing",
            ],
            1,
            "Liquidity hunts often take obvious stop clusters before larger moves.",
          ),
        ],
      },
      {
        id: "b6",
        moduleId: "basics",
        title: "Brokers, Order Types & Execution Quality",
        duration: 11,
        intro:
          "Your broker is your partner and your counterparty — sometimes both. Order types (market, limit, stop) define the contract between your idea and the price you receive. Deep notes here are about realistic expectations, not broker marketing.",
        sections: [
          {
            heading: "Market maker vs ECN/STP (conceptual)",
            body: "A market maker may take the other side of your trade internally; an ECN/STP-style route may pass flow to external liquidity providers. Neither label guarantees speed or honesty. What matters is regulation, segregation of client funds, documented execution policy, and whether requotes or wide freezes appear during volatility. Add to your notes: time-to-fill on your last 20 trades and any rejected or requoted tickets.",
          },
          {
            heading: "Order types you must master",
            body: "Market order: fill now at current bid/ask — certainty of entry, uncertainty of exact price. Limit order: only fill at your price or better — better control, may never fill. Stop order (stop–market): triggers a market order once price trades through your stop level — crucial for risk, but vulnerable to gaps. Stop-limit is less common on FX retail; know whether your platform simulates stops on the server or only locally on your device.",
            bullets: [
              "Always verify if ‘guaranteed stop’ costs extra and only works on listed instruments.",
              "Weekend gaps can skip your stop — only risk capital you understand can gap through a level.",
            ],
          },
          {
            heading: "Swap, rollover & holding costs",
            body: "Leaving a spot FX position past the nightly rollover time accrues swap (positive or negative) based on interest rate differentials and broker mark-up. Carry can help or hurt swing strategies. Note the triple swap Wednesday (or broker-specific rule) in your deep journal — forgetting it has ruined many ‘small edge’ swing tests.",
          },
        ],
        tips: [
          "Screenshot one full month statement and annotate every fee, swap and ‘adjustment’ line.",
          "Compare demo vs live spread on the same pair at the same minute — calibrate expectations early.",
        ],
        warnings: [
          "Offshore unregulated ‘bonus’ brokers often bury execution clauses — read the PDF, not the Instagram ad.",
          "Chasing ‘zero spread’ accounts without checking commission per lot can cost more than a normal spread model.",
        ],
        xp: 85,
        isPremium: false,
        quiz: [
          q(
            "b6q1",
            "Which order aims to buy only at a specified price or better?",
            ["Stop-market", "Limit", "Market", "Trailing stop only"],
            1,
            "Limits execute at the limit price or better when filled.",
          ),
          q(
            "b6q2",
            "Swap/rollover primarily reflects…",
            [
              "Your broker’s mood",
              "Interest rate differentials plus broker terms",
              "Chart timeframe",
              "Indicator settings",
            ],
            1,
            "Overnight holding costs tie to rates and broker policy.",
          ),
        ],
      },
      ...AMHARIC_LESSONS_BASICS,
    ],
  },
  {
    id: "technical",
    title: "Technical Analysis",
    subtitle: "Reading the market through charts",
    description: "Use price patterns, indicators and structure to time entries and exits.",
    level: "Intermediate",
    icon: "trending-up",
    color: "#0EA5E9",
    isPremium: false,
    finalExam: [
      q(
        "t-fe1",
        "Support is best described as…",
        ["A price ceiling", "A price floor", "An indicator", "A broker tool"],
        1,
        "Support is a level where buying pressure has historically appeared.",
      ),
      q(
        "t-fe2",
        "RSI above 70 is typically considered…",
        ["Oversold", "Neutral", "Overbought", "Bullish breakout"],
        2,
        "Above 70 is overbought, below 30 is oversold.",
      ),
    ],
    lessons: [
      {
        id: "t1",
        moduleId: "technical",
        title: "Support and Resistance",
        duration: 9,
        intro:
          "Support is a price level where buyers have stepped in repeatedly. Resistance is a level where sellers have repeatedly capped price. These zones form the skeleton of every chart.",
        sections: [
          {
            heading: "Drawing zones",
            body: "Mark areas, not exact lines. Price reacts to zones, not single pixels.",
          },
          {
            heading: "Role reversal",
            body: "Once support breaks, it often becomes resistance, and vice versa.",
          },
        ],
        tips: [
          "The more times a level holds, the stronger it becomes — until it breaks.",
          "Use the daily and 4H timeframes for the cleanest zones.",
        ],
        warnings: [
          "Stop losses placed exactly on support are easily swept. Give them breathing room.",
        ],
        xp: 60,
        isPremium: false,
        quiz: [
          q(
            "t1q1",
            "When support breaks, it often becomes…",
            ["Stronger support", "Resistance", "Irrelevant", "A trend line"],
            1,
            "Broken support typically flips into resistance.",
          ),
        ],
      },
      {
        id: "t2",
        moduleId: "technical",
        title: "Trend Lines and Channels",
        duration: 8,
        intro:
          "Trend lines connect successive higher lows in an uptrend or lower highs in a downtrend. Parallel them and you have a channel.",
        sections: [
          {
            heading: "Validity",
            body: "A trend line needs at least two touches to be drawn and a third to be confirmed.",
          },
          {
            heading: "Channel breaks",
            body: "When price breaks a channel cleanly, the prior trend often pauses or reverses.",
          },
        ],
        tips: ["Adjust trend lines as new data comes in — they are tools, not truths."],
        warnings: ["Force-fitting a trend line to confirm a bias is the most common chart sin."],
        xp: 60,
        isPremium: false,
        quiz: [
          q(
            "t2q1",
            "How many touches confirm a trend line?",
            ["1", "2", "3", "5"],
            2,
            "Two to draw, three to confirm.",
          ),
        ],
      },
      {
        id: "t3",
        moduleId: "technical",
        title: "Indicators: RSI and Moving Averages",
        duration: 10,
        intro:
          "Indicators are math applied to price. Moving averages smooth the trend, RSI measures momentum.",
        sections: [
          {
            heading: "Moving averages",
            body: "The 50 and 200 EMA are widely watched. Price above both = bullish bias.",
          },
          {
            heading: "RSI",
            body: "Above 70 is overbought, below 30 is oversold. Use as confluence, not signal.",
          },
        ],
        tips: ["Combine RSI divergence with key levels for higher quality setups."],
        warnings: [
          "No indicator predicts price. Stacking 5 of them does not improve odds — it adds noise.",
        ],
        xp: 80,
        isPremium: true,
        quiz: [
          q(
            "t3q1",
            "RSI of 28 suggests…",
            ["Overbought", "Neutral", "Oversold", "Strong buy"],
            2,
            "Below 30 is oversold.",
          ),
        ],
      },
      {
        id: "t4",
        moduleId: "technical",
        title: "Candlestick Patterns",
        duration: 10,
        intro:
          "Pinbars, engulfing candles and inside bars are the workhorse patterns of price action traders.",
        sections: [
          {
            heading: "Engulfing",
            body: "A candle whose body engulfs the prior candle's body, signaling a possible reversal.",
          },
          {
            heading: "Pinbar",
            body: "Long wick rejecting a level, with a small body at the opposite end.",
          },
        ],
        tips: [
          "Patterns at key support/resistance carry far more weight than patterns in the middle of nowhere.",
        ],
        warnings: ["Patterns are probabilistic, not magic. Always pair with risk management."],
        xp: 80,
        isPremium: true,
        quiz: [
          q(
            "t4q1",
            "A bullish engulfing candle is…",
            [
              "A small candle inside the prior",
              "A candle whose body covers the prior bearish body",
              "An indicator",
              "A trend line",
            ],
            1,
            "Bullish engulfing fully covers the previous bearish body.",
          ),
        ],
      },
      {
        id: "t5",
        moduleId: "technical",
        title: "Fibonacci Retracements in Context",
        duration: 14,
        intro:
          "Fibonacci ratios map profit-taking and dip-buying behaviour onto charts — they work best as confluence zones, not magic lines. Deep study means marking swings correctly, choosing which timeframe’s swing ‘counts,’ and never trading a level without a pre-defined invalidation.",
        sections: [
          {
            heading: "Anchoring swings (the detail most skip)",
            body: "Draw from a clear swing low to swing high (or the inverse in a downtrend). The 38.2%, 50% and 61.8% retracements are the most watched. If two analysts argue over the anchor, the zone between their 50–62% is often the real battleground — treat it as an area. Use wicks or bodies? Consensus among prop traders: anchor to extremes that represent structural failure — usually wick extremes on higher timeframes, but be consistent for your journal.",
          },
          {
            heading: "Confluence stacking",
            body: "A 61.8% retracement overlapping a prior supply zone, falling trendline, and daily VWAP proximity is not the same as 61.8% alone in open air. Deep notes: list every overlapping factor (EMA cluster, session low, round number). Rate setups A/B/C — only A gets full size.",
            bullets: [
              "Golden pocket (~61.8–65%) + reversal pattern is a common ICT-style narrative — still needs invalidation.",
              "Counter-trend scalp at every 38.2% without structure bias is negative expectancy over time.",
            ],
          },
          {
            heading: "Invalidation & timeframe conflict",
            body: "If H4 trend is down but M15 shows ‘perfect’ long at 50%, you are fighting the parent trend unless macro news proves otherwise. Write explicitly: ‘Parent structure bearish → this Fib long is counter-trend, size −50%.’ That sentence alone will save money.",
          },
        ],
        tips: [
          "Never move your Fib because price ‘almost’ tagged the line — that is curve fitting.",
          "Screenshot your chart with the deep confluence list typed in the corner; review monthly which confluence types paid.",
        ],
        warnings: [
          "Fibonacci on crypto or thin FX exotics can look clean and behave randomly — lower liquidity, more fakeouts.",
          "Indicators that auto-draw Fibs without you choosing structure breed lazy anchors.",
        ],
        xp: 95,
        isPremium: true,
        quiz: [
          q(
            "t5q1",
            "Fibonacci retracements are most defensible when…",
            [
              "Used alone on M1",
              "Stacked with other structure / level confluence",
              "Drawn after the trade closes",
              "Set to random default ratios",
            ],
            1,
            "Confluence with structure elevates probability — nothing is guaranteed.",
          ),
          q(
            "t5q2",
            "The ‘golden pocket’ cluster most often refers to roughly…",
            ["10–12% retrace", "38.2% only", "61.8–65% area", "100% extension only"],
            2,
            "Traders watch the deeper retracement pocket for reversal entries.",
          ),
        ],
      },
      {
        id: "t6",
        moduleId: "technical",
        title: "MACD, Divergence & Momentum Loss",
        duration: 13,
        intro:
          "MACD is a trend–momentum hybrid: it lags price but highlights when acceleration is fading. Deep use is divergence — price prints new highs while MACD histogram refuses — warning of potential exhaustion. Divergence is a yellow flag, not a stand-alone sell signal.",
        sections: [
          {
            heading: "Reading MACD without noise",
            body: "Default 12/26/9 settings are arbitrary; what matters is consistency. Signal line crossovers in strong trends whipsaw. Focus on histogram slope: rising histogram = momentum building in direction of the trend; shrinking histogram while price grinds higher = possible momentum leak. Annotate in notes: ‘Histogram peak N−3 bars before price peak.’",
          },
          {
            heading: "Classic vs hidden divergence",
            body: "Classic bearish divergence: higher price high, lower MACD high — warns of pullback or reversal. Hidden bullish divergence in an uptrend: higher price low, lower MACD low — sometimes continuation fuel. Mixing them up destroys journals. Write the full sentence each time you label a chart.",
            bullets: [
              "Divergence on M5 can appear 5× per hour — elevate timeframe to H1+ for planning.",
              "Always ask: divergence against which larger swing structure?",
            ],
          },
          {
            heading: "Combining with structure",
            body: "Best playbook: divergence appears at a known resistance zone with a rejection candle and rising volume on the reversal bar (where available). Without structure, MACD divergence is just oscillator art.",
          },
        ],
        tips: [
          "Wait for the histogram to cross back through zero for confirmation if you are conservative.",
          "If three oscillators all show divergence, you probably need fewer indicators, not more confidence.",
        ],
        warnings: [
          "Strong trends can produce multiple ‘failed’ divergences — each stopped out breakout traders.",
          "Never widen stops solely because ‘divergence should work soon’ — that is hope, not risk definition.",
        ],
        xp: 95,
        isPremium: true,
        quiz: [
          q(
            "t6q1",
            "Bearish classic divergence at higher highs suggests…",
            [
              "Guaranteed crash",
              "Possible momentum exhaustion / caution for longs",
              "Buy signal",
              "Spread tightening",
            ],
            1,
            "Divergence warns — it does not guarantee reversal depth.",
          ),
          q(
            "t6q2",
            "MACD histogram shrinking while price grinds up often indicates…",
            [
              "Trend doubling",
              "Momentum fading relative to prior push",
              "Broker error",
              "Guaranteed new high",
            ],
            1,
            "Histogram slope reflects acceleration changes.",
          ),
        ],
      },
      ...AMHARIC_LESSONS_TECHNICAL,
    ],
  },
  {
    id: "risk",
    title: "Risk Management",
    subtitle: "Survive long enough to win",
    description:
      "Position sizing, stop losses and the math of losing streaks. The single most important module in this app.",
    level: "Advanced",
    icon: "shield-checkmark",
    color: "#10B981",
    isPremium: true,
    finalExam: [
      q(
        "r-fe1",
        "What is the maximum a beginner should risk per trade?",
        ["10%", "5%", "1–2%", "20%"],
        2,
        "Risking 1–2% per trade lets you survive losing streaks.",
      ),
    ],
    lessons: [
      {
        id: "r1",
        moduleId: "risk",
        title: "The 1% Rule",
        duration: 7,
        intro:
          "Risk no more than 1% (max 2%) of your account on any single trade. This single habit separates traders who survive from traders who blow accounts.",
        sections: [
          {
            heading: "Why 1%?",
            body: "It takes 10 losses in a row to draw down only 10%. Easy to recover. At 10% risk, the same streak wipes 65% — almost unrecoverable.",
          },
        ],
        tips: [
          "Calculate position size before every trade — never eyeball it.",
          "Use a position size calculator until it becomes automatic.",
        ],
        warnings: ["Doubling risk to 'win it back faster' is the #1 account killer."],
        xp: 100,
        isPremium: true,
        quiz: [
          q(
            "r1q1",
            "Risking 1% per trade means after 10 losses you are down…",
            ["~10%", "~50%", "~65%", "~100%"],
            0,
            "Compound math: 1% × 10 ≈ 10% drawdown. Easy to recover.",
          ),
        ],
      },
      {
        id: "r2",
        moduleId: "risk",
        title: "Stop Loss and Take Profit",
        duration: 8,
        intro:
          "A stop loss caps how much you can lose. A take profit locks in your reward. The ratio between them defines your edge.",
        sections: [
          {
            heading: "Risk-reward ratio",
            body: "Aim for at least 1:2 — risk 1 to make 2. With a 40% win rate, this is still profitable.",
          },
          {
            heading: "Where to place stops",
            body: "Behind structure (the swing low/high), not at a round number that everyone sees.",
          },
        ],
        tips: ["Setting stops based on dollar amounts instead of structure is gambling."],
        warnings: [
          "Moving your stop further away to avoid being hit is how small losses become catastrophic ones.",
        ],
        xp: 100,
        isPremium: true,
        quiz: [
          q(
            "r2q1",
            "A trade risking 30 pips for 90 pips is a risk-reward of…",
            ["1:1", "1:2", "1:3", "3:1"],
            2,
            "90 ÷ 30 = 3, so 1:3.",
          ),
        ],
      },
      {
        id: "r3",
        moduleId: "risk",
        title: "Drawdown and Recovery Math",
        duration: 8,
        intro: "A 50% drawdown requires a 100% gain to recover. Losses scale punishingly.",
        sections: [
          {
            heading: "Recovery table",
            body: "Down 10% needs +11%. Down 30% needs +43%. Down 50% needs +100%. Down 80% needs +400%.",
          },
        ],
        tips: ["Avoiding losses is more valuable than chasing wins."],
        warnings: [
          "Big drawdowns also cause psychological damage that lasts long after capital recovers.",
        ],
        xp: 100,
        isPremium: true,
        quiz: [
          q(
            "r3q1",
            "What gain is needed to recover from a 50% drawdown?",
            ["50%", "75%", "100%", "200%"],
            2,
            "Down 50% needs +100% to break even.",
          ),
        ],
      },
      {
        id: "r4",
        moduleId: "risk",
        title: "Correlation, Cluster Risk & True Exposure",
        duration: 12,
        intro:
          "You may place three different trades and still be making one macro bet. EUR/USD long, GBP/USD long, and AUD/USD long during a broad USD selloff are not three independent edges — they are correlated risk. Deep risk notes quantify how many units of ‘dollar weakness’ you truly own.",
        sections: [
          {
            heading: "Why pairs move together",
            body: "Reserve currency flows, commodity links (AUD/CAD vs oil/China proxies), and risk-on/risk-off regimes tie pairs into clusters. When VIX spikes, ‘funding currencies’ can behave differently from commodity FX. Your notebook should list your open trades each night with a one-line macro label: e.g. ‘Double USD short via EUR + GBP — effective size 1.6× single trade’.",
          },
          {
            heading: "Portfolio heat",
            body: "Heat is total capital at risk if every stop triggers in a correlated shock. If each trade risks 1% but correlations → 0.85, realised heat might behave like 2.4% in a single macro event. Professional desks cap heat; retail should at least approximate it. Deep exercise: multiply each position’s risk by pairwise correlation (rounded) and sum — rough but enlightening.",
            bullets: [
              "Hedging one pair with another imperfect hedge still leaves gap and correlation risk.",
              "Stocks + oil + copper + AUD long can be one ‘China growth’ bet wearing four costumes.",
            ],
          },
          {
            heading: "Practical de-clustering",
            body: "Cap correlated exposure at the planning stage: if you already hold EUR/USD from demand, skip GBP/USD unless setup is A+ and you halve size on the second. Rotate, don’t stack, unless thesis explicitly requires it.",
          },
        ],
        tips: [
          "Before adding trade #3 Tuesday, list symbols and ask: ‘What single headline nukes all three?’",
          "Use a simple colour tag in your journal for USD-beta, risk-on beta, carry beta.",
        ],
        warnings: [
          "Backtests ignoring correlation assume independence — live equity curves will be uglier.",
          "Leverage on each ticket multiplies cluster damage — see three 1% risks become one 8% hole fast.",
        ],
        xp: 110,
        isPremium: true,
        quiz: [
          q(
            "r4q1",
            "Holding similar-direction majors on the same macro theme mainly increases…",
            ["Diversification", "Cluster / correlated risk", "Guaranteed profit", "Spread rebate"],
            1,
            "Correlated trades behave like one larger idea.",
          ),
          q(
            "r4q2",
            "‘Portfolio heat’ refers to…",
            [
              "Broker desktop theme",
              "Approximate total loss if correlated stops all hit together",
              "CPU temperature",
              "Win rate only",
            ],
            1,
            "Heat aggregates simultaneous loss scenarios.",
          ),
        ],
      },
      {
        id: "r5",
        moduleId: "risk",
        title: "The Deep Trade Journal (Evidence, Not Vibes)",
        duration: 11,
        intro:
          "Your memory lies; the journal does not. Deep notes transform journaling from ‘how I felt’ into reproducible evidence: screenshots, rule checklist, liquidity context, and honest grading. This lesson is the operating system for every other risk lesson.",
        sections: [
          {
            heading: "Minimum viable entry",
            body: "Date/time (session), pair, direction, entry trigger verbatim from plan, screenshot with annotations, planned R:R, actual R:R, emotional tag (calm / neutral / tilted scale 1–5), one sentence: what would I teach a student about this trade? If you cannot fill these fields in 90 seconds post-trade, your process is too complex to scale.",
          },
          {
            heading: "Weekly synthesis",
            body: "Every Sunday: win rate by setup type, average R multiple, biggest three mistakes repeated, one rule to add or delete. Deep growth lives in weekly synthesis — not in daily screenshot hoarding without review.",
            bullets: [
              "Tag mistakes: early exit, late entry, oversized, moved stop, ignored plan, no plan.",
              "Track expectancy = (Win% × Avg win) − (Loss% × Avg loss).",
            ],
          },
          {
            heading: "Pair journal with capital curve",
            body: "Graph equity weekly. When curve stalls, your journal tells you if it is regime change (strategy invalid) or execution leakage (still fixable). Without both, you will misdiagnose.",
          },
        ],
        tips: [
          "Voice-note a 20-second post-trade audio when typing is impractical — transcribe later.",
          "Grade setups A/B/C before entry; later correlate grade with outcome — calibrate arrogance.",
        ],
        warnings: [
          "Journal perfectionism → zero entries → zero improvement. Good-enough consistency beats sparse novels.",
          "If you never log losses same day, you are building propaganda, not data.",
        ],
        xp: 110,
        isPremium: true,
        quiz: [
          q(
            "r5q1",
            "Expectancy combines…",
            [
              "Only win rate",
              "Win rate, avg win, loss rate, avg loss",
              "Indicator count",
              "Screen size",
            ],
            1,
            "Expectancy reflects full distribution of outcomes.",
          ),
          q(
            "r5q2",
            "Weekly synthesis is mainly for…",
            [
              "Social media posts",
              "Spotting repeated mistakes and setup-level stats",
              "Deleting losses from memory",
              "Increasing leverage",
            ],
            1,
            "Review turns raw logs into strategy adjustments.",
          ),
        ],
      },
      ...AMHARIC_LESSONS_RISK,
    ],
  },
  {
    id: "psychology",
    title: "Trading Psychology",
    subtitle: "Master the trader behind the chart",
    description: "FOMO, revenge trading, overconfidence — your real opponent is your own mind.",
    level: "Mastery",
    icon: "bulb",
    color: "#8B5CF6",
    isPremium: true,
    finalExam: [
      q(
        "p-fe1",
        "Revenge trading is…",
        [
          "A valid strategy",
          "Increasing risk after a loss to win it back",
          "A type of order",
          "A risk-reward ratio",
        ],
        1,
        "Revenge trading is emotional escalation after a loss — the enemy of survival.",
      ),
    ],
    lessons: [
      {
        id: "p1",
        moduleId: "psychology",
        title: "FOMO and the Late Entry",
        duration: 7,
        intro:
          "Fear of missing out drives traders to chase price after the obvious move. The market punishes late entries.",
        sections: [
          {
            heading: "What FOMO looks like",
            body: "Buying after a 100-pip rally because 'it might keep going'. It usually retraces — and your stop is the first thing hit.",
          },
        ],
        tips: ["If you missed the entry, wait for the pullback. There is always another setup."],
        warnings: ["Chasing price is the most expensive habit a retail trader can have."],
        xp: 75,
        isPremium: true,
        quiz: [
          q(
            "p1q1",
            "The healthiest response to a missed entry is…",
            [
              "Chase it",
              "Double size next trade",
              "Wait for pullback or skip",
              "Switch to a different pair",
            ],
            2,
            "Patience and discipline beat impulse every time.",
          ),
        ],
      },
      {
        id: "p2",
        moduleId: "psychology",
        title: "Building a Trading Routine",
        duration: 8,
        intro:
          "Consistency comes from process. The same chart prep, the same risk rules, the same review — every day.",
        sections: [
          {
            heading: "Daily routine",
            body: "Pre-market scan, journal previous day, define max trades for the day, walk away after losses.",
          },
        ],
        tips: [
          "A written trading plan is non-negotiable. You cannot follow what you have not defined.",
        ],
        warnings: ["No routine = no edge. You are the variable."],
        xp: 75,
        isPremium: true,
        quiz: [
          q(
            "p2q1",
            "Most consistent traders share which trait?",
            ["Big risk", "A clear daily routine", "Multiple monitors", "Premium broker"],
            1,
            "Process beats prediction.",
          ),
        ],
      },
      {
        id: "p3",
        moduleId: "psychology",
        title: "Cognitive Biases on the Chart",
        duration: 12,
        intro:
          "Confirmation bias makes you see only agreeing candles. Anchoring glues your expectations to the first price you noticed. Recency bias overweights the last three trades. Deep psychological work is naming the bias at the moment of entry — before P&L tells you a story.",
        sections: [
          {
            heading: "Confirmation bias in practice",
            body: "You form a bullish thesis then subconsciously filter news, patterns and indicator tilts that agree. Dissenting evidence feels like noise. Mitigation: force a ‘bear case paragraph’ before entering long — three sentences a smart skeptic would write. If you cannot write them, you do not understand the trade.",
          },
          {
            heading: "Anchoring to entries & round numbers",
            body: "Traders anchor to their entry (‘I bought here so that must be fair value’) or to big figures like 1.1000. Price does not owe you fairness. Note round numbers as magnets, but never let your anchor move your stop without a written rule.",
            bullets: [
              "If you refresh P&L more than structure, anchoring to P&L has replaced anchoring to plan.",
              "Write down pre-trade invalidation before you can see live P&L move.",
            ],
          },
          {
            heading: "Recency & outcome bias",
            body: "Two wins feel like genius; two losses feel like doom — both skew next size and aggression. Deep technique: classify decisions as +EV process versus lucky outcome before bed. Good process + loss still gets a green checklist if rules followed.",
          },
        ],
        tips: [
          "Keep a sticky note: ‘What would change my mind?’ — answer before entry.",
          "Review last week’s ‘genius trades’ — were they edge or variance?",
        ],
        warnings: [
          "Debating Twitter while in a live position recruits confirmation bias on steroids.",
          "Recording only wins in social posts rewires your brain toward recklessness.",
        ],
        xp: 90,
        isPremium: true,
        quiz: [
          q(
            "p3q1",
            "A forced ‘bear case paragraph’ before a long mainly fights…",
            ["Low leverage", "Confirmation bias", "Tight spreads", "Fibonacci errors"],
            1,
            "It demands contrary evidence before committing.",
          ),
          q(
            "p3q2",
            "Anchoring bias often appears when…",
            [
              "You ignore your entry price emotionally",
              "You cling to a reference price (entry or round #) as ‘fair’",
              "You journal hourly",
              "You use ATR",
            ],
            1,
            "Anchoring ties decisions to arbitrary reference points.",
          ),
        ],
      },
      {
        id: "p4",
        moduleId: "psychology",
        title: "Stress, Sleep & Position Size",
        duration: 10,
        intro:
          "Under sleep debt, your amygdala reacts faster, your prefrontal ‘brake’ weaker — the same inputs produce larger size, earlier entries, later exits. Deep notes link physiology to risk: bad night → automatic −X% size cap until three nights recovered.",
        sections: [
          {
            heading: "Recognising cognitive depletion",
            body: "Signals: irritability at small losses, urge to ‘force’ clarity, scanning 30 pairs instead of your watchlist, checking news compulsively. These are not personality failures — they are cognitive load alarms. Your trading plan should include a hard stop for trading when two or more signals appear.",
          },
          {
            heading: "Sizing under stress",
            body: "Advanced traders pre-commit: stress day = half size or flat first hour. beginners often need full flat. Deep journal field: hours slept, caffeine count, exercise Y/N. After a month you will see your personal ruin profile.",
          },
          {
            heading: "Recovery protocol",
            body: "After tilt shutdown: 20-minute walk without screen, handwritten summary of emotional triggers, re-read plan aloud. Re-enter only if next setup is A-grade and size capped for one session. No exceptions.",
          },
        ],
        tips: [
          "Never ‘trade back’ focus after fatigue with bigger size — that compounds chemically and financially.",
          "Blue-light hygiene matters: late scrolling degrades next-day impulse control.",
        ],
        warnings: [
          "Alcohol + next-morning volatility is a measurable expectancy destroyer.",
          "Medication changes belong in your risk notes — variance spikes are real.",
        ],
        xp: 90,
        isPremium: true,
        quiz: [
          q(
            "p4q1",
            "After identifying tilt / cognitive depletion the most protective step is often…",
            [
              "Triple size to refocus",
              "Flat or sharply reduced size until protocol reset",
              "Switch to exotics",
              "Disable stops",
            ],
            1,
            "Protect capital first; clarity second.",
          ),
          q(
            "p4q2",
            "Logging sleep and stress alongside trades helps you…",
            [
              "Predict news",
              "See personal performance correlation with physiology",
              "Avoid taxes",
              "Guarantee wins",
            ],
            1,
            "Patterns emerge between state and outcomes.",
          ),
        ],
      },
      {
        id: "p5",
        moduleId: "psychology",
        title: "Expectancy, Discipline & the Long Game",
        duration: 11,
        intro:
          "Edge is expectancy measured over hundreds of trades, not three good weeks. Discipline is behaving the same on trade 300 as trade 3 when no one claps. Deep psychology accepts boring: repetition of +EV process under uncertainty is the profession.",
        sections: [
          {
            heading: "What 'positive expectancy' really means",
            body: "Even a +EV system loses often. Expectancy > 0 means that across the distribution, average outcome per risk unit trends positive with enough samples. Deep note: define sample size target (e.g. 50 trades) before judging any rule change — quit tuning on noise.",
          },
          {
            heading: "Discipline vs motivation",
            body: "Motivation is emotional fuel that empties. Discipline is pre-written behaviour when fuel is gone. Your checklist is discipline. Motivation watches YouTube highlight reels — irrelevant to your Tuesday afternoon pullback entry.",
            bullets: [
              "Build rituals that do not require inspiration: template, screenshots, alarm, shutdown time.",
              "Public accountability partners work when they review process, not P&L brags.",
            ],
          },
          {
            heading: "Longevity math",
            body: "Survive two years of marginal edge + improving execution and you beat most entrants who relied on adrenaline. Journal one line weekly: ‘Did I shorten my learning loop?’ Progress compounds quietly.",
          },
        ],
        tips: [
          "Celebrate following plan on a loss — that is career behaviour.",
          "Re-read this lesson monthly; the brain forgets truths that are not emotional.",
        ],
        warnings: [
          "Switching systems every two weeks guarantees you sample zero of them sufficiently.",
          "Comparing your month-3 curve to influencers’ month-36 curve is self-harm.",
        ],
        xp: 90,
        isPremium: true,
        quiz: [
          q(
            "p5q1",
            "Positive expectancy primarily refers to…",
            [
              "Never losing",
              "Favorable average outcome per risk over many trades",
              "High win rate only",
              "Using one indicator",
            ],
            1,
            "Expectancy is about the full long-run distribution.",
          ),
          q(
            "p5q2",
            "Discipline in trading is best described as…",
            [
              "Trading when inspired",
              "Following predefined process regardless of mood",
              "Increasing size after wins",
              "Avoiding journals",
            ],
            1,
            "Consistency under variable emotion defines discipline.",
          ),
        ],
      },
      ...AMHARIC_LESSONS_PSYCHOLOGY,
    ],
  },
];

export const LIBRARY_ITEMS: LibraryItem[] = [
  {
    id: "lib1",
    title: "Forex 101 Handbook",
    type: "PDF",
    language: "English",
    size: "4.2 MB",
    description: "Comprehensive 60-page beginner reference covering pairs, pips, lots and more.",
    isPremium: false,
    pdfUrl: "https://www.africau.edu/images/default/sample.pdf",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "lib2",
    title: "የፎሬክስ መመሪያ",
    type: "PDF",
    language: "Amharic",
    size: "3.8 MB",
    description: "የፎሬክስ ገበያን ለመጀመር ለአዲስ ተማሪዎች የተዘጋጀ ሙሉ መመሪያ።",
    isPremium: false,
    pdfUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1640470174407-3cbefc71e970?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "lib3",
    title: "Reading Charts in 10 Minutes",
    type: "Video",
    language: "English",
    duration: "10:24",
    description: "A clear visual walk-through of candlesticks and timeframes.",
    isPremium: false,
  },
  {
    id: "lib4",
    title: "Risk Management Cheatsheet",
    type: "Note",
    language: "English",
    description: "One-page summary of the 1% rule, stop placement and recovery math.",
    isPremium: false,
  },
  {
    id: "lib5",
    title: "የአደጋ አስተዳደር ማስታወሻ",
    type: "Note",
    language: "Amharic",
    description: "የ1% ህግ እና የማቆሚያ ማስቀመጥ መሰረታዊ ማስታወሻ።",
    isPremium: false,
  },
  {
    id: "lib6",
    title: "Advanced Smart Money Concepts",
    type: "PDF",
    language: "English",
    size: "8.1 MB",
    description: "Order blocks, liquidity sweeps and ICT-style execution.",
    isPremium: true,
    pdfUrl: "https://www.africau.edu/images/default/sample.pdf",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "lib7",
    title: "Live Trade Walkthrough — EUR/USD",
    type: "Video",
    language: "English",
    duration: "22:15",
    description: "Full breakdown of a multi-day swing trade with annotations.",
    isPremium: true,
  },
  {
    id: "lib8",
    title: "Trading Psychology Workbook",
    type: "PDF",
    language: "English",
    size: "2.6 MB",
    description: "Worksheets to identify your emotional patterns and biases.",
    isPremium: true,
    pdfUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "lib9",
    title: "London–NY overlap playbook",
    type: "Note",
    language: "English",
    size: "0.3 MB",
    description: "Volatility window checklist: liquidity targets, news avoidance, and scaling.",
    isPremium: false,
    pdfUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  },
  {
    id: "lib10",
    title: "የንግድ ሰዓት ማስታወሻ",
    type: "Note",
    language: "Amharic",
    size: "0.4 MB",
    description: "ለለንደን እና ለኒው ዮርክ ክፍተኞች የተዘጋጀ የሰዓት እና የስፖርት ማስታወሻ።",
    isPremium: false,
    pdfUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  },
  {
    id: "lib11",
    title: "Fibonacci retracements explained",
    type: "Video",
    language: "English",
    duration: "18:40",
    description: "Swing anchoring, confluence with structure, and invalidation.",
    isPremium: false,
    thumbnailUrl:
      "https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=800&q=80&auto=format&fit=crop",
  },
  {
    id: "lib12",
    title: "Liquidity sweep quick reference",
    type: "Note",
    language: "English",
    size: "0.2 MB",
    description: "Equal highs/lows, inducement, and when the sweep thesis is dead.",
    isPremium: true,
    pdfUrl: "https://www.africau.edu/images/default/sample.pdf",
  },
  {
    id: "lib13",
    title: "Fundamentals for FX traders",
    type: "Video",
    language: "English",
    duration: "41:05",
    description: "Rates, inflation prints, and NFP — only what price traders need.",
    isPremium: true,
    thumbnailUrl:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80&auto=format&fit=crop",
  },
  {
    id: "lib14",
    title: "MT5 workspace setup tour",
    type: "Video",
    language: "English",
    duration: "12:30",
    description: "Layouts, alerts, and one-click execution without clutter.",
    isPremium: false,
    thumbnailUrl:
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80&auto=format&fit=crop",
  },
  {
    id: "lib15",
    title: "Asian range breakout drill",
    type: "Video",
    language: "English",
    duration: "26:18",
    description: "Box definition, displacement filter, and partial take-profit ladder.",
    isPremium: true,
    thumbnailUrl:
      "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80&auto=format&fit=crop",
  },
  {
    id: "lib16",
    title: "Correlation & exposure matrix",
    type: "Note",
    language: "English",
    size: "0.45 MB",
    description: "See how many correlated USD bets your portfolio really holds.",
    isPremium: true,
    pdfUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  },
  {
    id: "lib17",
    title: "Journaling that actually helps",
    type: "Video",
    language: "English",
    duration: "33:42",
    description: "Screenshot workflow, grading rubric, and weekly review prompts.",
    isPremium: false,
    thumbnailUrl:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80&auto=format&fit=crop",
  },
  {
    id: "lib18",
    title: "የቪዲዮ ትምህርት — የጊዜ ክፍለ ጊዜዎች",
    type: "Video",
    language: "Amharic",
    duration: "15:55",
    description: "ለጀማሪዎች የተለያዩ የፎሬክስ ክፍለ ጊዜዎች እና ምርጫዎች።",
    isPremium: false,
    thumbnailUrl:
      "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800&q=80&auto=format&fit=crop",
  },
];

export const SIGNALS: Signal[] = [
  {
    id: "s1",
    pair: "EUR/USD",
    direction: "BUY",
    entry: 1.0842,
    takeProfit: 1.0915,
    stopLoss: 1.0805,
    timeframe: "H4",
    rationale:
      "Bullish engulfing at H4 demand, RSI reset from oversold, US session liquidity above prior high.",
    postedAt: "2026-04-28T07:15:00Z",
    status: "active",
    isPremium: false,
  },
  {
    id: "s2",
    pair: "GBP/JPY",
    direction: "SELL",
    entry: 192.4,
    takeProfit: 191.1,
    stopLoss: 193.05,
    timeframe: "H1",
    rationale:
      "Rejection from H4 supply zone, momentum divergence on RSI, room down to prior swing low.",
    postedAt: "2026-04-28T06:00:00Z",
    status: "active",
    isPremium: false,
  },
  {
    id: "s3",
    pair: "XAU/USD",
    direction: "BUY",
    entry: 2335.5,
    takeProfit: 2358.0,
    stopLoss: 2324.0,
    timeframe: "H1",
    rationale: "Liquidity sweep below Asian low, bullish reaction at daily POC.",
    postedAt: "2026-04-28T05:30:00Z",
    status: "active",
    isPremium: true,
  },
  {
    id: "s4",
    pair: "USD/JPY",
    direction: "SELL",
    entry: 156.2,
    takeProfit: 155.1,
    stopLoss: 156.85,
    timeframe: "H4",
    rationale: "BoJ intervention zone overhead, structure shift on M30, clean run to equal lows.",
    postedAt: "2026-04-27T22:10:00Z",
    status: "tp_hit",
    isPremium: true,
  },
  {
    id: "s5",
    pair: "AUD/USD",
    direction: "BUY",
    entry: 0.6588,
    takeProfit: 0.664,
    stopLoss: 0.6562,
    timeframe: "H4",
    rationale: "Higher low at trendline support, commodity correlation aligning.",
    postedAt: "2026-04-27T14:45:00Z",
    status: "active",
    isPremium: true,
  },
];

export const PAYMENT_METHODS = [
  {
    id: "cbe",
    name: "Commercial Bank of Ethiopia",
    type: "Bank Transfer",
    icon: "business",
    color: "#1E3A8A",
    accountName: "FX Academy Pro PLC",
    accountNumber: "1000050628 0358",
    instructions: [
      "Transfer the exact amount to the account above.",
      "Use your registered email as the deposit reason.",
      "Take a screenshot of the confirmation SMS or receipt.",
      "Upload the proof or paste the transaction ID below.",
    ],
  },
  {
    id: "telebirr",
    name: "Telebirr",
    type: "Mobile Money",
    icon: "phone-portrait",
    color: "#10B981",
    accountName: "FX Academy Pro",
    accountNumber: "+251 911 234 567",
    instructions: [
      "Open Telebirr and choose Send Money.",
      "Enter the merchant number above and the exact amount.",
      "Save the Telebirr reference number from the SMS.",
      "Paste the reference below to complete your request.",
    ],
  },
  {
    id: "chapa",
    name: "Chapa",
    type: "Card / Online",
    icon: "card",
    color: "#4ECDC4",
    accountName: "FX Academy Pro",
    accountNumber: "Pay securely via Chapa checkout",
    instructions: [
      "You will be redirected to Chapa to enter your card or wallet.",
      "Use any Visa, Mastercard, Telebirr or HelloCash account.",
      "Approval is automatic once Chapa confirms the payment.",
    ],
  },
];

export const PREMIUM_PLANS = [
  {
    id: "lifetime",
    name: "Lifetime Access",
    price: 1000,
    currency: "ETB",
    period: "one-time",
    saveLabel: "Pay once · own forever",
    popular: true,
  },
];

export const PREMIUM_BENEFITS = [
  {
    icon: "infinite",
    title: "Lifetime access",
    desc: "One payment of 1,000 ETB. No renewals, no surprise charges.",
  },
  {
    icon: "lock-open",
    title: "Unlock all modules",
    desc: "Risk management, psychology and advanced technicals.",
  },
  {
    icon: "pulse",
    title: "Daily premium signals",
    desc: "Curated EUR/USD, GBP/JPY, XAU/USD setups with rationale.",
  },
  {
    icon: "library",
    title: "Full premium library",
    desc: "PDFs, video walkthroughs and Amharic notes.",
  },
  {
    icon: "ribbon",
    title: "Verifiable certificates",
    desc: "Earn certificates after each module final exam.",
  },
  { icon: "headset", title: "Priority support", desc: "Get help from a mentor within 24 hours." },
];

export const DEFAULT_ADMIN_PIN = "2468";
