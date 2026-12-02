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

Entre ter uma ideia e anotá-la, qualquer tela a mais faz a ideia se perder. Apps de notas completos exigem decidir onde guardar antes mesmo de escrever.

## A solução

**Capturar primeiro, organizar depois.** A nota é salva em poucos toques numa **Inbox**, e a organização fica para depois.

- **Widget na tela inicial** (Jetpack Glance) com texto, voz, acesso à Inbox e notas recentes.
- **Captura em sobreposição** sobre outros apps, por texto ou voz, com onboarding que guia as permissões.
- **Voz configurável**: salvar direto, revisar antes ou continuar editando.
- **Organização posterior** com tags, pastas hierárquicas, favoritos, arquivo, busca e ações em lote com desfazer.

## Links entre notas e grafo

- `[[Título da nota]]` no texto cria uma ligação; o editor mostra **backlinks e links de saída**.
- Link para nota que ainda não existe vira **fantasma**, e criar a nota resolve o link.
- **Renomear** uma nota reescreve as referências em todas as outras; **excluir** transforma os links recebidos em fantasmas, e desfazer a exclusão religa tudo.
- Aba **Grafo** com notas, tags e fantasmas, com arrastar, zoom por pinça e filtro por tag.

## Decisões técnicas

- **Nativo em Kotlin com Jetpack Compose**, para ter widget, sobreposição e reconhecimento de voz sem camadas extras.
- **Room + DataStore como armazenamento local**, funcionando sem internet desde o primeiro uso.
- **Acessibilidade pensada no grafo e no editor**: TalkBack lê o tamanho do grafo, fantasmas são anunciados e os alvos de toque têm pelo menos 48dp.
- **Limite conhecido e documentado**: a simulação do grafo é O(n²) e fica lenta acima de ~300 nós; a evolução prevista é Barnes-Hut.

## Próximos passos

- Compartilhar conteúdo de outros apps para o FastNote.
- Anexos e histórico de edição.
- Backup, importação/exportação e sincronização opcional entre dispositivos.
