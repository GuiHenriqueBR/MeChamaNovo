---
name: react-component
description: "**REACT SKILL** — Padrões React para o MeChama. USE FOR: criar componentes, hooks, views, contextos, state management, animações, estilização Tailwind. Triggers: component, hook, view, context, useState, useEffect, Tailwind, motion, animation, React pattern."
---

# React Component Patterns — MeChama

Padrões e convenções para componentes React neste projeto.

## Stack

- **React 19** + **TypeScript 5.8** (strict mode)
- **Vite 6** com `@tailwindcss/vite` plugin
- **Tailwind CSS 4** — utility-only, sem CSS custom
- **Lucide React** — ícones individuais
- **Motion** (ex Framer Motion) — `import { motion, AnimatePresence } from 'motion/react'`
- **Utilitários**: `cn()` (clsx + tailwind-merge), `date-fns`

## Navegação

Este app **NÃO usa React Router**. Navegação via `ViewState`:

```typescript
// Em App.tsx
export type ViewState =
  | { name: 'home' }
  | { name: 'search'; query?: string; category?: string }
  | { name: 'profile'; proId: string }
  // ...etc

// Navegar
setCurrentView({ name: 'search', category: 'limpeza' });
```

- Views recebem `setCurrentView` como prop
- NUNCA usar `<Link>`, `useNavigate()`, ou qualquer router

## Estrutura de Arquivos

```
src/components/   → Componentes reutilizáveis (PascalCase.tsx)
src/views/        → Views de página (PascalCaseView.tsx)
src/hooks/        → Custom hooks (useNome.ts)
src/contexts/     → Contexts (NomeContext.tsx)
src/lib/          → Utilitários, types, clients
```

## Padrões de Componente

### Estrutura Base
```typescript
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

interface ServiceCardProps {
  service: Service;
  onSelect: (id: string) => void;
  className?: string;
}

export function ServiceCard({ service, onSelect, className }: ServiceCardProps) {
  return (
    <div className={cn('rounded-xl bg-gray-800 p-4', className)}>
      <Search className="h-5 w-5 text-gray-400" />
      <h3>{service.title}</h3>
      <button onClick={() => onSelect(service.id)}>
        Selecionar
      </button>
    </div>
  );
}
```

### Regras
- `export function` (named export), NUNCA default export (exceto App.tsx)
- Props com `interface`, NUNCA `type` inline
- SEMPRE aceitar `className?` opcional e usar `cn()` para merge
- NUNCA usar `any` — usar `unknown` e narrowing
- `import type` para imports de tipo

### View Pattern
```typescript
import type { ViewState } from '@/App';

interface SearchViewProps {
  currentView: ViewState & { name: 'search' };
  setCurrentView: (view: ViewState) => void;
}

export function SearchView({ currentView, setCurrentView }: SearchViewProps) {
  // ...
}
```

## Estilização (Tailwind)

### Regras
- **Mobile-first**: base = 390×844 (iPhone 14)
- Responsive com `sm:`, `md:`, `lg:` APENAS quando desktop difere
- Dark theme — usar `bg-gray-900`, `bg-gray-800`, `text-white`, `text-gray-400`
- NUNCA escrever CSS custom (sem `.module.css`, sem `styled-components`)
- Usar `cn()` para classes condicionais:

```typescript
import { cn } from '@/lib/utils';

<div className={cn(
  'rounded-xl p-4 transition-colors',
  isActive ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400'
)} />
```

### Espaçamento comum
- Padding de página: `px-4 py-6`
- Gap entre cards: `gap-3` ou `gap-4`
- Border radius: `rounded-xl` (padrão), `rounded-2xl` (destaque)
- Safe area bottom: `pb-20` (para bottom nav)

## Ícones (Lucide)

```typescript
// CORRETO — import individual
import { Home, Search, User, Settings } from 'lucide-react';

// Uso
<Home className="h-5 w-5" />
<Search className="h-6 w-6 text-gray-400" />
```
- NUNCA importar o pacote inteiro
- Tamanhos padrão: `h-4 w-4` (small), `h-5 w-5` (default), `h-6 w-6` (medium)

## Animações (Motion)

```typescript
import { motion, AnimatePresence } from 'motion/react';

// Fade in
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -20 }}
  transition={{ duration: 0.2 }}
>
  {content}
</motion.div>

// Lista animada
<AnimatePresence>
  {items.map((item) => (
    <motion.div
      key={item.id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      layout
    >
      {item.name}
    </motion.div>
  ))}
</AnimatePresence>
```

## State Management

### Local State
```typescript
const [items, setItems] = useState<Service[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
```

### Context Pattern
```typescript
// Criar
const ThemeContext = createContext<ThemeContextValue | null>(null);

// Provider
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Hook de acesso
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
```

### Custom Hook Pattern
```typescript
export function useServices(category?: string) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      try {
        const data = await fetchServices(category);
        setServices(data);
      } catch (error) {
        console.error('Failed to fetch services', { category, error });
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, [category]);

  return { services, loading };
}
```

## Roles e Renderização Condicional

```typescript
const { profile } = useAuth();

// Renderização por role
{profile?.role === 'pro' && <ProDashboardView />}
{profile?.role === 'client' && <HomeView />}
```

## Checklist de Novo Componente

- [ ] Named export (não default)
- [ ] Props tipadas com interface
- [ ] Aceita `className?` opcional
- [ ] Usa `cn()` para classes condicionais
- [ ] Mobile-first (390×844)
- [ ] Dark theme (bg-gray-900/800, text-white/gray-400)
- [ ] Ícones via Lucide (import individual)
- [ ] Animações via `motion/react` (não framer-motion)
- [ ] Sem CSS custom
- [ ] Sem `any`
- [ ] Sem default export
