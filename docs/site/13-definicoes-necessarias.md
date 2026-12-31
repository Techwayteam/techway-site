# Definições necessárias

Perguntas que dependem do fundador e alteram promessa, operação comercial ou
publicação. O trabalho independente deve continuar; não usar este arquivo para
transferir decisões rotineiras de implementação ao usuário.

| ID | Definição necessária | Resposta ou recomendação segura | Afeta | Estado |
| --- | --- | --- | --- | --- |
| DN001 | Quais capacidades podem ser demonstradas hoje a uma nova empresa: respostas sobre serviços/FAQ, coleta inicial, continuidade humana, contexto, follow-up e agendamento? | Respostas, coleta inicial, contexto da conversa e passagem para pessoa estão disponíveis. Follow-up e notificações de agenda passaram a existir em dezembro, mediante configuração; gestão administrativa disponível conforme permissões. Agendamento passou a ser comercializável em 24/11/2026 (D033), mediante configuração/habilitação por empresa; a descrição de 29/10 está superada. Histórico permanente, lembretes, CRM e outras ações externas exigem validação própria | T020, T010, T024 | **Atualizada em 31/12/2026 — D033 e revisão T026** |
| DN002 | A autorização dos dois clientes para nome, logo e relato continua válida? Como tratar o “80%”? | Fundador confirmou a autorização. “80%” é percepção da cliente e deve ser apresentado como relato subjetivo, sem aparência de métrica auditada ou resultado garantido | T010, T011 | **Resolvida em 29/10/2026 — D031** |
| DN003 | Como posicionar a parceria e o antigo Early Access? | Retirar o programa separado. A Techway é parceira estratégica para ajudar no crescimento do negócio. A implantação e a evolução são ajustadas à realidade da empresa; sem promessa genérica de isenção, consultoria mensal ou desenvolvimento ilimitado. Condições já contratadas preservadas, novos valores e escopo a validar em proposta | T020, T010, T026 | **Atualizada em 31/12/2026 — D038** |
| DN004 | Qual evento define o primeiro cliente: aceite da proposta, assinatura ou primeiro pagamento? | Usar **proposta aceita e primeiro pagamento confirmado** para `customer_won`, registrando assinatura separadamente quando existir | T022, T023 | Aguardando fundador/comercial |
| DN005 | `/din_page` continua sendo um serviço comercial ativo, vira página da oferta principal ou deve apenas permanecer compatível? | Preservar a URL sem redirecionar, mas retirar a rota da jornada principal até a decisão | T021, futura página de solução | Aguardando fundador/produto |
| DN006 | As afirmações de segurança e tratamento de dados das páginas legais correspondem à arquitetura e aos fornecedores reais? | Não repetir selos ou garantias técnicas na página comercial; tratar a revisão em T015, com responsável competente | T015, T010 | Aguardando fundador/produto |
| DN007 | Qual primeiro canal de aquisição pode ser operado depois da base publicada e quem está autorizado a abordar terceiros? | Founder-led: começar por contatos mornos/referrals ou um recorte pequeno de outbound manual; nenhum agente envia mensagens sem autorização e lista/critério definidos | T023 | Aguardando fundador/comercial |

## Definições já disponíveis

- Público inicial: pequenos negócios que atendem pelo WhatsApp (D001).
- Solução disponível e implantação personalizada coexistem; o Early Access deixa de ser programa separado (D038, que atualiza D023). Possibilidades novas não equivalem a recurso pronto nem a SLA.
- Clique em WhatsApp não é lead; conversa precisa ser recebida e registrada (D009,
  D029).
- WhatsApp + planilha privada é a medição inicial; GA4 permanece adiado (D029).
- Oferta mínima, relatos autorizados e benefícios do Early Access confirmados em
  D031; **agendamentos comercializáveis** por decisão D033 (24/11), com ativação por empresa;
  follow-up automático e notificações de agenda disponíveis conforme configuração, com continuidade humana.
- Posicionamento de parceria e evolução definido em D034; novas funcionalidades podem nascer
  de necessidades dos clientes, sem promessa antecipada de desenvolvimento.

Ao responder uma linha, registrar a decisão em `09-decisoes.md`, atualizar as fichas
afetadas e manter aqui somente a referência e o estado resolvido.
