# Thuggee and Dacoity Department (TDD) — Insight Unveiled.

An independent research and strategic analysis institutional platform built with Next.js App Router, TypeScript, Tailwind CSS, Supabase (PostgreSQL, Auth, Storage, Row Level Security), Resend + React Email, and Chart.js.

## 1. Architecture Overview

- **Public Institutional Platform**: Homepage, About TDD, Research & Analysis Archive, 10 Research Area programmes, Geopolitics, Strategic Affairs, Publication Library (with PDF downloads and APA/Chicago/MLA citations), TDD Intelligence Desk (Global Situation Monitor, Country Profiles, 9 Regional Hubs, Timelines, Data Visualisations, OSINT Research), Contributors Directory, Events & Registration, Contact Desk, Global Search, RSS (`/rss.xml`), and Sitemap (`/sitemap.xml`).
- **Editorial & Administrative Console (`/admin`)**: Role-protected CMS with 22 modules covering Overview, Articles & Markdown/Rich-Text Editor, 8-stage Editorial Review Workflow, Publications, Categories, Tags, Contributors, Intelligence Desk, Country Profiles, Datasets, Events, Registrations & CSV Export, Newsletter Campaigns & Subscriber Export, Contact Enquiries, Media Library, Users & Permissions, Website Pages, Navigation Management, SEO Management, Privacy-Conscious Analytics, Audit Logs, and General Settings.
- **Database & Storage Modes**:
  - **Production / Supabase Mode**: Activated automatically when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured. Uses Supabase PostgreSQL (`supabase/migrations/001_initial_schema.sql`), Row Level Security (`supabase/migrations/002_rls_policies.sql`), Supabase Auth, and Supabase Storage buckets.
  - **Local Development Mode (No External Credentials Yet)**: When Supabase environment variables are absent, the server repository persists data cleanly in `.tdd-data/store.json` and uploads in `.tdd-data/uploads/` with HMAC-SHA256 signed `HttpOnly` session cookies and `scrypt` password hashing. External integrations (Supabase, Resend, OpenAI) report as **Awaiting Credentials** in `/admin` and `/api/health`.

## 2. Installation & Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Verification & Testing Accounts by Role

In **Production / Supabase Mode** (`nuexzzesbyxkiwuzdthq`), only the **Super Admin** (`superadmin@thetdd.online`) account is pre-active. All other role profiles are provisioned and sent email onboarding invitations directly from `/admin/users` (**Email Onboarding by Profile** / **Onboard & Issue Credentials**). Local development & automated test fixtures include sample accounts for all 10 RBAC profiles:

| Role (`role_slug`) | Institutional Email | Password Management | Portal / Scoped Access |
| --- | --- | --- | --- |
| **Super Admin** (`super_admin`) | `superadmin@thetdd.online` | Managed in Supabase Auth / `.env.local` (`LOCAL_SUPERADMIN_PASSWORD`) | `Super Admin Portal` (`/admin`) — Independent System Owner: manages all 10 profiles, user onboarding, credential generation & resets, security audit logs, org chart & global settings |
| **CEO** (`ceo`) | `ceo@thetdd.org` | Managed in Supabase Auth / `/admin/users` | `CEO Portal` (`/admin`) — Co-Founder (Director 1): Research, OSINT, Outreach, Analytics, Team Profiles & Org Chart |
| **COO** (`coo`) | `coo@thetdd.org` | Managed in Supabase Auth / `/admin/users` | `COO Portal` (`/admin`) — Co-Founder (Director 2): Editorial, Publications, Contributors, Pages, Navigation, Analytics, Team Profiles & Org Chart |
| **Operations** (`operations`) | `operations@thetdd.org` | Managed in Supabase Auth / `/admin/users` | `Operations Portal` (`/admin`) — Manages Contributors, Pages, Navigation, Analytics, Settings & lower-tier staff profiles |
| **Research Chief** (`research`) | `research@thetdd.org` | Managed in Supabase Auth / `/admin/users` | `Research Chief Portal` (`/admin`) — Articles, Editorial Reviews, Intelligence Desk, Country Profiles, Data & Datasets & Media |
| **Outreach Chief** (`outreach`) | `outreach@thetdd.org` | Managed in Supabase Auth / `/admin/users` | `Outreach Chief Portal` (`/admin`) — Events, Registrations, Contact Enquiries, Newsletter / Dispatch Registry & Media |
| **Publications Chief** (`publications`) | `publication@thetdd.org` | Managed in Supabase Auth / `/admin/users` | `Publications Chief Portal` (`/admin`) — Publications PDF repository, Articles, Editorial Reviews, Categories, Tags, SEO & Media |
| **Editor** (`editor`) | `editor@thetdd.org` | Managed in Supabase Auth / `/admin/users` | `Editor Portal` (`/admin`) — Review/approve/schedule/publish Articles; edit Categories, Tags, Intelligence Desk, Country Profiles, Datasets, SEO & Media |
| **Author** (`author`) | `author@thetdd.org` | Managed in Supabase Auth / `/admin/users` | `Author Portal` (`/admin`) — Create/edit own Article drafts & Media; submit for review (blocked from direct publishing) |
| **Reader** (`reader`) | `reader@thetdd.org` | Managed via `/auth/register` & `/auth/reset-password` | `Reader Account` (`/account`) — Bookmark articles and manage own profile & onboarding (`/account/profile`) |

