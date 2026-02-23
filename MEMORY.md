# MEMORY.md — Memória de Longo Prazo (Nóia Land)

## Core Knowledge
- **Projeto**: Nóia Land (Mission Control Multi-Agent)
- **Tech Stack**: Next.js 16 (App Router), React 19, Phaser 3.90, Fastify 5 + WebSockets, SQLite (better-sqlite3).
- **Filosofia Arquitetural**: Sistema de Agentes descentralizado. Metáfora de RPG 2D (cidade). Tudo local-first.
- **Rules Aplicadas**: O Agente executor respeita as 20 Leis Globais estritas (Criação mandatória de WORKING.md, MEMORY.md, Daily Logs, Standups). Interação restrita a "Checkpoints".

## Histórico de Decisões Importantes
1. **Ambiente Inicial (2026-02-20)**: Estruturação dos motores Phaser/Next. Levantamento do HUD e mapa via texturas procedurais básicas (Grama, Estrada, Prefeitura).
2. **Setup Tilemaps**: Decisão inicial aponta para adoção de `Tiled` para edição visual de mapas complexos (Interiores/Prédios) exportados para JSON, e `dungeon` / `simplex-noise` para processamento procedural de masmorras e terrenos orgânicos. A criação de Maps via MCP servidor foi descartada por limitação atual, mas a orquestração será via libs NPM nativas controladas pelo Node/Fastify.
