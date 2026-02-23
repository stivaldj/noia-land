# POLICIES — Gates (v1)

## Segurança
- Noiado **NUNCA** toca segredos.
- Officers podem bloquear task com status **blocked** e motivo.
- Tudo que mexe em dados persistidos precisa de log.

## Operação
- Toda task tem: dono, checkpoint, status, timestamps.
- Reprocesso sempre idempotente.

## Aprovação (v1)
- Deletar algo: precisa do Nóia Master.
- Gastar tempo demais: Tenente Custos bloqueia e pede prioridade.


