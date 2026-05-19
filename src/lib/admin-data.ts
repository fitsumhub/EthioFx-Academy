// Admin panel mock data

export const ADMIN_STATS = {
  totalUsers: 1847,
  activeToday: 312,
  vipUsers: 248,
  totalRevenue: 248000, // 248 VIPs × 1000 ETB
  totalCourses: 12,
  totalVideoViews: 54320,
};

export const USER_GROWTH_DATA = [
  { month: "Nov", users: 410, vip: 45 },
  { month: "Dec", users: 620, vip: 78 },
  { month: "Jan", users: 850, vip: 112 },
  { month: "Feb", users: 1100, vip: 148 },
  { month: "Mar", users: 1380, vip: 189 },
  { month: "Apr", users: 1620, vip: 224 },
  { month: "May", users: 1847, vip: 248 },
];

export const REVENUE_DATA = [
  { month: "Nov", revenue: 45000 },
  { month: "Dec", revenue: 78000 },
  { month: "Jan", revenue: 112000 },
  { month: "Feb", revenue: 148000 },
  { month: "Mar", revenue: 189000 },
  { month: "Apr", revenue: 224000 },
  { month: "May", revenue: 248000 },
];

export const DAILY_ACTIVE_DATA = [
  { day: "Mon", users: 198 },
  { day: "Tue", users: 245 },
  { day: "Wed", users: 287 },
  { day: "Thu", users: 312 },
  { day: "Fri", users: 334 },
  { day: "Sat", users: 278 },
  { day: "Sun", users: 220 },
];

export const ENGAGEMENT_DATA = [
  { name: "Videos", value: 38 },
  { name: "Lessons", value: 30 },
  { name: "Books", value: 18 },
  { name: "Signals", value: 14 },
];

export const MOCK_USERS = [
  { id: "u1", name: "Abebe Girma", email: "abebe@gmail.com", type: "VIP", joined: "2025-11-12", lastActive: "2026-05-17", status: "active", xp: 1240 },
  { id: "u2", name: "Tigist Haile", email: "tigist@yahoo.com", type: "Free", joined: "2025-12-03", lastActive: "2026-05-16", status: "active", xp: 480 },
  { id: "u3", name: "Dawit Bekele", email: "dawit.b@outlook.com", type: "VIP", joined: "2025-12-18", lastActive: "2026-05-17", status: "active", xp: 2100 },
  { id: "u4", name: "Hana Tesfaye", email: "hana.t@gmail.com", type: "Free", joined: "2026-01-05", lastActive: "2026-05-14", status: "active", xp: 290 },
  { id: "u5", name: "Yonas Alemu", email: "yonas.alemu@gmail.com", type: "VIP", joined: "2026-01-22", lastActive: "2026-05-17", status: "active", xp: 1890 },
  { id: "u6", name: "Meron Tadesse", email: "meron.t@gmail.com", type: "Free", joined: "2026-02-10", lastActive: "2026-05-10", status: "active", xp: 150 },
  { id: "u7", name: "Solomon Kebede", email: "sol.kebede@gmail.com", type: "VIP", joined: "2026-02-28", lastActive: "2026-05-16", status: "active", xp: 3400 },
  { id: "u8", name: "Bethlehem Negash", email: "beth.negash@gmail.com", type: "Free", joined: "2026-03-15", lastActive: "2026-04-28", status: "suspended", xp: 60 },
  { id: "u9", name: "Mikias Worku", email: "mikias.w@gmail.com", type: "VIP", joined: "2026-03-30", lastActive: "2026-05-17", status: "active", xp: 980 },
  { id: "u10", name: "Selam Desta", email: "selam.desta@gmail.com", type: "Free", joined: "2026-04-12", lastActive: "2026-05-15", status: "active", xp: 340 },
  { id: "u11", name: "Amanuel Tefera", email: "aman.t@gmail.com", type: "Free", joined: "2026-04-25", lastActive: "2026-05-13", status: "active", xp: 120 },
  { id: "u12", name: "Lidya Hailu", email: "lidya.h@gmail.com", type: "VIP", joined: "2026-05-02", lastActive: "2026-05-17", status: "active", xp: 760 },
];

export const MOCK_PAYMENTS = [
  { id: "p1", user: "Abebe Girma", email: "abebe@gmail.com", method: "CBE Birr", amount: 1000, status: "approved", date: "2025-11-12", ref: "CBE2025111234" },
  { id: "p2", user: "Dawit Bekele", email: "dawit.b@outlook.com", method: "Telebirr", amount: 1000, status: "approved", date: "2025-12-18", ref: "TB20251218789" },
  { id: "p3", user: "Yonas Alemu", email: "yonas.alemu@gmail.com", method: "CBE Birr", amount: 1000, status: "approved", date: "2026-01-22", ref: "CBE2026012201" },
  { id: "p4", user: "Fetiya Mohammed", email: "fetiya.m@gmail.com", method: "Telebirr", amount: 1000, status: "pending", date: "2026-05-16", ref: "TB20260516445" },
  { id: "p5", user: "Natnael Girma", email: "natnael.g@gmail.com", method: "CBE Birr", amount: 1000, status: "pending", date: "2026-05-17", ref: "CBE2026051712" },
  { id: "p6", user: "Rahel Haile", email: "rahel.h@gmail.com", method: "Chapa", amount: 1000, status: "rejected", date: "2026-05-10", ref: "CHP20260510889" },
];

