DROP POLICY IF EXISTS "Anyone can read store settings" ON public.store_settings;
CREATE POLICY "Anyone can read store settings" ON public.store_settings
  FOR SELECT
  TO anon, authenticated
  USING (id = 1);