# Entrega de imagens e contraste · 01/01/2027

**Candidato antes de publicação.** Base: `452fe120` ([auditoria em produção](https://github.com/Techwayteam/agent-skills/blob/main/profiles/techway/site-auditoria-tecnica-2027-01-01.md)). O baseline externo Lighthouse/OpenSEO foi 86 e LCP 3,43 s na home mobile; 75 e 11,86 s no artigo de agendamento. Não é comparável diretamente ao laboratório local abaixo.

## Mudança

- Variantes WebP estáticas com nome por conteúdo, sem servidor de transformação, serviço pago ou mudança de hospedagem. O site continua estático. São 81 arquivos derivados (aprox. 5 MB **no repositório**) para 19 fontes; o navegador escolhe um candidato por imagem de acordo com a largura e a densidade. Originais, inclusive para Open Graph e dados estruturados, inalterados.
- Capa com preload responsivo no HTML; lista/figuras/avatares fora da primeira dobra com carregamento tardio. Dimensões, textos alternativos, imagens oficiais e o corte anterior dos retratos Bento/Clara foram mantidos. A hero, já vetorial, usa miniaturas em resolução suficiente para seus dois retratos de 40 px.
- Textos pequenos e estados dos botões ajustados dentro da paleta da marca. Sem alterações de oferta, copy, funcionamento do WhatsApp ou dados de artigos.
- Para regenerar após alterar os originais: execute `python scripts/generate-responsive-images.py` (Pillow com WebP); confira e versione variantes e `data/responsiveImages.json` juntos. A compilação normal não depende de Python.

## Medições locais (não são dados de clientes)

Baseline e candidato com `next build`, export estático servido no loopback, mesmas versões Lighthouse 12.8.2/Chromium 133, perfil mobile padrão, rede simulada, fonte externa bloqueada igualmente, servidor sem CDN nem compressão HTTP. Uma leitura por célula, não mediana; sem extrapolar pontuação ou segundos para produção. O par da home foi repetido com o export final. Números oscilam com a carga local.

| Rota | Desempenho antes → depois | LCP antes → depois | Acessibilidade automática antes → depois |
|---|---:|---:|---:|
| Artigo de agendamento | 75 → 91 | 13,95 → 3,51 s | 100 → 100 |
| Home (par repetido) | 76 → 75 | 5,50 → 4,78 s | 96 → 100 |
| Solução | 85 → 90 | 4,28 → 3,66 s | 100 → 100 |
| Blog | 74 → 76 | 4,88 → 4,42 s | 96 → 100 |
| Privacidade | 93 → 88 | 3,23 → 3,13 s | 96 → 100 |
| Termos | 93 → 93 | 3,28 → 3,23 s | 96 → 100 |

No par desktop do artigo, a nota passou de 89 para 99 e o LCP de 2,2 para 0,9 s (acessibilidade 100 nos dois).

A meta indicativa de LCP ≤2,5 s não foi demonstrada no teste mobile; a pontuação da home também não melhorou nesse par. Repetir a coleta no mesmo perfil externo do diagnóstico **se/quando publicado**; não confundir laboratório com P75 de usuários reais, nem nota automática com conformidade geral de acessibilidade.

## Verificação

- Chromium, 360/390/768/1440 px: 6 rotas × 4 larguras × 2 versões = 48 cenários; ausência de overflow, menu móvel, imagens da home e da capa, legenda, texto e enquadramento conferidos. Sem ocorrência de contraste no axe `color-contrast` no candidato (6 rotas a 390/1440). Revisão direcionada dos gradientes em cinco larguras: pior relação de contraste entre os três textos pequenos corrigidos foi 4,56:1.
- A 390 px/DPR 2 a capa foi de **1.930.078 para 53.626 bytes** (−97,2%). Os recursos raster da home após percorrer a vitrine e os depoimentos passaram de **1.491.553 para 73.576 bytes** (-95,1%); não é peso inicial da página nem inclui JS/CSS. Logo Móvi de 1.152.398 para 3.340 bytes na instância de 64 px.
- `npm ci`, type-check, build/export, copy, guardas de imagens/SEO/contatos. 13 artigos, 16 URLs do sitemap e 48 CTAs atribuíveis em 18 páginas; rotas legadas fora do sitemap retornam 404 nos testes locais. Nenhuma mensagem enviada, original alterado ou métrica de lead inferida.
