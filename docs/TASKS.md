# TASKS — Modelo (v1)

## Task
- id
- title
- description
- ownerAgentId (opcional)
- status: queued | running | checkpoint | blocked | done
- progress: 0..100
- checkpoints: [25,55,80,100]
- createdAt, updatedAt

## Regras
- Checkpoint dispara evento e notificação
- Officer pode bloquear com reason


