-- Seed: Amharic Forex Trading Guide PDF
-- Served from the public/ folder at /forex-amharic-guide.pdf

INSERT INTO library_resources (
  type,
  title,
  title_am,
  description,
  description_am,
  file_url,
  file_path,
  file_size_bytes,
  mime_type,
  thumbnail_url,
  thumbnail_path,
  is_premium,
  created_at
)
SELECT
  'pdf',
  'Forex Trading — Beginner to Strategy (Amharic)',
  'ፎሬክስ ትሬዲንግ ከጀማሪ እስክ እስትራቴጂ',
  'A 27-page complete Forex trading guide in Amharic — covers market structure, ICT/SMC concepts (Order Blocks, Fair Value Gaps, Liquidity), Risk Management, Silver Bullet strategy, Prop Firms, and the 30-Day Challenge. Perfect for beginner traders.',
  'ፎሬክስን ከጀምሮ እስከ ዝርዝር ስትራቴጂዎች (ICT/SMC, Silver Bullet, Order Blocks, Risk Management) ድረስ ሙሉ ለሙሉ በአማርኛ የተዘጋጀ 27-ገጽ መምሪያ። ለጀማሪ ነጋዴዎች ልዩ ነው።',
  '/forex-amharic-guide.pdf',
  NULL,
  4780429,
  'application/pdf',
  NULL,
  NULL,
  false,
  now()
WHERE NOT EXISTS (
  SELECT 1 FROM library_resources WHERE file_url = '/forex-amharic-guide.pdf'
);
