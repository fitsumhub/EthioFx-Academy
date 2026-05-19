-- Seed a demo user for testing purposes
-- Email: demo@ethioforexacademy.com  |  Password: demo123456

INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  role,
  aud
)
VALUES (
  'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
  '00000000-0000-0000-0000-000000000000',
  'demo@ethioforexacademy.com',
  crypt('demo123456', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"display_name":"Demo Trader"}',
  now(),
  now(),
  'authenticated',
  'authenticated'
)
ON CONFLICT (id) DO NOTHING;

-- Create a profile for the demo user
INSERT INTO public.profiles (id, email, display_name, xp, level, streak_days)
VALUES (
  'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
  'demo@ethioforexacademy.com',
  'Demo Trader',
  350,
  2,
  5
)
ON CONFLICT (id) DO NOTHING;