> **Important Security Note**: Never commit live passwords to Git. Always set and rotate staff passwords directly in **Supabase Dashboard (`Authentication -> Users`)** or via `/auth/forgot-password`.

## 3. Environment Variables

See [`.env.example`](.env.example) for the complete annotated list:
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-only)
- `SESSION_SECRET`, `CSRF_SECRET`
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_NOTIFICATION_EMAIL`
- `OPENAI_API_KEY` (optional; platform operates fully without it)
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` (optional)

## 4. Supabase Setup, Migrations & Seed Data

1. Create a new Supabase project and copy your Project URL, `anon` key, and `service_role` key into `.env.local` (and Vercel Environment Variables).
2. Run the SQL migrations in order via the Supabase SQL Editor or Supabase CLI (`supabase db push`):
   - `supabase/migrations/001_initial_schema.sql` (37+ tables, UUID PKs, FKs, GIN full-text search indexes, triggers)
   - `supabase/migrations/002_rls_policies.sql` (Row Level Security on every table and storage bucket policies)
3. Load initial demonstration records:
   - Execute `supabase/seed.sql` in the Supabase SQL Editor.
4. Validate local migration files anytime with:
   ```bash
   npm run db:validate
   ```

## 5. Creating the Production Super Admin Account (Supabase)

1. Create the administrator user in **Supabase Dashboard -> Authentication -> Users**.
2. Copy the user's UUID and insert/update their profile role to `super_admin`:
   ```sql
   INSERT INTO public.profiles (id, email, full_name, role_slug, is_active, email_verified)
   VALUES ('<AUTH_USER_UUID>', 'admin@yourdomain.org', 'TDD Super Admin', 'super_admin', TRUE, TRUE)
   ON CONFLICT (id) DO UPDATE SET role_slug = 'super_admin', is_active = TRUE;
   ```

## 6. Email Provider Setup (Resend + React Email)

1. Verify your sending domain in Resend (SPF, DKIM, DMARC).
2. Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `CONTACT_NOTIFICATION_EMAIL`.
3. Templates in `src/emails/TddEmailTemplates.tsx` power all 12 transactional email flows (newsletter confirmation/welcome/campaigns, password reset, email verification, contact notifications, editorial workflow updates, event registration/cancellation, contributor invitations).

## 7. Deployment (Vercel)

1. Push the repository to GitHub/GitLab/Bitbucket and import into Vercel.
2. Add all production environment variables from `.env.example` in Vercel Project Settings.
3. Configure your custom domain and DNS (`A` / `CNAME`) in Vercel Domains; HTTPS is provisioned automatically.
4. Deploy and verify `/api/health`, `/sitemap.xml`, `/robots.txt`, `/rss.xml`, and `/admin`.

## 8. Testing & Verification

```bash
npm run typecheck
npm run lint
npm run db:validate
npm test
npm run test:e2e
npm run build
```

For Backup & Recovery, Security Architecture, and Ongoing Maintenance procedures, see [`docs/OPERATIONS_AND_SECURITY.md`](docs/OPERATIONS_AND_SECURITY.md).
