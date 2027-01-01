# T007 — atribuir contatos e confirmar leads recebidos

Estado: **publicada e verificada em 31/10/2026; operação da planilha pendente**. Prioridade: P0 após replanejamento comercial de 26/10/2026. Responsáveis: Codex/implementação e QA; fundador/comercial pela operação da planilha. [Plano](../plans/004-T007-medicao-contatos.md) e [evidência](../evidence/2026-10-25-T007-medicao-contatos.md).

## Entrega

WhatsApp continua como único canal. CTAs ativos recebem origem de página/posição na mensagem; conversas efetivamente recebidas são registradas manualmente em uma planilha privada importada do [template CSV](../templates/T007-registro-leads.csv). Clique não equivale a lead.

## Escopo e aceite

- Centralizar links ativos em `data/contact.json`, `data/contact.ts` e `components/WhatsAppLink.tsx`.
- Cobrir home, landing, blog/artigos, rodapé, botão flutuante, depoimentos e páginas legais; excluir rota/chat legados.
- Validar número, marcador, atributos, nova aba e export sem instalar analytics ou coletar dados no site.
- Entregar processo mínimo de planilha e evidência local. Publicação e recebimento real ficam separados.

Aceite local cumprido: 30 CTAs em nove páginas aprovados pelo pós-build, QA móvel de três jornadas aprovado e nenhuma coleta/analytics adicionada. A planilha privada ainda precisa ser criada/importada pelo responsável comercial; nenhuma conversa real foi simulada.

## Complemento — 01/01/2027: medição de audiência do site (candidato)

A atribuição de contatos existente permanece intacta. O fundador criou a propriedade Google Analytics **techway.one** (572133630, conta Techway) e fluxo **Site Techway** (16670348042 / G-D8F9XL2VK2), conectado ao OpenSEO pela conta corporativa. A proposta acrescenta audiência consentida sem transformar clique em lead.

- Consentimento básico, sem tag, requisição de medição ou cookie GA antes da aceitação; escolha local por 180 dias, recusa/aceite equivalentes, alteração de escolha no rodapé/privacidade, revogação interrompe novas medições e recarrega sem GA. Navegação e WhatsApp continuam disponíveis.
- Somente domínio canônico. Visualização manual por mudança de rota física Next (inclusive inicial), sem repetir hash ou mudança de parâmetros na mesma página. Página e códigos de campanha restritos à lista conhecida, referrer reduzido a caminhos internos conhecidos/origens reconhecidas; sem pesquisa/formulário/conteúdo de mensagem, dados de contato, URL WhatsApp, parâmetros arbitrários ou identificação de usuário enviada pela aplicação. Não instalar pixels de publicidade ou Google Signals.
- Evento `whatsapp_click` com `contact_page` e `contact_cta` explicitamente permitidos; clique representa intenção, não envio/lead. A mensagem do WhatsApp segue com o marcador anterior, incluindo origem editorial quando navega para home.
- QA local simula a fila real de comandos sem carregar biblioteca Google; o navegador bloqueia rede externa e simula wa.me. Não contaminar a propriedade real.

### Gate obrigatório antes de ativar produção
1. **Desabilitar medição otimizada inteira no fluxo Web** (Administrador → Fluxos de dados → Site Techway → Medição otimizada OFF). O estado inicial tinha cliques de saída, mudanças de página, pesquisa, vídeos, downloads, formulários e scroll ativados. Esses eventos coletam parâmetros de URLs e podem duplicar eventos manuais; não depender de filtros posteriores. Confirmar via saúde da medição OpenSEO que `streamEnabled=false` e que a configuração corresponde ao fluxo correto. Se houver impedimento, manter o flag OFF.
2. Revisar divulgação/consentimento (não afirmar certificação ou conformidade jurídica), desativar sinais/publicidade e não vincular Ads nesta entrega. Cadastrar `whatsapp_click` como evento principal de intenção (uma vez por evento, sem valor monetário), separado de `qualify_lead` e `close_convert_lead`, para leitura via OpenSEO. Se a análise dos parâmetros exigir, configurar definições personalizadas de escopo evento para `contact_page` e `contact_cta`; a API de leitura OpenSEO não grava essas configurações. Teste pós-deploy não deve simular leads reais.
3. Só com gate verificado e autorização de publicação, mudar `SITE_ANALYTICS_ENABLED=true` em `data/siteAnalytics.ts`, repetir CI e promover o mesmo PR a main. Antes disso, comportamento produtivo permanece OFF, inclusive se o candidato for mesclado por engano.
4. Após deploy: verificar no domínio público, consentimento/rejeição, payload real no modo depuração e ausência de dados extras; verificar recebimento em GA4 (realtime e relatório consolidado após processamento), uma vista inicial por rota e evento de clique separado. Se surgir coleta automática indevida ou regressão, desativar flag/rollback. Não declarar coleta confirmada antes de evidência.
5. Depois do primeiro dia completo, coleta diária de sessões, usuários, visualizações e aquisição por canal/página via GA4, cliques WhatsApp e impressões/cliques/CTR/posição via Search Console (dados finais, usualmente cerca de três dias de atraso; separar consulta, data e página, sem somar impressões por URL como se fossem totais da propriedade). Leituras conectadas OpenSEO são sem créditos de pesquisa. Registro privado de conversa recebida/qualificada/cliente é fonte de verdade comercial, nunca equivaler ao clique. Futuramente, conciliar marcador T007 com o ledger operacional da Techway em base privada, sem enviar dados pessoais ao Analytics ou armazená-los no Git. Análise semanal: comparação com janela anterior, tráfego consentido (cobertura parcial), principais páginas/canais e ação recomendada. Nenhuma nova ferramenta paga.

Referências: [Consent mode básico](https://developers.google.com/tag-platform/security/concepts/consent-mode), [Configuração GA4](https://support.google.com/analytics/answer/14183469), [Evitar dados identificáveis](https://support.google.com/analytics/answer/6366371).

### Verificação do gate — 01/01/2027, 19h42 BRT

O OpenSEO confirmou na propriedade 572133630, fluxo 16670348042 (G-D8F9XL2VK2), `enhancedMeasurement.streamEnabled=false`. Os subflags individuais permanecem true na configuração armazenada, desabilitados pelo controle mestre. O candidato pode habilitar `SITE_ANALYTICS_ENABLED=true` no mesmo PR #37; somente produção em https://techway.one após consentimento pode carregar a biblioteca. QA continua simulada, bloqueada de tráfego Google. PR ainda draft, sem autorização de merge/deploy.

`whatsapp_click` ainda não está entre os eventos principais (somente close_convert_lead, qualify_lead e purchase). Falta o proprietário cadastrar manualmente esse evento de intenção (uma vez por evento, sem valor monetário). Nenhuma configuração GA foi alterada pelo código/assistente. A entrega somente ficará confirmada após publicação autorizada e evidência real de payload/recebimento no GA4; clique não é conversa nem lead.
