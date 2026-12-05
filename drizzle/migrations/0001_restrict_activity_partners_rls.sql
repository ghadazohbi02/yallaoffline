DROP POLICY IF EXISTS activity_partners_public ON public.activity_partners;
DROP POLICY IF EXISTS activity_partners_read ON public.activity_partners;

REVOKE SELECT ON public.activity_partners FROM anon;

CREATE POLICY activity_partners_read
  ON public.activity_partners
  FOR SELECT
  TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE VIEW public.public_activity_partners WITH (security_barrier = true) AS
  SELECT id, name, neighborhood, verification_status, verified_at
  FROM public.activity_partners;

GRANT SELECT ON public.public_activity_partners TO anon, authenticated;