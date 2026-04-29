# Planejamento de producao por pagina - MeChama

Auditoria continuada em 2026-04-29, com app rodando em `http://127.0.0.1:3000/` usando `VITE_ENABLE_DEMO_MODE=true` apenas para navegacao local.

## Evidencias do browser

- O overlay global `Ver como Profissional` nao aparece mais.
- A troca de perfil acontece dentro das telas de conta: `Usar perfil profissional` no perfil cliente e `Usar perfil cliente` no painel/perfil profissional.
- A troca cliente -> profissional atualiza a bottom nav para `Painel`, `Agenda`, `MeChama Pay`, `Perfil`.
- A troca profissional -> cliente volta para Home e restaura a bottom nav `Inicio`, `Buscar`, `Pedidos`, `Pay`, `Perfil`.
- Fluxos de acao como SOS e Pedido Custom abrem sem a bottom nav sobreposta ao CTA.
- Uploads ainda sem Storage exibem bloqueio claro, sem foto fake: `Conecte o Storage para anexos reais`.

## Regra de producao

- Producao nao deve cair em mock automaticamente.
- Dados demo so podem aparecer quando `VITE_ENABLE_DEMO_MODE=true` estiver explicitamente habilitado.
- Quando falta integracao real, a UI deve bloquear a acao com mensagem clara, sem sucesso falso.

## Prioridades globais

### P0 - Bloqueia producao real

1. Configurar Supabase real, aplicar migrations e testar RLS em projeto remoto.
2. Integrar gateway de pagamento e Pix, incluindo tokenizacao, autorizacao, captura, estorno e webhooks.
3. Implementar custodia real, conciliacao de carteira e liberacao de valores por status do pedido.
4. Configurar Supabase Storage e policies para fotos de pedido, chat, portfolio, evidencias e documentos.
5. Configurar OTP/SMS real no Supabase Auth e validar fluxo de login em dispositivo real.
6. Persistir onboarding/cadastro inicial no Supabase, incluindo perfil, endereco e perfil profissional quando aplicavel.

### P1 - Funcionalidade importante

1. Realtime no chat e notificacoes in-app com subscriptions.
2. Push notification para pedidos, SOS, custom requests e mensagens.
3. Matching real do SOS por disponibilidade, distancia e categoria.
4. Cupons com CRUD, limite de uso, regras por profissional e validacao transacional no checkout.
5. Verificacao de documentos/certificacoes do profissional com painel operacional.
6. Programa de indicacao com rastreamento por codigo e calculo de comissao.
7. Progresso da Academy salvo por usuario e geracao de certificados.

### P2 - Polimento e escala

1. Filtros backend para busca e pedidos, evitando apenas filtro local.
2. PDF de comprovantes e historico auditavel de timeline do pedido.
3. MFA/2FA real em configuracoes.
4. Integracao calendario externo para agenda profissional.
5. Estados vazios, loading, erro e acessibilidade completos em todas as telas secundarias.
6. Testes E2E dos fluxos principais cliente/profissional.

## Plano por pagina

