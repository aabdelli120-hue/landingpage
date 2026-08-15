-- Allow the marketing site to read only the public credit numbers.
-- Does not expose AI prompts or other app_settings keys.
create policy "app_settings_public_credit_select" on public.app_settings
  for select to anon, authenticated
  using (key in ('trial_stars', 'generation_cost_stars'));
