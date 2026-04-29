---
name: site-audit
description: "**AUDIT SKILL** — Comprehensive site-wide quality audit. USE FOR: finding development gaps, incomplete user flows, broken navigation, missing validations, dead-end pages, accessibility issues, performance problems, inconsistent UI patterns, and incomplete features. Triggers: audit, review site, check quality, find gaps, QA, verify pages, user flow analysis, completeness check."
argument-hint: "Optional: specific view or area to audit (e.g., 'checkout flow', 'pro dashboard'). Omit to audit everything."
---

# Site Audit — Análise Completa de Qualidade

Audita extensivamente cada página, botão, funcionalidade e fluxo do site, produzindo um relatório detalhado por view + checklist com severidade.

## Quando Usar

- Antes de um release ou merge de feature branch
- Quando quiser um "health check" geral do projeto
- Para encontrar gaps de desenvolvimento, fluxos incompletos ou problemas de UX
- Quando quiser validar se todas as páginas estão funcionais e completas
- Para inventariar funcionalidades reais vs. mockadas/placeholder

## Procedimento

### Fase 1 — Descoberta da Arquitetura

1. **Mapear rotas e views**: Leia o arquivo principal de roteamento (App.tsx ou equivalente) e identifique todas as views/páginas, seus parâmetros, e o mecanismo de navegação.
2. **Identificar dados e modelos**: Leia os arquivos de dados/mock/types para entender as entidades do domínio.
3. **Inventariar componentes compartilhados**: Liste componentes reutilizáveis (Toast, Modal, Button, etc.) e utilitários.
4. **Detectar papel do usuário**: Identifique se há roles diferentes (client/pro/admin) e como a navegação muda por role.

### Fase 2 — Auditoria View por View

Para **cada view** do projeto, execute a análise completa usando a [checklist de auditoria](./references/audit-checklist.md). Leia o código-fonte inteiro da view e avalie:

#### 2.1 Funcionalidade & Completude
- Cada botão tem um handler real (não apenas `alert()`, `console.log()` ou vazio)?
- Cada formulário valida inputs adequadamente (tipo, formato, obrigatório)?
- Os dados exibidos vêm de fonte real ou são hardcoded/mock?
- Existe feedback visual para ações do usuário (loading, sucesso, erro)?
- As ações destrutivas pedem confirmação?
- Os estados vazios (listas sem dados, busca sem resultado) são tratados?

#### 2.2 Fluxo de Navegação
- Toda navegação "para frente" tem um caminho de volta (botão voltar)?
- Existem dead-ends (páginas onde o usuário fica preso sem saída)?
- Os parâmetros necessários são sempre passados corretamente na navegação?
- Após ações importantes (criar, editar, deletar), o usuário é redirecionado corretamente?
- O fluxo completo do happy path funciona do início ao fim?

#### 2.3 Tratamento de Erros & Edge Cases
- O que acontece se a API falhar? Existe tratamento?
- Dados inválidos ou inesperados são tratados gracefully?
- Double-click/submit duplo é prevenido?
- Campos de texto respeitam limites (maxLength)?
- Valores monetários são formatados e calculados corretamente?

#### 2.4 Consistência de UI
- A view segue o mesmo padrão visual das outras (spacing, cores, tipografia)?
- Os componentes reutilizáveis estão sendo usados (ou há duplicação de UI)?
- As animações seguem o mesmo padrão do resto do app?
- O layout é responsivo e respeita o viewport definido?

#### 2.5 Acessibilidade (a11y)
- Elementos interativos têm labels acessíveis (aria-label, aria-labelledby)?
- As imagens têm alt text descritivo?
- O contraste de cores atende WCAG AA (4.5:1 para texto normal)?
- A navegação por teclado funciona (Tab, Enter, Escape)?
- Focus management: ao abrir modal/drawer, o foco vai para ele?
- Screen readers conseguem entender a hierarquia (headings, landmarks)?

#### 2.6 Performance
- Existem re-renders desnecessários (state updates que afetam componentes não-relacionados)?
- Listas longas usam virtualização ou paginação?
- Imagens são otimizadas (lazy loading, tamanhos adequados)?
- Efeitos colaterais (useEffect) têm cleanup e dependências corretas?
- Existe código morto ou imports não utilizados?

### Fase 3 — Análise Cross-View

Após auditar cada view individualmente:

1. **Mapa de navegação completo**: Desenhe mentalmente toda a graph de navegação e identifique:
   - Rotas órfãs (existem mas ninguém navega para elas)
   - Ciclos sem saída
   - Fluxos que deveriam existir mas não existem

2. **Consistência de dados**: Verifique se os dados fluem corretamente entre views:
   - Um item criado na View A aparece na listagem da View B?
   - Edições persistem quando o usuário navega e volta?
   - IDs e referências são consistentes

3. **Gaps de feature**: Compare funcionalidades anunciadas/implícitas vs. implementadas:
   - Features no onboarding/marketing que não existem no app
   - Botões que prometem funcionalidade não implementada
   - Integrações mencionadas mas não conectadas (pagamento, maps, notificações, etc.)

4. **Estado global**: Verifique se o estado global (auth, role, user data) está consistente:
   - Crash se acessar view sem estar "logado"?
   - Role do usuário é respeitada em todas as views?
   - Dados do usuário estão disponíveis onde necessário?

### Fase 4 — Relatório

Produza o resultado em **duas partes**:

#### Parte 1: Relatório Detalhado por View

Para cada view, crie uma seção com:

```markdown
## [NomeDaView] — path/to/file.tsx

### Funcionalidades Encontradas
- ✅ Funcionalidade implementada e funcional
- ⚠️ Funcionalidade parcialmente implementada (detalhe)
- ❌ Funcionalidade ausente ou placeholder

### Problemas Encontrados
1. **[Severidade]** Descrição do problema
   - **Onde**: Linha/componente afetado
   - **Impacto**: O que o usuário experimenta
   - **Sugestão**: Como resolver

### Fluxo de Navegação
- Entrada: de onde o usuário chega
- Saídas: para onde navega
- ⚠️ Problemas de fluxo (se houver)
```

#### Parte 2: Checklist Consolidada com Severidade

Classifique cada finding com severidade:

| Severidade | Significado | Exemplos |
|------------|-------------|----------|
| **P0 — Crítico** | Bloqueia uso, crash, perda de dados | Botão que não faz nada, crash ao navegar, dead-end |
| **P1 — Alto** | Funcionalidade principal quebrada ou ausente | Checkout sem pagamento real, busca que não filtra |
| **P2 — Médio** | UX degradada mas funcional | Falta loading state, validação fraca, sem feedback |
| **P3 — Baixo** | Polish, a11y, performance | Falta aria-label, animação inconsistente, re-render |

Formato da checklist:

```markdown
| # | Sev | View | Problema | Sugestão |
|---|-----|------|----------|----------|
| 1 | P0  | CheckoutView | Botão "Pagar" usa alert() em vez de processar pagamento | Integrar gateway de pagamento |
```

## Princípios da Auditoria

- **Seja exaustivo**: Cada view, cada botão, cada handler. Não pule nada.
- **Seja específico**: Cite arquivo, linha, componente. Não diga só "tem problemas".
- **Seja prático**: Toda crítica vem com sugestão de resolução.
- **Distinga mock vs. real**: Se o projeto é protótipo/MVP, sinalize o que é mock intencional vs. gap acidental.
- **Priorize pelo usuário**: O impacto no usuário final define a severidade.
