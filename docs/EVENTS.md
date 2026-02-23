# EVENTS — Barramento (v1)

Eventos são JSON e trafegam no WS.

## Tipos
- agent.spawned
- agent.state.changed
- task.created
- task.assigned
- task.progress
- task.checkpoint
- task.blocked
- task.done
- debrief.submitted

## Payload base
```json
{
  "type": "task.progress",
  "ts": 1730000000000,
  "data": { "taskId": "...", "progress": 55 }
}
```


