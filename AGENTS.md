# KPN SPORTS – Project Guidelines

- **Database:** Keep `supabase/migrations/` and `drizzle/` schema managed via migrations rather than ad-hoc edits.
- **Generated files:** Do not edit files marked as automatically generated.
- **Secrets:** Never commit secret values (`SUPABASE_SERVICE_ROLE_KEY`, API keys) into the repository.

## Project rules
- Public store data is read through one server function (`getStorefront`) loaded in the root route; pages read it with `useStorefront()`. Why: one cached read feeds every page and SSR.
- Order totals, prices and stock are recomputed on the server in `createOrder`; never trust amounts from the browser. Why: the checkout is public.
- Admin writes go through the browser Supabase client under admin-only RLS (`has_role`); orders are inserted only by server code. Why: the database is the security boundary.
- Product photos live in the private `product-images` bucket (or local `public/uploads/` in dev) and are served through `/api/public/product-image/$`.
- Admin sign-in maps the username to `<username>@kpnsports.local` (see `src/lib/admin.ts`); sign-ups are disabled. Change the password in Admin → Settings before production.
