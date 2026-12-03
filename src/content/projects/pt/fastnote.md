---
urlSlug: fastnote
order: 4
title: FastNote
kind: App Android
summary: Anotações rápidas por texto ou voz, com widget na tela inicial, links entre notas e grafo no estilo Obsidian.
year: "2026"
role: Produto e desenvolvimento Android
status: Em desenvolvimento · v0.1.0
stack: [Kotlin, Jetpack Compose, Room, Glance]
infra: [Gradle, DataStore]
focus: [Captura rápida, Offline-first, Links entre notas]
cover: /covers/fastnote.svg
coverAlt: Ilustração provisória do FastNote — widget de nota rápida na tela do celular
featured: true
metrics: []
links:
  repo: https://github.com/Foka4a/FastNote
---

## O problema

Etapas adicionais entre ter uma ideia e anotá-la aumentam a chance de perdê-la. Aplicativos de notas completos costumam exigir a escolha do local de armazenamento antes da escrita.

## A solução

A nota é salva em poucos toques numa Inbox, e a organização pode ser feita posteriormente.

- O widget na tela inicial (Jetpack Glance) aceita texto e voz, abre a Inbox e mostra as notas recentes.
- A captura em sobreposição a outros aplicativos também aceita texto e voz, com um onboarding para as permissões.
- A nota de voz pode ser salva direto, passar por revisão ou continuar em edição, conforme os ajustes.
- Os recursos de organização incluem tags, pastas hierárquicas, favoritos, arquivo, busca e ações em lote com desfazer.

## Links entre notas e grafo

Escrever `[[Título da nota]]` cria uma ligação, e o editor mostra os backlinks e os links de saída. Se a nota ainda não existe, o link é exibido como fantasma até que ela seja criada.

Renomear uma nota reescreve as referências em todas as outras. Excluir transforma os links recebidos em fantasmas, e desfazer a exclusão restaura as ligações.

A aba Grafo mostra notas, tags e fantasmas. A visualização permite arrastar, ampliar com pinça e filtrar por tag.

## Decisões técnicas

- O uso de Kotlin nativo com Jetpack Compose permite integrar widget, sobreposição e reconhecimento de voz sem camadas extras.
- Os dados são armazenados no dispositivo, em Room e DataStore, e o app funciona sem internet.
- O TalkBack lê o tamanho do grafo e anuncia os fantasmas. No editor, as linhas de ligação têm alvos de toque de pelo menos 48dp.
- A simulação do grafo é O(n²) e perde desempenho acima de cerca de 300 nós. A evolução prevista é o algoritmo Barnes-Hut.

## Próximos passos

- Compartilhar conteúdo de outros apps para o FastNote.
- Anexos e histórico de edição.
- Backup, importação/exportação e sincronização opcional entre dispositivos.
