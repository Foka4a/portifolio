---
urlSlug: habittracker
order: 7
title: HabitTracker
kind: App Android
summary: Hábitos diários com foco em widgets, folgas que preservam a sequência e encerramento do dia às 04:00.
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

Em muitos aplicativos de hábitos, um único dia de ausência reinicia a sequência. A virada à meia-noite também prejudica usuários que encerram o dia mais tarde.

## A solução

O aplicativo foi projetado para uso na tela inicial. O núcleo já implementa estas regras:

- Um dia de folga não conta como falha nem como acerto.
- O dia é encerrado às 04:00. Até 03:59, o registro ainda vale para o dia anterior.
- O hábito pode ser sim/não ("meditar") ou contagem ("8 copos de água"), que só conta quando chega ao alvo.
- Sequência, recorde e percentual do mês ignoram folgas e dias não agendados.
- A fila "próximo agora" prioriza os hábitos pendentes com horário, incluindo os atrasados, seguidos dos sem horário. A fila vazia indica que o dia foi concluído.

## Decisões técnicas

- O projeto está dividido em núcleo (P1), telas (P2) e widgets (P3). As regras foram implementadas e testadas antes do desenvolvimento das telas.
- As regras são funções puras sobre datas.
- O aplicativo e os widgets compartilharão o mesmo repositório, que serializa a escrita e tem um gancho para atualizar os widgets depois de cada gravação.
- O schema do Room é exportado, pronto para migrations.

## Próximos passos

- P2: telas para criar, editar e marcar hábitos.
- P3: widgets da tela inicial com Jetpack Glance.
