---
description: "Dispara auditoria visual autônoma completa no MeChama. Inicia dev server, navega por todas as rotas, analisa screenshots, e corrige problemas visuais automaticamente."
mode: agent
---

# Auditoria Visual Completa — MeChama

Execute uma auditoria visual autônoma completa no projeto MeChama usando o agente `visual-auditor`.

## Contexto
- O projeto é um app React + Vite + Tailwind CSS
- Dev server roda na porta 3000 (`npm run dev`)  
- O app é mobile-first (viewport principal: 390x844)
- As rotas estão definidas em `src/App.tsx`
- O Playwright MCP está configurado em `.vscode/mcp.json`

## O que analisar
${input:foco:Qual área focar? (ex: "todas as views", "checkout flow", "dashboard pro")}

## Severidade mínima para corrigir
${input:severidade:Corrigir a partir de qual severidade? (P0/P1/P2/P3)}

## Instruções
1. Delegue para o agente `visual-auditor`
2. Mapeie todas as rotas do app lendo `src/App.tsx`
3. Inicie o dev server em background (`npm run dev`)
4. Use `browser_resize` para 390x844 (mobile-first)
5. Para cada rota: `browser_navigate` → `browser_wait_for` → `browser_take_screenshot` → `browser_snapshot` → analise → documente
6. Compile o relatório de problemas encontrados
7. Corrija automaticamente todos os problemas de severidade >= ${severidade}
8. Verifique as correções com novos screenshots via `browser_take_screenshot`
9. Apresente o relatório final com antes/depois
