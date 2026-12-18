-- Public Issues Portal: citizen issue reporting, tracking, and resolved archive

CREATE TABLE IF NOT EXISTS public.public_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_id text NOT NULL UNIQUE,
  is_anonymous boolean NOT NULL DEFAULT false,
  reporter_name text,
  reporter_phone text,
  district_id uuid REFERENCES public.districts(id) ON DELETE SET NULL,
  location_detail text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  evidence_url text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_review', 'published', 'resolved')),
  admin_note text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_public_issues_status_updated
  ON public.public_issues (status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_public_issues_district
  ON public.public_issues (district_id);

DROP TRIGGER IF EXISTS set_public_issues_updated_at ON public.public_issues;
CREATE TRIGGER set_public_issues_updated_at
  BEFORE UPDATE ON public.public_issues
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.public_issues ENABLE ROW LEVEL SECURITY;

-- Restrict base privileges so anon can NEVER read reporter PII columns
REVOKE ALL ON TABLE public.public_issues FROM anon, authenticated;

GRANT INSERT (
  tracking_id,
  is_anonymous,
  reporter_name,
  reporter_phone,
  district_id,
  location_detail,
  title,
  description,
  evidence_url
) ON TABLE public.public_issues TO anon;

GRANT SELECT (
  id,
  tracking_id,
  is_anonymous,
  district_id,
  location_detail,
  title,
  description,
  evidence_url,
  status,
  admin_note,
  created_at,
  updated_at
) ON TABLE public.public_issues TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.public_issues TO authenticated;

CREATE POLICY "Public can submit public issues"
  ON public.public_issues FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'pending' AND admin_note IS NULL);

CREATE POLICY "Public can read resolved public issues"
  ON public.public_issues FOR SELECT
  TO anon
  USING (status = 'resolved');

CREATE POLICY "Owners can manage public issues"
  ON public.public_issues FOR ALL
  TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());
