---
urlSlug: habittracker
order: 7
title: HabitTracker
kind: App Android
summary: Hábitos diários pensados para widgets, com folga que não quebra a sequência e um dia que só vira às 04:00.
year: "2026"
role: Produto e desenvolvimento Android
status: Núcleo concluído · telas em desenvolvimento
stack: [Kotlin, Room, Coroutines]
infra: [Gradle]
focus: [Regras de domínio, Testes, Offline-first]
cover: /covers/habittracker.svg
coverAlt: Capa provisória do HabitTracker — hábito, sequência e folga
metrics: []
links:
  repo: https://github.com/Foka4a/HabitTracker
---

## O problema

Apps de hábito costumam punir qualquer falha: um dia doente zera meses de sequência. E quem dorme depois da meia-noite perde o registro do dia anterior.

## A solução

Um app que vive na tela inicial, com regras mais humanas:

- **Folga:** marcar um dia como folga não conta como falha nem como acerto.
- **O dia vira às 04:00:** até 03:59, o registro ainda conta para o dia anterior.
- **Sim/não ou contagem:** "meditar" é feito ou não; "8 copos de água" só conta quando chega ao alvo.
- **Sequência, recorde e percentual do mês**, ignorando dias não agendados e folgas.
- **Fila "próximo agora"** para o widget: pendentes com horário primeiro (atrasados incluídos), depois os sem horário. Fila vazia = "Dia fechado".

## Decisões técnicas

- **O projeto foi dividido em três partes:** núcleo (P1), telas (P2) e widgets (P3). O núcleo foi feito primeiro, com as regras cobertas por testes antes de existir qualquer tela.
- **Regras como funções puras** sobre datas, fáceis de testar com um relógio controlado.
- **Repositório único** para o app e os widgets, com escrita serializada e um gancho que atualiza os widgets depois de cada gravação.
- **Room com schema exportado**, pronto para migrations.

## Próximos passos

- P2: telas para criar, editar e marcar hábitos.
- P3: widgets da tela inicial com Jetpack Glance.
