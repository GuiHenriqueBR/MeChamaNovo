---
name: supabase-patterns
description: "**SUPABASE SKILL** — Padrões Supabase para o MeChama. USE FOR: autenticação, RLS policies, queries, storage, edge functions, real-time, migrations, database types. Triggers: supabase, auth, RLS, policy, migration, storage, edge function, real-time, database query."
---

# Supabase Patterns — MeChama

Padrões e convenções para trabalhar com Supabase neste projeto.

## Stack

- **Client**: `@supabase/supabase-js` com tipagem via `Database` em `src/lib/database.types.ts`
- **Auth**: Phone OTP (`signInWithOtp` + `verifyOtp`), sessão persistida
- **Fallback**: Mock-data mode quando env vars não estão configuradas (`isSupabaseConfigured()`)

## Arquitetura de Arquivos

```
src/lib/supabase.ts       → Cliente Supabase (singleton, typed)
src/lib/database.types.ts → Tipos gerados do schema
src/contexts/AuthContext.tsx → Provider de autenticação
src/hooks/useData.ts      → Hook de dados (queries + fallback mock)
supabase/migrations/      → Migrations numeradas sequencialmente
```

## Padrões de Código

### Inicialização do Client
```typescript
import { supabase } from '@/lib/supabase';
import type { Tables, TablesInsert, TablesUpdate } from '@/lib/database.types';
```
- SEMPRE tipar com `Database` generic
- NUNCA criar múltiplas instâncias do client

### Queries
```typescript
// SELECT com tipagem
const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .eq('role', 'pro')
  .order('created_at', { ascending: false });

if (error) {
  logger.error('Failed to fetch profiles', { error });
  throw new DatabaseError('Failed to fetch profiles', { cause: error });
}

// INSERT tipado
const insert: TablesInsert<'services'> = {
  pro_id: userId,
  title: 'Corte de Cabelo',
  price: 5000, // centavos
};
const { error: insertError } = await supabase.from('services').insert(insert);

// UPDATE tipado
const update: TablesUpdate<'profiles'> = { full_name: 'Novo Nome' };
const { error: updateError } = await supabase
  .from('profiles')
  .update(update)
  .eq('id', userId);
```

### Tratamento de Erros
- SEMPRE verificar `error` retornado pelo Supabase
- NUNCA ignorar erros silenciosamente
- Incluir contexto na mensagem: qual operação, com quais parâmetros
- Usar `{ cause: error }` para encadear erros

### Mock-Data Fallback
```typescript
import { isSupabaseConfigured } from '@/lib/supabase';
import { mockData } from '@/data/mock';

if (!isSupabaseConfigured()) {
  return mockData.services;
}
// ... query real
```

## RLS (Row Level Security)

### Regras
- TODA tabela deve ter RLS habilitado
- NUNCA usar `service_role` key no frontend
- Policies devem usar `auth.uid()` para verificar identidade
- Separar policies por operação (SELECT, INSERT, UPDATE, DELETE)

### Padrão de Policy
```sql
-- Usuário lê seu próprio perfil
CREATE POLICY "Users read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Pro lê seus próprios serviços
CREATE POLICY "Pro reads own services"
  ON services FOR SELECT
  USING (auth.uid() = pro_id);

-- Qualquer autenticado lê serviços publicados
CREATE POLICY "Authenticated reads published services"
  ON services FOR SELECT
  USING (auth.role() = 'authenticated' AND status = 'active');
```

## Migrations

### Convenções
- Arquivo: `supabase/migrations/NNN_descricao.sql` (numeração sequencial: 001, 002, ...)
- SEMPRE usar `IF NOT EXISTS` em CREATE TABLE
- SEMPRE incluir `created_at` e `updated_at` com defaults
- Usar transações implícitas (cada migration é uma transação)

### Template
```sql
-- NNN_descricao.sql
CREATE TABLE IF NOT EXISTS nome_tabela (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- campos...
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE nome_tabela ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "..." ON nome_tabela FOR SELECT USING (...);
```

## Storage

### Regras
- Buckets configurados em `supabase/migrations/003_storage.sql`
- Policies de storage seguem mesmo padrão de RLS
- Usar paths com user ID: `avatars/{user_id}/photo.jpg`
- SEMPRE validar tipo e tamanho do arquivo antes do upload

### Upload Pattern
```typescript
const { error } = await supabase.storage
  .from('avatars')
  .upload(`${userId}/avatar.jpg`, file, {
    cacheControl: '3600',
    upsert: true,
  });
```

## Auth

### Fluxo do MeChama
1. `signInWithOtp({ phone })` → envia SMS
2. `verifyOtp({ phone, token, type: 'sms' })` → retorna sessão
3. Session persiste automaticamente (localStorage)
4. `onAuthStateChange` no AuthContext monitora mudanças

### Roles
- `client` — busca e contrata serviços
- `pro` — oferece serviços, gerencia agenda
- Role armazenado em `profiles.role`, aplicado via RLS

## Real-Time (quando implementado)

```typescript
const channel = supabase
  .channel('orders')
  .on('postgres_changes', {
    event: 'UPDATE',
    schema: 'public',
    table: 'orders',
    filter: `client_id=eq.${userId}`,
  }, (payload) => {
    // handle update
  })
  .subscribe();

// Cleanup
return () => { supabase.removeChannel(channel); };
```

## Checklist de Segurança

- [ ] RLS habilitado em todas as tabelas
- [ ] Policies testadas para cada role (client, pro, anon)
- [ ] Nenhum `service_role` key exposto no frontend
- [ ] Inputs validados antes de INSERT/UPDATE
- [ ] Storage policies restringem upload por user
- [ ] Sem dados sensíveis em logs ou error messages