| Pagina | Status atual | Proximo trabalho para producao |
| --- | --- | --- |
| `OnboardingView` | Fluxo visual completo, mas dados ficam locais no fluxo demo. | P0: criar conta real com Supabase Auth, persistir `profiles`, `addresses` e `professional_profiles`; validar CPF/CEP; tratar erro de cadastro duplicado. |
| `LoginView` | OTP usa Supabase quando configurado; CPF/social bloqueiam ou exigem provedor. | P0: configurar SMS real; P1: implementar CPF com regra segura; P2: social login configurado com provedores reais. |
| `HomeView` | Usa hooks reais para categorias, profissionais e reviews; demo aparece so com flag. | P2: remover copy que promete IA/custodia/suporte quando integracoes nao estiverem ativas ou exibir estado condicionado por feature flags. |
| `SearchView` | Busca profissionais e favoritos via hooks; filtros funcionam majoritariamente no cliente. | P1: mover filtros de categoria, preco, rating, distancia e disponibilidade para query/RPC no Supabase. |
| `ProfileView` | Perfil publico do profissional carrega profissional, reviews e favoritos. | P2: renderizar disponibilidade real com bloqueios/feriados e preparar deep link direto para checkout. |
| `CheckoutView` | Cria pedido real, usa enderecos/cupons; pagamento e fotos bloqueiam sem integracao. | P0: gateway real, webhooks e Storage de fotos; P1: validacao transacional de cupom e calculo final no backend. |
| `OrdersView` | Lista pedidos reais e atualiza status/reagendamento via hook. | P2: filtros e busca server-side; timeline resumida por pedido; estados vazios por papel. |
| `OrderDetailView` | Detalha pedido e atualiza status; pagamento/comprovante bloqueiam sem gateway. | P0: pagar, estornar e liberar custodia por gateway; P2: gerar comprovante PDF e registrar eventos de timeline. |
| `ChatView` | Mensagens persistem no Supabase; anexos/localizacao bloqueiam sem Storage. | P0/P1: Realtime, Storage de anexos, presenca, recibo de leitura e politica de acesso por pedido. |
| `ReviewView` | Avaliacao persiste e trata pedido inexistente. | P2: permitir fotos da avaliacao via Storage e impedir avaliacao duplicada no banco. |
| `FavoritesView` | Lista e remove favoritos persistidos. | P2: estado vazio com CTA para busca e sincronizacao otimista com rollback. |
| `CustomRequestView` | Solicitation customizada persiste; fotos bloqueadas sem Storage. | P1: Storage para fotos e Edge Function para notificar profissionais elegiveis. |
| `DisputeView` | Cria e exibe disputa persistida; evidencias bloqueadas sem Storage. | P1: anexos reais, painel/admin de mediacao, estados de resolucao e notificacoes das partes. |
| `ClientProfileView` | Perfil, enderecos, preferencias, notificacoes e cupons usam hooks reais; troca de papel validada no browser. | P0: tokenizacao real de cartao/Pix; P1: validacao de CPF e edicao segura de dados sensiveis. |
| `SOSView` | Cria request de emergencia e navega sem bottom nav sobreposta. | P0/P1: matching por disponibilidade/geolocalizacao, push para profissionais e aceite em tempo real. |
| `ProDashboardView` | KPIs derivados dos hooks e botao real para perfil cliente validado no browser. | P2: metricas agregadas no backend, periodo configuravel e alertas acionaveis. |
| `ProAgendaView` | Agenda, bloqueios e disponibilidade recorrente persistem. | P2: sincronizar com calendario externo, validar conflito de horario e mostrar disponibilidade para cliente no checkout. |
| `ProProfileEditView` | Perfil profissional salva; avatar/portfolio usam Storage quando configurado; botao cliente existe. | P1: documentos e certificacoes com upload, revisao operacional e status verificavel. |
| `CreateServiceView` | Criacao de servico persiste via hook e categorias reais. | P2: revisao/preview fiel ao card publico, validacao de preco e limites por categoria no backend. |
| `ProPromotionsView` | Promocoes profissionais persistem; cupons ainda incompletos. | P1: CRUD completo de cupons, regras de uso, validade, limite e aplicacao atomica no checkout. |
| `AcademyView` | Cursos carregam; progresso e certificacao ainda nao sao persistidos. | P1: tabela `course_progress`, player real, certificados e bloqueio por requisitos. |
| `WalletView` | Saldo/transacoes carregam; acoes financeiras bloqueiam fora demo. | P0: Pix/gateway, custodia, saque, transferencia, conciliacao e webhooks assinados. |
| `NotificationsView` | Lista, marca como lida e marca todas via hook. | P1: push, preferencias por tipo e realtime para novas notificacoes. |
| `HelpView` | FAQ e ticket persistem; chat ao vivo sem fila real. | P2: painel de suporte, SLA, anexos e integracao com ferramenta de atendimento. |
| `ReferralView` | Codigo e indicacoes carregam via hook. | P1: Edge Function para validar codigo, atribuir indicacao e calcular recompensa. |
| `SettingsView` | Preferencias, senha e solicitacao de exclusao persistem; 2FA bloqueado. | P1/P2: MFA real, exportacao LGPD, job de exclusao definitiva e auditoria de seguranca. |

## Fluxos E2E obrigatorios antes de producao

1. Cliente cria conta, completa onboarding, busca profissional, favorita e contrata servico.
2. Checkout cria pagamento real, pedido entra em custodia e aparece para cliente/profissional.
3. Profissional aceita, agenda, conversa no chat e conclui atendimento.
4. Cliente aprova, avalia e valor e liberado ao profissional.
5. Cliente abre disputa, envia evidencia, suporte resolve e sistema reflete decisao financeira.
6. Cliente aciona SOS, profissional recebe push, aceita e pedido e criado com prioridade.
7. Profissional cria servico, ajusta agenda, adiciona portfolio e publica promocao.
8. Carteira executa saque/transferencia com webhook e conciliacao.

## Validacao realizada nesta rodada

- Browser: onboarding ate Home, Perfil cliente, troca para ProDashboard, troca de volta para Home, SOS e Pedido Custom.
- Codigo: `handleRoleSwitch` em `src/App.tsx`; botoes em `ClientProfileView`, `ProDashboardView` e `ProProfileEditView`; inventario de `mock`, `placeholder`, `picsum`, `isDemoModeEnabled` e `isPaymentGatewayConfigured`.

## Decisao de escopo

O app ja esta mais honesto para producao porque bloqueia integracoes ausentes em vez de simular sucesso. A proxima etapa nao e trocar mais textos: e conectar servicos externos reais, aplicar migrations em Supabase remoto, configurar Storage/RLS e cobrir os fluxos acima com E2E.