# CLAUDE.md

<!-- jtdn-default-rules v1 -->
## Default rules for every build (set by Joseph, 22 Dec 2026)

These rules hold in every session, in the cloud or on the laptop, without Joseph having to ask. Apply them to new code and whenever you touch an existing form or key.

### 1. Bot protection on every public form

Every public form (sign-up, contact, waitlist, lead, application, newsletter) must block bots on the server, not only in the browser:

- **Hidden trap field**: an extra input (for example `website`) moved off-screen, not `display:none`. Any value means a bot.
- **Minimum fill time**: the page gets a signed token when the form loads (for example `GET /api/form-token`, HMAC with a server-only secret). Reject a post with no valid token, or one sent less than 3 seconds after the token was issued, or more than 12 hours after.
- **Junk-text check**: score the fields for gibberish (random mixed-case names, digit-only messages, links in name fields, repeated characters). A score of 3 or more is a bot.
- **Per-visitor rate limit**: keyed by client IP (`x-forwarded-for` / `x-real-ip`), stored server-side (Supabase table or similar), not only in memory.
- **Database rules**: RLS on. No anon INSERT policy on form tables. The browser never writes straight to a table; only the server route inserts, using the service role key on the server only.
- **Blocked entries**: drop them, or store them with status `spam`. Never send a notification email or SMS for a blocked entry. Return the same success response so bots learn nothing.
- **Escape user text** in any email or HTML you build from a form (`escapeHtml`).
- Reference pattern: `lib/form-guard.ts` in the `fix/block-bot-signups` branch of `honestworkers-project`.

### 2. Environment variables and keys (must work from the cloud)

- Never ask Joseph to paste a key in chat. Never put a key in code, commits, logs or chat.
- In cloud sessions, set and read Vercel environment variables through the **Composio Vercel tools** (`VERCEL_FILTER_PROJECT_ENVS`, `VERCEL_ADD_ENVIRONMENT_VARIABLE`, `VERCEL_EDIT_PROJECT_ENV`, `VERCEL_GET_SHARED_ENV_VARIABLES`, `VERCEL_UPDATE_SHARED_ENV_VARIABLE`), Vercel team `7evenbillions-projects`. The built-in Vercel connector is refused on environment variables. On the laptop the Vercel CLI also works.
- Keys used by many apps (one Paystack account for all apps, Resend, Hubtel and so on) live as Vercel **team Shared Environment Variables**. For a new project, link the shared variable to the project (`VERCEL_UPDATE_SHARED_ENV_VARIABLE` with `projectIdUpdates.link`) instead of copying the value. If the project already has its own variable with the same name, leave it alone.
- Use type `sensitive` for secrets in production and preview.
- Redeploy after changing environment variables so they take effect.
<!-- /jtdn-default-rules -->
