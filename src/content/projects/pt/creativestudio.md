---
urlSlug: creativestudio
order: 3
title: CreativeStudio
kind: Experimento de IA
summary: Equipe de agentes de IA que ajuda a criar campanhas de RPG, lendo o acervo da campanha sem nunca sobrescrevê-lo.
year: "2026"
role: Arquitetura de agentes e desenvolvimento
status: Em desenvolvimento · MVP verificado
stack: [Python, FastAPI, React 19, PostgreSQL, React Flow]
infra: [Docker Compose]
focus: [Multiagentes, LLMs, Knowledge graphs]
cover: /covers/creativestudio.svg
coverAlt: Ilustração provisória do CreativeStudio — agentes conectados a um acervo de notas
featured: true
metrics:
  - value: "0"
    label: escritas automáticas no conteúdo oficial da campanha
  - value: "3"
    label: serviços isolados em portas próprias
---

## O problema

Mestres de RPG mantêm mundos inteiros em anotações. Ferramentas de IA auxiliam na geração de ideias, mas podem ignorar ou sobrescrever o conteúdo existente.

## A solução

Agentes especializados leem o acervo da campanha (notas em Markdown no Obsidian) e propõem conteúdo coerente com ele. A decisão final cabe ao mestre, e nada é incluído automaticamente no conteúdo oficial.

## Decisões técnicas

- O acervo é somente leitura, e a verificação ponta a ponta inclui um teste que mostra que o conteúdo oficial não é alterado.
- A lista de agentes, o modelo e o prompt de cada um ficam em arquivos montados como volume. As alterações não exigem recompilação.
- As portas de host ficam num bloco próprio, para evitar conflitos com outros projetos Docker na mesma máquina.

## Resultados

- Suíte de testes, subida da stack, migrações, endpoints e leitura do acervo real verificados.
- Após a verificação, foram adicionados o canvas, que organiza cada consulta em uma faixa de cards editáveis, e as campanhas isoladas no vault. O sistema tem nove agentes, com suporte a Claude ou Gemini conforme a chave.
- Próximo passo: executar as consultas dos agentes com um provedor de modelo real.
