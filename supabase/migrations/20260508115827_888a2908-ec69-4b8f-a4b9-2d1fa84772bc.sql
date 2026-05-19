
ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'monthly',
  ADD COLUMN IF NOT EXISTS reviewed_by uuid;

INSERT INTO storage.buckets (id, name, public)
VALUES ('payment-proofs', 'payment-proofs', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Users upload own proof" ON storage.objects;
CREATE POLICY "Users upload own proof"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'payment-proofs'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users read own proof" ON storage.objects;
CREATE POLICY "Users read own proof"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'payment-proofs'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Admins read all proofs" ON storage.objects;
CREATE POLICY "Admins read all proofs"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'payment-proofs'
  AND public.has_role(auth.uid(), 'admin')
);

CREATE OR REPLACE FUNCTION public.apply_payment_approval()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  add_days int;
  base_until timestamptz;
BEGIN
  IF NEW.status = 'approved' AND (OLD.status IS DISTINCT FROM 'approved') THEN
    add_days := CASE WHEN NEW.plan = 'yearly' THEN 365 ELSE 30 END;

    SELECT GREATEST(COALESCE(premium_until, now()), now())
      INTO base_until
      FROM public.profiles WHERE id = NEW.user_id;

    UPDATE public.profiles
      SET is_premium = true,
          premium_until = base_until + (add_days || ' days')::interval,
          updated_at = now()
      WHERE id = NEW.user_id;

    NEW.reviewed_at := now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_apply_payment_approval ON public.payments;
CREATE TRIGGER trg_apply_payment_approval
BEFORE UPDATE ON public.payments
FOR EACH ROW EXECUTE FUNCTION public.apply_payment_approval();
