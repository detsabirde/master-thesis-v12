# TalentAI v10 — Setup Guide
## Dark mode • coss.com/ui • Tailwind v4

---

## 1 — Backend
```bash
cd backend
npm install
cp .env.example .env          # fill MONGO_URI, JWT_SECRET, FLASK_URL=http://localhost:5000
node scripts/createAdmin.js   # run once
npm run dev                   # → http://localhost:8080
```

## 2 — Flask AI
```bash
cd flask-ai
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py                 # → http://localhost:5000
```

## 3 — Frontend (Tailwind v4 + coss.com/ui)
```bash
cd frontend
pnpm install                  # installs tailwindcss v4, tw-animate-css, lucide-react, etc.

# ── Add coss.com/ui components (run each once) ───────────────────────
pnpm dlx shadcn@latest init                        # accept all defaults, choose Vite
pnpm dlx shadcn@latest add @coss/button
pnpm dlx shadcn@latest add @coss/card
pnpm dlx shadcn@latest add @coss/alert-dialog
pnpm dlx shadcn@latest add @coss/alert
pnpm dlx shadcn@latest add @coss/badge
pnpm dlx shadcn@latest add @coss/input
pnpm dlx shadcn@latest add @coss/select
pnpm dlx shadcn@latest add @coss/textarea
pnpm dlx shadcn@latest add @coss/tabs
pnpm dlx shadcn@latest add @coss/dialog
pnpm dlx shadcn@latest add @coss/progress
pnpm dlx shadcn@latest add @coss/avatar
pnpm dlx shadcn@latest add @coss/separator
pnpm dlx shadcn@latest add @coss/breadcrumb
pnpm dlx shadcn@latest add @coss/accordion
pnpm dlx shadcn@latest add @coss/autocomplete
pnpm dlx shadcn@latest add @coss/table
pnpm dlx shadcn@latest add @coss/tooltip
pnpm dlx shadcn@latest add @coss/skeleton
pnpm dlx shadcn@latest add @coss/scroll-area
pnpm dlx shadcn@latest add @coss/collapsible
pnpm dlx shadcn@latest add @coss/dropdown-menu

pnpm dev                      # → http://localhost:3000
```

## Start order
Backend → Flask → Frontend

## Notes
- MongoDB must be running (local or Atlas URI in .env)
- First Flask start downloads all-mpnet-base-v2 model (~420 MB)
- Anthropic API key: set VITE_ANTHROPIC_KEY in frontend/.env
- All pages are permanently dark — matching coss.com/ui exactly
