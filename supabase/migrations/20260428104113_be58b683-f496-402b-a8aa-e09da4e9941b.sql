-- Enums
CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TYPE public.signal_direction AS ENUM ('buy', 'sell');
CREATE TYPE public.payment_method AS ENUM ('cbe', 'telebirr', 'chapa');
CREATE TYPE public.payment_status AS ENUM ('pending', 'approved', 'rejected');

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  email TEXT,
  language TEXT NOT NULL DEFAULT 'en',
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  streak_days INTEGER NOT NULL DEFAULT 0,
  last_active_date DATE,
  is_premium BOOLEAN NOT NULL DEFAULT false,
  premium_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- User roles (separate table - critical for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer role check
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Modules
CREATE TABLE public.modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  title_am TEXT,
  description TEXT,
  description_am TEXT,
  icon TEXT,
  color TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_premium BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;

-- Lessons
CREATE TABLE public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  title_am TEXT,
  duration_min INTEGER NOT NULL DEFAULT 5,
  content TEXT NOT NULL,
  content_am TEXT,
  tips TEXT[],
  warnings TEXT[],
  xp_reward INTEGER NOT NULL DEFAULT 10,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_premium BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(module_id, slug)
);
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;

-- Lesson progress
CREATE TABLE public.lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, lesson_id)
);
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;

-- Signals
CREATE TABLE public.signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pair TEXT NOT NULL,
  direction public.signal_direction NOT NULL,
  entry_price NUMERIC NOT NULL,
  take_profit NUMERIC NOT NULL,
  stop_loss NUMERIC NOT NULL,
  notes TEXT,
  is_premium BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.signals ENABLE ROW LEVEL SECURITY;

-- Payments
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  method public.payment_method NOT NULL,
  amount_etb NUMERIC NOT NULL,
  transaction_ref TEXT,
  proof_url TEXT,
  status public.payment_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ
);
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Updated_at trigger for profiles
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  );
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RLS POLICIES

-- profiles: own access only
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins view all profiles" ON public.profiles FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- user_roles
CREATE POLICY "Users view own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- modules: public read for authenticated
CREATE POLICY "Authenticated view modules" ON public.modules FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage modules" ON public.modules FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- lessons
CREATE POLICY "Authenticated view lessons" ON public.lessons FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage lessons" ON public.lessons FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- lesson_progress
CREATE POLICY "Users view own progress" ON public.lesson_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own progress" ON public.lesson_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own progress" ON public.lesson_progress FOR DELETE USING (auth.uid() = user_id);

-- signals
CREATE POLICY "Authenticated view signals" ON public.signals FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage signals" ON public.signals FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- payments
CREATE POLICY "Users view own payments" ON public.payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create own payments" ON public.payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins view all payments" ON public.payments FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update payments" ON public.payments FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

-- SEED DATA
INSERT INTO public.modules (slug, title, title_am, description, description_am, icon, color, order_index, is_premium) VALUES
  ('forex-basics', 'Forex Basics', 'የፎሬክስ መሰረታዊ', 'Understand currencies, pips, lots, and how the Forex market works.', 'ስለ ምንዛሬዎች፣ ፒፕስ እና የፎሬክስ ገበያ እንዴት እንደሚሰራ ይማሩ።', 'BookOpen', 'primary', 1, false),
  ('technical-analysis', 'Technical Analysis', 'ቴክኒካል ትንታኔ', 'Read charts, candlesticks, indicators and identify trends.', 'ቻርቶችን፣ ሻማዎችን እና አመልካቾችን ያንብቡ።', 'LineChart', 'accent', 2, false),
  ('risk-management', 'Risk Management', 'የአደጋ አስተዳደር', 'Position sizing, stop losses, and protecting your capital.', 'የቦታ መጠን፣ ማቆሚያ ኪሳራዎች እና ካፒታልዎን መጠበቅ።', 'Shield', 'success', 3, true),
  ('trading-psychology', 'Trading Psychology', 'የንግድ ሥነ ልቦና', 'Master emotions, discipline, and a professional trader mindset.', 'ስሜቶችን እና ተግሣጽን ይቆጣጠሩ።', 'Brain', 'warning', 4, true);

-- Lessons: Forex Basics
INSERT INTO public.lessons (module_id, slug, title, title_am, duration_min, content, tips, warnings, xp_reward, order_index, is_premium)
SELECT id, 'what-is-forex', 'What is Forex?', 'ፎሬክስ ምንድን ነው?', 6,
'Forex (foreign exchange) is the global market where currencies are traded against each other. It is the largest financial market in the world with over $7 trillion traded daily.

Currencies are always traded in pairs, like EUR/USD. The first currency is the base, the second is the quote. The price tells you how much of the quote currency you need to buy one unit of the base currency.

Forex is open 24 hours a day, 5 days a week, across major sessions: Sydney, Tokyo, London, and New York.',
ARRAY['Start with major pairs like EUR/USD — they have the lowest spreads.', 'Track the London/New York overlap for highest liquidity.'],
ARRAY['Forex is highly volatile. Most retail traders lose money. Never trade with money you cannot afford to lose.'],
15, 1, false FROM public.modules WHERE slug='forex-basics';

