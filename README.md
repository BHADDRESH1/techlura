# TECHLURA – Company Website & Internship Management Portal

**Tagline:** Innovating. Promoting. Transforming.  
**Brand Statement:** Building Digital Solutions. Empowering Businesses. Developing Future Talent.  
**Headquarters:** Chennai, Tamil Nadu, India  
**Registration:** Udyam/MSME Registered  

---

## 1. Project Overview

A full-stack company website and secure internship management portal built for **TECHLURA**, covering both core business divisions:
1. **TECHLURA Technology Services** — software, web, full-stack, AI, e-commerce, API, UI/UX, and digital transformation services.
2. **TECHLURA Learning & Development** — structured practical internships with manual UPI verification, Google Form payment submission, task PDFs, work submissions, review workflows, and QR-verifiable certificates.

---

## 2. Technology Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui-style components, Lucide icons
- **Forms & Validation:** React Hook Form, Zod
- **Backend & Database:** Next.js Route Handlers & Server Components, Supabase PostgreSQL with Row Level Security (RLS)
- **Authentication & Storage:** Supabase Auth + Supabase Storage (`public-assets`, `task-pdfs`, `intern-submissions`, `certificates`)
- **PDF & QR Generation:** `pdf-lib` + `qrcode`
- **Testing:** Vitest
- **Deployment Target:** Vercel

---

## 3. Installation Instructions

```bash
git clone <your-repo-url>
cd techlura-portal
npm install
```

Copy the environment template and configure values:

```bash
cp .env.example .env.local
```

---

## 4. Supabase Setup

1. Create a new project in [Supabase](https://supabase.com).
2. Open **Project Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY` (keep strictly server-side; never expose with `NEXT_PUBLIC_`).
3. In **Authentication → Providers → Email**, ensure Email provider is enabled. Configure your site URL and redirect URLs in **Authentication → URL Configuration**.

---

## 5. Environment Variable Setup

Populate `.env.local` (for local development) and Vercel Project Environment Variables (for production):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000

ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PASSWORD=StrongAdminPassword123!
ADMIN_FULL_NAME=Amudala Bhaddresh
```

---

## 6. Database Migration Instructions

Run the three SQL migration files in order inside your Supabase **SQL Editor** (or via Supabase CLI `supabase db push`):

1. `supabase/migrations/0001_initial_schema.sql` — creates all tables (`profiles`, `internship_programs`, `program_durations`, `enrollments`, `tasks`, `submissions`, `certificates`, `company_settings`, `website_content`, `contact_enquiries`, `admin_audit_logs`), single-admin constraint index, triggers, RLS policies, `verify_certificate` RPC, and storage buckets/policies.
2. `supabase/migrations/0002_seed_initial_data.sql` — seeds default `company_settings`, the 6 initial internship programs (`Web Development`, `Full Stack Development`, `Python Development`, `Artificial Intelligence & Machine Learning`, `UI/UX Design`, `Data Science`), initial duration/fee tiers (`15 Days – ₹999`, `1 Month – ₹1,500`, `2 Months – ₹2,000`), initial task placeholders, and website content sections.
3. `supabase/migrations/0003_rls_hardening.sql` — additive security hardening (enrollment price/duration/publish RLS validation, immutable profile email & submission field triggers, approved-submission certificate trigger, storage MIME/size restrictions & direct upload/revoked-cert hardening, contact enquiry status & admin delete, and append-only audit logs).

---

## 7. Single Admin Account Setup

There is **no public admin registration**. Exactly one admin account is permitted (enforced both in PostgreSQL via `profiles_single_admin_idx` and in the provisioning script).

Run the secure provisioning script once after setting `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_FULL_NAME` in `.env.local`:

```bash
node --env-file=.env.local scripts/seed-admin.mjs
```

Sign in at `/admin/login`.

---

## 8. Google Form URL Configuration

1. Create a Google Form collecting:
   - Full name
   - Registered email
   - Internship program
   - Selected duration
   - Payment amount
   - UPI transaction/reference ID
   - Payment screenshot
2. Log in to `/admin` → **Settings**.
3. Paste your Google Form URL into **Payment Screenshot Google Form URL** and click **Save All Settings**.
4. Until configured, the portal displays a clearly labelled setup placeholder instead of pretending payment submission works.

---

## 9. UPI QR Replacement Instructions

1. Log in to `/admin` → **Company Profile & Assets**.
2. Upload your official UPI QR code image under **Official UPI QR Code**.
3. Optionally configure your UPI ID and custom payment instructions under **Settings**.
4. No fake payment QR codes or automated payment gateways are used; every enrollment remains `Pending Verification` until manually approved by the admin under **Enrollment Verification**.

---

## 10. Company Asset Upload Instructions

From `/admin` → **Company Profile & Assets**, you can upload and replace:
- Official company logo
- Udyam/MSME registration certificate
- Other official company certificates
- Company profile PDF
- Founder photograph (`Kaku Krishna Priya`)
- Team photographs
- Internship program thumbnails (under **Internship Programs**)
- Task PDFs (under **Task Management**)
- Authorized signatory name & title (under **Settings**)

Until official assets and signatory details are finalized, issued certificates can be marked as demonstration templates.

To sync the bundled official logo, Udyam certificate, and Company Profile PDF directly into Supabase Storage (`public-assets` bucket) and `company_settings`, run:

```bash
node --env-file=.env.local scripts/upload-company-assets.mjs
```

---

## 11. Running Locally & Testing

```bash
# Run unit and workflow tests
npm test

# Run linter
npm run lint

# Run development server
npm run dev

# Build for production
npm run build
```

> **Windows Application Control Note:** If your local Windows security policy blocks native `@next/swc-win32-x64-msvc` `.node` binaries, `@next/swc-wasm-nodejs` is included in `devDependencies`. You can run Next.js locally with `NEXT_TEST_WASM_DIR=./node_modules/@next/swc-wasm-nodejs` and `--webpack` (e.g. `npx next build --webpack`). On Linux/Vercel deployments, standard `next build` runs natively.

---

## 12. Vercel Deployment Instructions

1. Push the repository to GitHub / GitLab / Bitbucket.
2. Import the project in **Vercel**.
3. Add all environment variables from `.env.example` in **Vercel → Project Settings → Environment Variables** (set `NEXT_PUBLIC_APP_URL` to your production `https://...` domain).
4. Deploy! Update **Supabase → Authentication → URL Configuration** with your production Vercel URL.
