# MeChama — Copilot Instructions

## Project Overview
MeChama is a mobile-first marketplace connecting clients to service professionals (pros). Built as a single-page React app with Supabase backend.

## Tech Stack
- **Frontend**: React 19 + TypeScript 5.8 + Vite 6
- **Styling**: Tailwind CSS 4 (via `@tailwindcss/vite` plugin)
- **Backend**: Supabase (Auth, Database, Storage, RLS)
- **Icons**: Lucide React
- **Animation**: Motion (formerly Framer Motion) — import from `motion/react`
- **AI**: Google Gemini via `@google/genai`
- **Utilities**: `clsx` + `tailwind-merge` via `cn()` helper, `date-fns`

## Architecture

### Views (not routes)
This app uses **state-based navigation**, NOT a router. Views are managed via `ViewState` union type in `App.tsx`:
```typescript
export type ViewState =
  | { name: 'home' }
  | { name: 'search'; query?: string; category?: string }
  | { name: 'profile'; proId: string }
  // ...etc
```
Navigation happens via `setCurrentView({ name: 'viewName', ...params })`.

### Directory Structure
```
src/
├── components/     # Reusable UI components
├── contexts/       # React contexts (AuthContext)
├── data/           # Mock data
├── hooks/          # Custom hooks (useData)
├── lib/            # Utilities, Supabase client, types
└── views/          # Page-level views (PascalCase + View suffix)
```

### Supabase
- Client initialized in `src/lib/supabase.ts`
- Database types in `src/lib/database.types.ts`
- Falls back to mock data when env vars not set
- Migrations in `supabase/migrations/` (numbered sequentially)
- RLS policies enforced — always use authenticated client

## Conventions

### Naming
- **Views**: `PascalCase` + `View` suffix → `HomeView.tsx`, `ProDashboardView.tsx`
- **Components**: `PascalCase.tsx` → `Toast.tsx`
- **Hooks**: `use` prefix → `useData.ts`
- **Contexts**: `PascalCase` + `Context` suffix → `AuthContext.tsx`
- **Utilities**: `camelCase.ts` → `utils.ts`

### Component Patterns
- Export named components (not default), except `App.tsx`
- Use `cn()` from `src/lib/utils.ts` for conditional class merging
- Prefer Lucide icons — import individually: `import { Home } from 'lucide-react'`
- Use `motion` for animations: `import { motion, AnimatePresence } from 'motion/react'`

### TypeScript
- Strict mode enabled
- Prefer `interface` for object shapes, `type` for unions/intersections
- Use `import type` for type-only imports
- No `any` — use `unknown` and narrow

### Styling
- Tailwind utility classes only — no custom CSS unless absolutely necessary
- Mobile-first: design for **390×844** viewport (iPhone 14)
- Use responsive prefixes (`sm:`, `md:`, `lg:`) only when desktop layout differs
- Dark backgrounds: app uses dark theme patterns

### State Management
- React Context for global state (auth)
- `useState` / `useReducer` for local state
- Custom hooks in `src/hooks/` for data fetching logic

### Environment Variables
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — Supabase anonymous key
- `GEMINI_API_KEY` — Google Gemini API key
- Prefix client-side vars with `VITE_`

## Commands
```bash
npm run dev      # Start dev server on port 3000
npm run build    # Production build
npm run lint     # TypeScript type-check (tsc --noEmit)
npm run preview  # Preview production build
```

## Important Notes
- No React Router — all navigation is via `setCurrentView()`
- Two user roles: `client` and `pro` — UI adapts based on role
- App supports mock-data mode when Supabase credentials are missing
- Alias `@` maps to project root in imports
