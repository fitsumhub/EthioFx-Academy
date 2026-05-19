-- Resource type enum
CREATE TYPE public.resource_type AS ENUM ('pdf', 'video', 'note');

-- Library resources table
CREATE TABLE public.library_resources (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type public.resource_type NOT NULL,
  title text NOT NULL,
  title_am text,
  description text,
  description_am text,
  file_url text,
  file_path text,
  file_size_bytes bigint,
  mime_type text,
  is_premium boolean NOT NULL DEFAULT false,
  uploaded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.library_resources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated view library"
  ON public.library_resources FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Admins manage library"
  ON public.library_resources FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_library_resources_updated
  BEFORE UPDATE ON public.library_resources
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Public storage bucket for library files
INSERT INTO storage.buckets (id, name, public)
VALUES ('library', 'library', true);

-- Anyone can read (bucket is public)
CREATE POLICY "Public read library files"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'library');

-- Only admins can upload/update/delete
CREATE POLICY "Admins upload library files"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'library' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update library files"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'library' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete library files"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'library' AND public.has_role(auth.uid(), 'admin'));