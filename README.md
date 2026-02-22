# VC Intel — Venture Intelligence Platform

A production-ready VC discovery interface with live AI enrichment. Discover, profile, and enrich venture-backed companies with a clean SaaS-style UI.

---

## Features

- **Company Discovery** — Browse 20+ companies with search, sector/stage filters, sortable columns, and pagination
- **Company Profiles** — Detailed profiles with signals timeline and notes (persisted in localStorage)
- **AI Enrichment** — One-click enrichment that fetches website content and runs GPT-4o-mini extraction
- **Lists** — Create lists, add companies, export as JSON or CSV
- **Saved Searches** — Save and re-run filter combinations
- **Global Search** — Press `/` to focus, search across all companies
- **Secure by Design** — API key never exposed to client; all enrichment is server-side

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd vc-intel
npm install
```

### 2. Set up environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
OPENAI_API_KEY=sk-...your-openai-key-here
```

Get your key at: https://platform.openai.com/api-keys

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | Yes | OpenAI API key for enrichment. Never exposed to the browser. |

---

## How Enrichment Works

1. User clicks **Enrich** on a company profile page
2. Browser calls `/api/enrich` (POST) with `{ website, companyName }`
3. Server-side route (`app/api/enrich/route.ts`) does:
   - Fetches the company's homepage and `/about` page using Node.js `fetch`
   - Strips HTML tags to extract visible text
   - Detects signals (hiring, blog, changelog, pricing, enterprise, API) from raw content
   - Sends text to OpenAI GPT-4o-mini for structured extraction
   - Returns `{ summary, whatTheyDo, keywords, signals, sources, timestamp }`
4. Result is displayed in the profile UI and **cached in localStorage** to avoid duplicate API calls
5. The `OPENAI_API_KEY` lives only in `process.env` — never bundled with client JS

**Security note**: The API key is only accessed in `app/api/enrich/route.ts`, which runs server-side. Next.js never includes server route code in the client bundle.

---

## Deployment to Vercel

### Option A: Vercel CLI

```bash
npm install -g vercel
vercel
```

### Option B: GitHub Integration

1. Push to GitHub
2. Import repo at [vercel.com/new](https://vercel.com/new)
3. Add environment variable `OPENAI_API_KEY` in Vercel dashboard → Project → Settings → Environment Variables
4. Deploy

---

## Project Structure

```
vc-intel/
├── app/
│   ├── api/
│   │   └── enrich/
│   │       └── route.ts          # Server-side enrichment API
│   ├── companies/
│   │   ├── page.tsx              # Company list with filters
│   │   └── [id]/
│   │       └── page.tsx          # Company profile + enrichment
│   ├── lists/
│   │   └── page.tsx              # List management
│   ├── saved/
│   │   └── page.tsx              # Saved searches
│   ├── layout.tsx                # App shell (sidebar + topbar)
│   └── globals.css               # Design system / CSS variables
├── components/
│   └── layout/
│       ├── Sidebar.tsx
│       └── TopBar.tsx            # Global search with "/" shortcut
├── data/
│   └── companies.json            # Mock company database (20 companies)
├── lib/
│   ├── types.ts                  # TypeScript interfaces
│   ├── storage.ts                # localStorage utilities
│   └── utils.ts                  # Helpers (cn, export functions)
└── .env.local.example            # Environment variable template
```

---

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **OpenAI GPT-4o-mini** (server-side only)
- **lucide-react** icons
- **localStorage** for persistence

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `/` | Focus global search |
| `Escape` | Clear search / close dropdown |
| `Cmd+Enter` | Submit note (in note textarea) |
