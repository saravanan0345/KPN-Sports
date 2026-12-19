<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Public store data is read through one server function (`getStorefront`) loaded in the root route; pages read it with `useStorefront()`. Why: one cached read feeds every page and SSR.
- Order totals, prices and stock are recomputed on the server in `createOrder`; never trust amounts from the browser. Why: the checkout is public.
- Admin writes go through the browser Supabase client under admin-only RLS (`has_role`); orders are inserted only by server code. Why: the database is the security boundary.
- Product photos live in the private `product-images` bucket and are served through `/api/public/product-image/$`. Why: the workspace blocks public buckets.
- Admin sign-in maps the username to `<username>@kpnsports.local` (see `src/lib/admin.ts`); sign-ups are disabled. Change the password in Admin → Settings before production.