INSERT INTO public.lessons (module_id, slug, title, title_am, duration_min, content, tips, warnings, xp_reward, order_index, is_premium)
SELECT id, 'pips-lots-leverage', 'Pips, Lots & Leverage', 'ፒፕስ፣ ሎቶች እና ሌቨሬጅ', 8,
'A **pip** is the smallest standardized price move in a currency pair — usually the 4th decimal (0.0001).

A **lot** is the trade size:
- Standard lot = 100,000 units
- Mini lot = 10,000 units
- Micro lot = 1,000 units

**Leverage** lets you control a large position with little capital (e.g. 1:100 means $100 controls $10,000). It magnifies both profits AND losses.',
ARRAY['Begin with micro lots while learning.', 'Calculate pip value before entering any trade.'],
ARRAY['High leverage is the #1 reason new traders blow their accounts. Use it cautiously.'],
20, 2, false FROM public.modules WHERE slug='forex-basics';

INSERT INTO public.lessons (module_id, slug, title, duration_min, content, tips, warnings, xp_reward, order_index, is_premium)
SELECT id, 'order-types', 'Order Types', 7,
'**Market order** — buy or sell instantly at current price.
**Limit order** — buy lower or sell higher than current price.
**Stop order** — triggers when price hits a level (used for breakouts or stop-losses).

Every trade should have a Stop Loss (SL) to limit losses and a Take Profit (TP) to lock in gains.',
ARRAY['Always set SL and TP before opening a trade.', 'Risk-to-reward ratio of 1:2 or better is recommended.'],
ARRAY['Trading without a stop-loss is gambling, not trading.'],
15, 3, false FROM public.modules WHERE slug='forex-basics';

-- Lessons: Technical Analysis
INSERT INTO public.lessons (module_id, slug, title, duration_min, content, tips, warnings, xp_reward, order_index, is_premium)
SELECT id, 'candlestick-basics', 'Reading Candlesticks', 9,
'Each candlestick shows price action over a period: open, high, low, close.

- **Green/bullish**: close > open
- **Red/bearish**: close < open
- **Wicks**: highs and lows reached during the period

Common patterns: Doji (indecision), Hammer (reversal up), Shooting Star (reversal down), Engulfing (strong reversal).',
ARRAY['Combine candlesticks with support/resistance for reliability.', 'Wait for candle close before acting.'],
ARRAY['Single candles are weak signals. Always confirm with context.'],
20, 1, false FROM public.modules WHERE slug='technical-analysis';

INSERT INTO public.lessons (module_id, slug, title, duration_min, content, tips, warnings, xp_reward, order_index, is_premium)
SELECT id, 'support-resistance', 'Support & Resistance', 8,
'**Support**: price level where buyers tend to step in.
**Resistance**: level where sellers tend to step in.

These zones come from previous highs, lows, and round numbers. Once broken, support often becomes resistance and vice-versa.',
ARRAY['Draw zones, not exact lines — price is fuzzy.', 'Higher timeframe levels are more important.'],
ARRAY['Levels eventually break. Always have a stop loss beyond them.'],
20, 2, false FROM public.modules WHERE slug='technical-analysis';

-- Lessons: Risk Management
INSERT INTO public.lessons (module_id, slug, title, duration_min, content, tips, warnings, xp_reward, order_index, is_premium)
SELECT id, 'one-percent-rule', 'The 1% Risk Rule', 7,
'Never risk more than 1–2% of your account on a single trade.

Example: $1,000 account, 1% risk = $10 max loss per trade. With a 50-pip stop loss, you would size your trade so each pip = $0.20.

This means even 10 losing trades in a row only cost you ~10% of your account — survivable.',
ARRAY['Calculate position size BEFORE entering a trade.', 'Use a position size calculator.'],
ARRAY['Risking 10%+ per trade will blow your account during a normal losing streak.'],
25, 1, true FROM public.modules WHERE slug='risk-management';

-- Lessons: Trading Psychology
INSERT INTO public.lessons (module_id, slug, title, duration_min, content, tips, warnings, xp_reward, order_index, is_premium)
SELECT id, 'fear-and-greed', 'Fear & Greed', 6,
'The two enemies of every trader:

- **Fear** makes you exit winners too early or skip valid setups.
- **Greed** makes you over-leverage, hold losers, or revenge-trade.

Solution: a written trading plan you follow mechanically. Decide rules when calm, execute when in the market.',
ARRAY['Journal every trade and the emotion behind it.', 'Step away after 2 consecutive losses.'],
ARRAY['Revenge trading after a loss is the fastest path to ruin.'],
25, 1, true FROM public.modules WHERE slug='trading-psychology';

-- Sample signals
INSERT INTO public.signals (pair, direction, entry_price, take_profit, stop_loss, notes, is_premium) VALUES
  ('EUR/USD', 'buy', 1.0850, 1.0920, 1.0810, 'London session breakout setup. Educational use only.', false),
  ('GBP/USD', 'sell', 1.2650, 1.2580, 1.2690, 'Rejection at daily resistance.', false),
  ('XAU/USD', 'buy', 2340.00, 2365.00, 2325.00, 'Pullback to demand zone.', true),
  ('USD/JPY', 'sell', 156.80, 155.90, 157.30, 'Bearish divergence on H4.', true);