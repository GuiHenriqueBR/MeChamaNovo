# Checklist de Auditoria por View

Use esta checklist como referência ao auditar cada view individualmente. Marque cada item e documente findings.

## Funcionalidade & Completude

- [ ] Todo `onClick` handler executa ação real (não `alert()`, `console.log()` ou vazio)
- [ ] Formulários validam campos obrigatórios antes de submit
- [ ] Formulários validam formato de dados (email, telefone, CPF, CEP, valores monetários)
- [ ] Dados exibidos vêm de state/props reais (não hardcoded no JSX)
- [ ] Ações de submit mostram loading state durante processamento
- [ ] Sucesso é confirmado visualmente (toast, redirect, mensagem)
- [ ] Erros são exibidos ao usuário com mensagem compreensível
- [ ] Ações destrutivas (deletar, cancelar) pedem confirmação
- [ ] Estado vazio (lista sem itens, busca sem resultado) tem tratamento visual
- [ ] Paginação ou scroll infinito para listas potencialmente longas
- [ ] Double-submit é prevenido (disable button, debounce)

## Navegação & Fluxo

- [ ] Existe botão/link de voltar ou navegação clara para a view anterior
- [ ] Todos os `onNavigate()` passam parâmetros obrigatórios do ViewState
- [ ] Após criar/editar item, usuário é redirecionado para local lógico
- [ ] Não existem dead-ends (views sem saída para o usuário)
- [ ] Fluxo happy path funciona do início ao fim sem interrupções
- [ ] Deep linking: view funciona corretamente com parâmetros diretos
- [ ] Bottom nav / header mostra estado ativo correto para a view atual

## Tratamento de Erros

- [ ] Chamadas assíncronas têm try/catch ou .catch()
- [ ] Falhas de rede mostram mensagem ao usuário
- [ ] Dados undefined/null não causam crash (optional chaining, fallbacks)
- [ ] Inputs numéricos rejeitam texto e vice-versa
- [ ] Valores monetários são calculados sem erros de floating point
- [ ] Datas inválidas são tratadas (passado quando deveria ser futuro, etc.)

## Consistência Visual

- [ ] Segue o padrão de spacing do projeto (p-4, gap-4, etc.)
- [ ] Usa a paleta de cores consistente (primária, secundária, danger)
- [ ] Tipografia segue hierarquia do projeto (headings, body, labels)
- [ ] Cards e containers usam o mesmo border-radius e shadow
- [ ] Componentes compartilhados são reusados (não duplicados inline)
- [ ] Animações motion seguem o mesmo padrão (duração, easing)
- [ ] Ícones vêm da mesma biblioteca (Lucide) e seguem tamanho padrão

## Acessibilidade (a11y)

- [ ] Botões e links têm texto acessível ou aria-label
- [ ] Imagens têm alt text descritivo
- [ ] Formulários usam elementos `<label>` associados aos inputs
- [ ] Contraste de cores atende WCAG AA (4.5:1 texto, 3:1 elementos grandes)
- [ ] Tab order é lógico e sequencial
- [ ] Modais/drawers trapping focus corretamente
- [ ] Status changes anunciados via aria-live regions
- [ ] Não depende apenas de cor para comunicar informação
- [ ] Headings seguem hierarquia (h1 > h2 > h3, sem pular níveis)
- [ ] Landmarks (main, nav, aside) delimitam regiões da página

## Performance

- [ ] useEffect tem array de dependências correto
- [ ] useEffect faz cleanup quando necessário (listeners, timers, subscriptions)
- [ ] Listas com muitos itens usam keys estáveis (não index)
- [ ] Componentes pesados são lazy-loaded ou memoizados quando necessário
- [ ] Imagens usam lazy loading (loading="lazy")
- [ ] Não há state lifts desnecessários causando re-renders em cascade
- [ ] Imports não utilizados são removidos
- [ ] Código morto (funções/variáveis não chamadas) é removido

## Segurança (relevante para frontend)

- [ ] Inputs de texto não são renderizados com dangerouslySetInnerHTML
- [ ] URLs externas abrem via sanitização (não concat direto de user input)
- [ ] Tokens/chaves de API não estão expostos no código frontend
- [ ] Dados sensíveis (senhas, cartões) não ficam em state após uso
