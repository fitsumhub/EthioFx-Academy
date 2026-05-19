-- Fix search_path on functions
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- Revoke public execute on SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon;
-- has_role needs to be callable by authenticated users for RLS policies to work, but RLS calls run as the policy owner, so we keep it accessible
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated;