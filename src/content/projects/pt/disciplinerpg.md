---
urlSlug: disciplinerpg
order: 2
title: DisciplineRPG
kind: Produto próprio
summary: Produtividade e hábitos com mecânicas de RPG, como sequências, metas e progressão por indicadores.
year: "2026"
role: Produto, design e desenvolvimento full stack
status: Em desenvolvimento
stack: [React 19, Node.js, PostgreSQL, Recharts]
infra: [Docker Compose]
focus: [Gamificação, Hábitos, Indicadores]
cover: /covers/disciplinerpg.svg
coverAlt: Ilustração provisória do DisciplineRPG — barra de experiência e sequência de dias
featured: true
metrics:
  - value: "3"
    label: serviços em contêiner (banco, API, interface)
---

## O problema

Aplicativos de hábitos costumam ser abandonados após poucas semanas. A marcação diária de tarefas, isoladamente, não transmite sensação de progresso.

## A solução

O DisciplineRPG trata a rotina como um personagem que evolui. Cada hábito cumprido gera experiência, e as sequências (*streaks*) aumentam a recompensa. As metas viram missões, com indicadores no painel.

## Decisões técnicas

- O ambiente é executado em Docker Compose, com PostgreSQL (*healthcheck*), API em Node.js e interface web, e pode ser iniciado com um único comando.
- O banco é criado por scripts versionados, o que deixa o esquema reproduzível.
- A configuração fica em variáveis de ambiente, com valores padrão seguros para desenvolvimento.

## Próximos passos

- Concluir o ciclo principal: hábito → experiência → nível.
- Publicar uma versão de testes e medir retenção semanal.
