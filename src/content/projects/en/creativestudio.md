---
urlSlug: creativestudio
order: 3
title: CreativeStudio
kind: AI experiment
summary: A team of AI agents that helps build tabletop RPG campaigns, reading the campaign canon without ever overwriting it.
year: "2026"
role: Agent architecture and development
status: In development · MVP verified
stack: [Python, FastAPI, React 19, PostgreSQL, React Flow]
infra: [Docker Compose]
focus: [Multi-agent, LLMs, Knowledge graphs]
cover: /covers/creativestudio.svg
coverAlt: Placeholder illustration of CreativeStudio — agents connected to a knowledge base
featured: true
metrics:
  - value: "0"
    label: automatic writes to the campaign canon
  - value: "3"
    label: services isolated on their own ports
---

## The problem

Game masters maintain entire worlds in notes. AI tools support idea generation but may ignore or overwrite existing content.

## The solution

Specialised agents read the campaign canon (Markdown notes in Obsidian) and propose content consistent with it. The final decision rests with the game master, and nothing is written to canon automatically.

## Technical decisions

- The canon is read-only, and end-to-end verification includes a test showing it is never modified.
- The list of agents, and each one's model and prompt, live in files mounted as volumes. Changes do not require a rebuild.
- Host ports sit in a dedicated range, to avoid conflicts with other Docker projects on the same machine.

## Results

- Test suite, stack start-up, migrations, endpoints and reading the real vault all verified.
- After verification, the canvas, which arranges each query as a lane of editable cards, and isolated campaigns in the vault were added. The system has nine agents, with support for Claude or Gemini depending on the API key.
- Next step: run the agent queries against a real model provider.