export const MOCK_COURSES = [
  { id: "c1", title: "Forex Fundamentals", lessons: 6, enrolled: 1420, level: "Beginner", premium: false, thumb: "📈" },
  { id: "c2", title: "Technical Analysis Masterclass", lessons: 9, enrolled: 1100, level: "Intermediate", premium: false, thumb: "📊" },
  { id: "c3", title: "Risk Management Essentials", lessons: 5, enrolled: 980, level: "Beginner", premium: false, thumb: "🛡️" },
  { id: "c4", title: "Advanced Price Action", lessons: 11, enrolled: 248, level: "Advanced", premium: true, thumb: "🏆" },
  { id: "c5", title: "ICT Inner Circle Trader", lessons: 14, enrolled: 248, level: "Advanced", premium: true, thumb: "💎" },
  { id: "c6", title: "Psychology of Trading", lessons: 7, enrolled: 720, level: "Intermediate", premium: false, thumb: "🧠" },
];

export const MOCK_VIDEOS = [
  { id: "v1", title: "Forex for Beginners — Complete Course", views: 12400, duration: "2h 14m", premium: false, channel: "The Trading Channel" },
  { id: "v2", title: "Candlestick Charts Masterclass", views: 8900, duration: "38m", premium: false, channel: "Rayner Teo" },
  { id: "v3", title: "Support & Resistance Mastery", views: 7200, duration: "51m", premium: false, channel: "Trading with Rayner" },
  { id: "v4", title: "Risk Management — #1 Skill", views: 9800, duration: "27m", premium: false, channel: "The Trading Geek" },
  { id: "v5", title: "ICT Order Blocks & Fair Value Gaps", views: 6100, duration: "1h 22m", premium: true, channel: "ICT Mentorship" },
  { id: "v6", title: "Live Trading — EUR/USD Price Action", views: 10020, duration: "1h 45m", premium: true, channel: "EthioForex Academy Live" },
];

export const MOCK_BOOKS = [
  { id: "b1", title: "Currency Trading for Dummies", author: "Brian Dolan", downloads: 890, pages: 408, level: "Beginner", premium: false },
  { id: "b2", title: "Trading in the Zone", author: "Mark Douglas", downloads: 1240, pages: 240, level: "Intermediate", premium: false },
  { id: "b3", title: "Reminiscences of a Stock Operator", author: "Edwin Lefèvre", downloads: 670, pages: 288, level: "All levels", premium: false },
  { id: "b4", title: "Japanese Candlestick Charting", author: "Steve Nison", downloads: 420, pages: 315, level: "Intermediate", premium: true },
  { id: "b5", title: "The New Market Wizards", author: "Jack D. Schwager", downloads: 310, pages: 493, level: "Advanced", premium: true },
  { id: "b6", title: "Forex Price Action Scalping", author: "Bob Volman", downloads: 280, pages: 374, level: "Advanced", premium: true },
];

export const MOCK_QUIZZES = [
  { id: "q1", title: "Forex Basics Quiz", course: "Forex Fundamentals", questions: 10, avgScore: 78, taken: 940 },
  { id: "q2", title: "Candlestick Patterns Test", course: "Technical Analysis Masterclass", questions: 15, avgScore: 65, taken: 720 },
  { id: "q3", title: "Risk Management Quiz", course: "Risk Management Essentials", questions: 8, avgScore: 82, taken: 610 },
  { id: "q4", title: "Price Action Assessment", course: "Advanced Price Action", questions: 20, avgScore: 58, taken: 248 },
];

export const ACTIVITY_FEED = [
  { id: 1, type: "vip", message: "Natnael Girma submitted a VIP payment request", time: "2 min ago", icon: "💎" },
  { id: 2, type: "user", message: "Fetiya Mohammed registered a new account", time: "14 min ago", icon: "👤" },
  { id: 3, type: "vip", message: "Fetiya Mohammed submitted a VIP payment request", time: "18 min ago", icon: "💎" },
  { id: 4, type: "course", message: "New lesson added to Forex Fundamentals", time: "1h ago", icon: "📚" },
  { id: 5, type: "user", message: "Amanuel Tefera registered a new account", time: "2h ago", icon: "👤" },
  { id: 6, type: "video", message: "New video uploaded: Live Trading Session", time: "3h ago", icon: "🎥" },
  { id: 7, type: "vip", message: "Solomon Kebede VIP payment approved", time: "5h ago", icon: "✅" },
  { id: 8, type: "user", message: "Selam Desta registered a new account", time: "6h ago", icon: "👤" },
];
