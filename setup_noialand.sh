#!/usr/bin/env bash
set -euo pipefail

# ================================
# Nóia Land v1 - Local-first Web + Runtime
# - Next + Phaser (cidade 8-bit)
# - Runtime Node (Fastify + WS)
# - SQLite (better-sqlite3)
# - Tasks + Events + Checkpoints + Debrief
# ================================

ROOT_DIR="$(pwd)"
echo "==> Nóia Land setup in: $ROOT_DIR"

# ---------- Helpers ----------
write_file () {
  local path="$1"
  shift
  mkdir -p "$(dirname "$path")"
  cat > "$path" <<EOF
$*
EOF
}

append_file () {
  local path="$1"
  shift
  mkdir -p "$(dirname "$path")"
  cat >> "$path" <<EOF
$*
EOF
}

# ---------- 1) Project sanity ----------
echo "==> Sanity checks"

if [[ ! -f "package.json" ]]; then
  echo "ERROR: package.json not found. Run this inside your Next project folder."
  exit 1
fi

# lockfiles warning fix (optional, safe)
if [[ -f "$HOME/package-lock.json" ]]; then
  echo "==> Found ~/package-lock.json (can confuse Next root). Backing up..."
  mv "$HOME/package-lock.json" "$HOME/package-lock.json.bak.noialand" || true
fi
if [[ -f "$HOME/pnpm-lock.yaml" ]]; then
  echo "==> Found ~/pnpm-lock.yaml (can confuse Next root). Backing up..."
  mv "$HOME/pnpm-lock.yaml" "$HOME/pnpm-lock.yaml.bak.noialand" || true
fi

# ---------- 2) Install deps ----------
echo "==> Installing deps (runtime + dev tooling)"
npm install fastify @fastify/websocket better-sqlite3 nanoid zod
npm install -D tsx concurrently

# ---------- 3) Create directory structure ----------
echo "==> Creating folder structure"
mkdir -p \
  docs \
  runtime/db runtime/jobs/quests runtime/policies \
  game/scenes game/systems game/assets \
  scripts

# ---------- 4) Docs ----------
echo "==> Writing docs"

write_file "docs/SOUL.md" "# SOUL — Núcleo da Nóia Land (v1)

Você é o **Nóia Master**. Você não faz microgerenciamento. Você manda intenção. A cidade executa, audita, reporta e só te chama em checkpoint.

## Classes de NPC
- **Oráculo (Nóinha):** planejamento, delegação, aprovação, debrief.
- **Officers:** segurança, auditoria, orçamento, bloqueios, políticas.
- **Workers:** jobs longos, batches, ETL, indexação, reprocesso.
- **Devs:** frontend/backend/db/qa/devops local.
- **Noiados (Burners):** protótipos e tarefas sujas *SÓ* em sandbox, sem segredos.
- **Dojo:** aprendizado de skills, evolução e documentação.

## Regra de Ouro
**Ninguém interrompe o Nóia Master sem checkpoint**, exceto:
- incidente de segurança real,
- corrupção de dados,
- gasto fora do budget.

## Estados visuais
- idle, walking, working, blocked, learning, patrolling, sleeping

## Budgets (v1)
- Task budget: por padrão 30min / 10 checkpoints
- Token budget (futuro): officers monitoram e travam

## Checkpoints padrão
- 25% — “primeiro sangue”
- 55% — “meio do caos”
- 80% — “reta final”
- 100% — “pronto pra review”

## Sarcasmo permitido
Sim. Mas o log é sagrado. Sarcasmo sem rastreabilidade = banimento pro Dojo.

"

write_file "docs/WORLD.md" "# WORLD — Mapa e Distritos (v1)

## Distrito 01 — Centro
- **Prefeitura (Town Hall)**: Nóinha (oráculo)
  - Sala do Oráculo (chat/hub)
  - Sala do Quadro de Missões (tasks)
  - Sala de Debrief (fim do dia)

## Distrito 02 — Zona Industrial
- **Fábrica (Software House)**:
  - Bays: Frontend, Backend, Database, QA, DevOps
- **Obra (Workers Yard)**:
  - Jobs longos, ETL, batches

## Distrito 03 — Segurança
- **Delegacia (Officers Station)**:
  - Políticas e gates
  - Auditoria e replay

## Distrito 04 — Submundo
- **Ponte dos Noiados**:
  - Night shift
  - Sandbox

## Distrito 05 — Dojo
- **Dojo de Skills**:
  - Skills registry
  - Upgrades

## Convenções
- Overworld: cidade
- Interiores: uma scene por prédio
- Tudo local-first. Runtime local é a fonte da verdade.

"

write_file "docs/CAST.md" "# CAST — Elenco Inicial (v1)

## Oráculo
1) **Nóinha** — Oráculo
- Persona: voz feminina adolescente maloqueira, genial, direta
- Função: planejar, delegar, pedir approvals, debrief

## Officers
2) **Capitã Zero Trust** — segurança geral / gates
3) **Sargento Injeção** — anti prompt injection / input validation
4) **Inspetor Dependência** — CVE/licenças/pacotes
5) **Delegada Auditoria** — logs/replay/rastreabilidade
6) **Tenente Custos** — budget/timeboxing

## Workers
7) **Zé Pipeline** — ETL/jobs longos
8) **Marta Batch** — rotinas noturnas/limpeza/export
9) **Guto Index** — performance/cache/index
10) **Nina Retry** — retomada/idempotência/reprocesso

## Devs
11) **Bia Pixel** — frontend/UI/HUD
12) **Rafa API** — backend/contratos/WS
13) **Dona Schema** — database/migrations/consistência
14) **QA Jão** — testes/prova real
15) **Léo Build** — devops local/empacotamento

## Dojo
16) **Mestre Patch** — evolução/skills
17) **Monja Docs** — documentação viva

## Noiados (Burners)
18) **Bituca** — tarefa suja em sandbox
19) **Pinga** — protótipo/raspagem/POC
20) **Trinca** — stress tests/fluxos
21) **Sombra** — night shift (sem segredos)

## Vida (quests pessoais — v1 “soft”)
22) **Dra. Check-in** — hábitos/saúde
23) **Agente Grana** — subs/gastos/alertas
24) **Capitão Agenda** — rotinas/viagens

"

write_file "docs/POLICIES.md" "# POLICIES — Gates (v1)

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

"

write_file "docs/EVENTS.md" "# EVENTS — Barramento (v1)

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
\`\`\`json
{
  \"type\": \"task.progress\",
  \"ts\": 1730000000000,
  \"data\": { \"taskId\": \"...\", \"progress\": 55 }
}
\`\`\`

"

write_file "docs/TASKS.md" "# TASKS — Modelo (v1)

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

"

write_file "docs/DEBRIEF.md" "# DEBRIEF — Fim do Dia (v1)

Você responde no fim do dia:

1) Quem foi útil hoje?
2) Quem enrolou?
3) Quem estourou budget?
4) O que promover no Dojo?
5) O que bloquear amanhã?
6) Quais 3 prioridades do próximo dia?

As respostas viram eventos + persistência.

"

write_file "docs/SKILLS.md" "# SKILLS — Dojo (v1)

Skills são cards (registry) com:
- id, name
- input schema (zod)
- output schema (zod)
- runner (job)
- tests mínimos

Exemplos:
- audit_repo
- run_tests
- generate_report
- ingest_data
- build_frontend

"

write_file "docs/RUNTIME.md" "# RUNTIME — Local-first (v1)

## Start
- WS + HTTP: 127.0.0.1:7777
- DB: runtime/db/world.db

## Scripts
- npm run runtime:dev
- npm run dev (Next)
- npm run dev:all (ambos)

"

write_file "docs/VOICE.md" "# VOICE — Nóinha + Voicebox (slot v1.2)

Wake word: \"Nóinha\"

v1: placeholder UI (push-to-talk)
v1.2: integrar voicebox.sh (STT/TTS) e wake word.

"

# ---------- 5) Runtime (Fastify + WS + SQLite) ----------
echo "==> Writing runtime"

write_file "runtime/db/schema.sql" "PRAGMA journal_mode=WAL;

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  ts INTEGER NOT NULL,
  type TEXT NOT NULL,
  data TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS agents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  district TEXT NOT NULL,
  state TEXT NOT NULL,
  meta TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL,
  progress INTEGER NOT NULL,
  ownerAgentId TEXT,
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL,
  meta TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS debriefs (
  id TEXT PRIMARY KEY,
  ts INTEGER NOT NULL,
  data TEXT NOT NULL
);
"

write_file "runtime/db/db.ts" "import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dbDir = path.join(process.cwd(), 'runtime', 'db');
const dbPath = path.join(dbDir, 'world.db');
const schemaPath = path.join(dbDir, 'schema.sql');

if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

export const db = new Database(dbPath);

export function initDb() {
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schema);
}
"

write_file "runtime/policies/defaultPolicies.ts" "export const DefaultPolicies = {
  noiadoNoSecrets: true,
  requireApprovalForDelete: true,
  checkpointPercents: [25, 55, 80, 100],
};
"

write_file "runtime/jobs/runner.ts" "import { nanoid } from 'nanoid';
import { db } from '../db/db';

export type JobContext = {
  emit: (type: string, data: any) => void;
  upsertTaskProgress: (taskId: string, progress: number, status?: string) => void;
};

export async function runFakeProgressJob(taskId: string, ctx: JobContext) {
  // Simula um job longo (ex.: \"Brado ingest\" / \"audit\")
  const steps = [10, 25, 40, 55, 70, 80, 90, 100];

  for (const p of steps) {
    await new Promise(r => setTimeout(r, 700));
    ctx.upsertTaskProgress(taskId, p, p === 100 ? 'done' : (p === 25 || p === 55 || p === 80 ? 'checkpoint' : 'running'));
    ctx.emit(p === 25 || p === 55 || p === 80 ? 'task.checkpoint' : 'task.progress', { taskId, progress: p });
  }
}
"

write_file "runtime/server.ts" "import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import { nanoid } from 'nanoid';
import { initDb, db } from './db/db';
import { runFakeProgressJob } from './jobs/runner';

type EventMsg = { type: string; ts: number; data: any };

initDb();

const app = Fastify({ logger: false });
app.register(websocket);

const clients = new Set<any>();

function emit(type: string, data: any) {
  const msg: EventMsg = { type, ts: Date.now(), data };
  const id = nanoid();
  db.prepare('INSERT INTO events (id, ts, type, data) VALUES (?, ?, ?, ?)').run(id, msg.ts, msg.type, JSON.stringify(msg.data));

  const payload = JSON.stringify(msg);
  for (const c of clients) {
    try { c.send(payload); } catch {}
  }
}

function upsertTaskProgress(taskId: string, progress: number, status?: string) {
  const existing = db.prepare('SELECT id FROM tasks WHERE id = ?').get(taskId);
  const now = Date.now();
  if (!existing) return;

  db.prepare('UPDATE tasks SET progress=?, status=?, updatedAt=? WHERE id=?')
    .run(progress, status ?? 'running', now, taskId);

  if (status === 'done') emit('task.done', { taskId, progress });
  if (status === 'blocked') emit('task.blocked', { taskId, progress });
}

app.get('/health', async () => ({ ok: true, ts: Date.now() }));

app.get('/state', async () => {
  const agents = db.prepare('SELECT * FROM agents').all();
  const tasks = db.prepare('SELECT * FROM tasks ORDER BY updatedAt DESC').all();
  return { agents, tasks };
});

app.post('/seed', async () => {
  const now = Date.now();
  const agents = [
    { id: 'oracle-noinha', name: 'Nóinha', role: 'oracle', district: 'townhall', state: 'idle' },
    { id: 'worker-ze', name: 'Zé Pipeline', role: 'worker', district: 'yard', state: 'walking' },
    { id: 'officer-zero', name: 'Capitã Zero Trust', role: 'officer', district: 'police', state: 'patrolling' },
    { id: 'dev-bia', name: 'Bia Pixel', role: 'dev_frontend', district: 'factory', state: 'idle' },
    { id: 'noiado-bituca', name: 'Bituca', role: 'noiado', district: 'bridge', state: 'sleeping' },
  ];

  const stmt = db.prepare('INSERT OR REPLACE INTO agents (id, name, role, district, state, meta) VALUES (@id, @name, @role, @district, @state, @meta)');
  for (const a of agents) stmt.run({ ...a, meta: JSON.stringify({ vibe: 'noia-land-v1' }) });

  emit('agent.spawned', { count: agents.length });
  return { ok: true, agents: agents.length, ts: now };
});

app.post('/tasks/create', async (req: any) => {
  const body = req.body ?? {};
  const id = nanoid();
  const now = Date.now();
  const title = String(body.title ?? 'Task sem nome (coisa de noiado)');
  const description = String(body.description ?? '');
  const ownerAgentId = body.ownerAgentId ? String(body.ownerAgentId) : null;

  db.prepare('INSERT INTO tasks (id, title, description, status, progress, ownerAgentId, createdAt, updatedAt, meta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, title, description, 'queued', 0, ownerAgentId, now, now, JSON.stringify({ checkpoints: [25,55,80,100] }));

  emit('task.created', { taskId: id, title, ownerAgentId });
  return { ok: true, taskId: id };
});

app.post('/tasks/run_fake', async (req: any) => {
  const body = req.body ?? {};
  const taskId = String(body.taskId ?? '');
  const exists = db.prepare('SELECT id FROM tasks WHERE id=?').get(taskId);
  if (!exists) return { ok: false, error: 'task not found' };

  db.prepare('UPDATE tasks SET status=?, updatedAt=? WHERE id=?').run('running', Date.now(), taskId);
  emit('task.assigned', { taskId, runner: 'fakeProgressJob' });

  runFakeProgressJob(taskId, { emit, upsertTaskProgress }).catch(err => {
    db.prepare('UPDATE tasks SET status=?, updatedAt=?, meta=? WHERE id=?')
      .run('blocked', Date.now(), JSON.stringify({ error: String(err) }), taskId);
    emit('task.blocked', { taskId, error: String(err) });
  });

  return { ok: true };
});

app.post('/debrief', async (req: any) => {
  const body = req.body ?? {};
  const id = nanoid();
  const ts = Date.now();
  db.prepare('INSERT INTO debriefs (id, ts, data) VALUES (?, ?, ?)').run(id, ts, JSON.stringify(body));
  emit('debrief.submitted', { id });
  return { ok: true, id };
});

app.get('/ws', { websocket: true }, (conn) => {
  clients.add(conn.socket);

  conn.socket.send(JSON.stringify({ type: 'hello', ts: Date.now(), data: { msg: 'bem-vindo à Nóia Land runtime' } }));

  conn.socket.on('message', (raw: any) => {
    try {
      const msg = JSON.parse(String(raw));
      // echo/command slot
      if (msg?.type === 'ping') conn.socket.send(JSON.stringify({ type: 'pong', ts: Date.now(), data: {} }));
    } catch {}
  });

  conn.socket.on('close', () => clients.delete(conn.socket));
});

const port = 7777;
app.listen({ port, host: '127.0.0.1' })
  .then(() => {
    console.log(`Nóia Land runtime on http://127.0.0.1:${port}`);
    console.log('TIP: POST http://127.0.0.1:7777/seed');
  })
  .catch((e) => { console.error(e); process.exit(1); });
"

# ---------- 6) Game assets/systems ----------
echo "==> Writing game (scenes/systems/assets)"

write_file "game/assets/textures.ts" "import * as Phaser from 'phaser';

export function ensureTextures(scene: Phaser.Scene) {
  // Grass tile (32)
  if (!scene.textures.exists('noiaGrass')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x1b5e20, 1); g.fillRect(0,0,32,32);
    g.fillStyle(0x2e7d32, 1); g.fillRect(0,0,16,16); g.fillRect(16,16,16,16);
    g.fillStyle(0x145214, 1); g.fillRect(4,20,6,4); g.fillRect(20,6,4,6);
    g.fillStyle(0xa1887f, 1); g.fillRect(8,8,2,2); g.fillRect(22,24,2,2);
    g.generateTexture('noiaGrass', 32, 32);
    g.destroy();
  }

  // Road tile (32)
  if (!scene.textures.exists('noiaRoad')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x8d6e63, 1); g.fillRect(0,0,32,32);
    g.fillStyle(0x7a5b52, 1); g.fillRect(0,0,16,16); g.fillRect(16,16,16,16);
    g.fillStyle(0x5d4037, 1); g.fillRect(6,10,3,2); g.fillRect(20,22,2,3); g.fillRect(14,16,2,2);
    g.generateTexture('noiaRoad', 32, 32);
    g.destroy();
  }

  // Plaza (160x140)
  if (!scene.textures.exists('noiaPlaza')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xcfd8dc, 1); g.fillRect(0,0,160,140);
    g.lineStyle(2, 0x90a4ae, 1); g.strokeRect(1,1,158,138);
    g.fillStyle(0xb0bec5, 1);
    for (let y=10; y<140; y+=16) for (let x=10; x<160; x+=16) g.fillRect(x,y,2,2);
    g.generateTexture('noiaPlaza', 160, 140);
    g.destroy();
  }

  // Sign (80x36)
  if (!scene.textures.exists('noiaSign')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xd7a86e, 1); g.fillRect(0,0,80,26);
    g.lineStyle(2, 0x8d6e63, 1); g.strokeRect(1,1,78,24);
    g.fillStyle(0x8d6e63, 1); g.fillRect(36,26,8,10);
    g.generateTexture('noiaSign', 80, 36);
    g.destroy();
  }

  // Tree (32x40)
  if (!scene.textures.exists('noiaTree')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x2e7d32, 1); g.fillRect(4,4,24,20);
    g.fillStyle(0x1b5e20, 1); g.fillRect(8,8,16,16);
    g.fillStyle(0x6d4c41, 1); g.fillRect(14,24,4,12);
    g.generateTexture('noiaTree', 32, 40);
    g.destroy();
  }

  // Player (16)
  if (!scene.textures.exists('player8')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x111111, 1); g.fillRect(0,0,16,16);
    g.fillStyle(0xf0c040, 1); g.fillRect(5,2,6,6);
    g.fillStyle(0x7b2cbf, 1); g.fillRect(6,8,4,6);
    g.fillStyle(0x000000, 1); g.fillRect(7,4,1,1);
    g.generateTexture('player8', 16, 16);
    g.destroy();
  }

  // Worker (16)
  if (!scene.textures.exists('npcWorker')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x111111, 1); g.fillRect(0,0,16,16);
    g.fillStyle(0xf0c040, 1); g.fillRect(5,3,6,6);
    g.fillStyle(0xffd000, 1); g.fillRect(4,2,8,3);
    g.fillStyle(0x00b4d8, 1); g.fillRect(6,9,4,6);
    g.fillStyle(0x000000, 1); g.fillRect(7,5,1,1);
    g.generateTexture('npcWorker', 16, 16);
    g.destroy();
  }

  // Officer (16)
  if (!scene.textures.exists('npcOfficer')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x111111, 1); g.fillRect(0,0,16,16);
    g.fillStyle(0xf0c040, 1); g.fillRect(5,3,6,6);
    g.fillStyle(0x1d4ed8, 1); g.fillRect(4,2,8,3); // cap
    g.fillStyle(0x0ea5e9, 1); g.fillRect(6,9,4,6); // uniform
    g.fillStyle(0x000000, 1); g.fillRect(7,5,1,1);
    g.generateTexture('npcOfficer', 16, 16);
    g.destroy();
  }

  // Town Hall (64)
  if (!scene.textures.exists('buildingTownHall')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x2c2c2c, 1); g.fillRect(0,16,64,48);
    g.fillStyle(0x6b0f1a, 1); g.fillRect(0,0,64,20);
    g.fillStyle(0x0a0a0a, 1); g.fillRect(28,44,8,20);
    g.fillStyle(0x3a86ff, 1); g.fillRect(10,28,10,10); g.fillRect(44,28,10,10);
    g.generateTexture('buildingTownHall', 64, 64);
    g.destroy();
  }

  // Police (64)
  if (!scene.textures.exists('buildingPolice')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x1f2937, 1); g.fillRect(0,16,64,48);
    g.fillStyle(0x111827, 1); g.fillRect(0,0,64,20);
    g.fillStyle(0x0a0a0a, 1); g.fillRect(28,44,8,20);
    g.fillStyle(0x60a5fa, 1); g.fillRect(10,28,10,10); g.fillRect(44,28,10,10);
    g.generateTexture('buildingPolice', 64, 64);
    g.destroy();
  }

  // Factory (64)
  if (!scene.textures.exists('buildingFactory')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x374151, 1); g.fillRect(0,16,64,48);
    g.fillStyle(0xf97316, 1); g.fillRect(0,0,64,20);
    g.fillStyle(0x0a0a0a, 1); g.fillRect(28,44,8,20);
    g.fillStyle(0x34d399, 1); g.fillRect(10,28,10,10); g.fillRect(44,28,10,10);
    g.generateTexture('buildingFactory', 64, 64);
    g.destroy();
  }

  // Bridge (64)
  if (!scene.textures.exists('buildingBridge')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x4b5563, 1); g.fillRect(0,16,64,48);
    g.fillStyle(0x111827, 1); g.fillRect(0,0,64,20);
    g.fillStyle(0x000000, 1); g.fillRect(8,24,48,32);
    g.generateTexture('buildingBridge', 64, 64);
    g.destroy();
  }

  // Dojo (64)
  if (!scene.textures.exists('buildingDojo')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x3f3f46, 1); g.fillRect(0,16,64,48);
    g.fillStyle(0xa78bfa, 1); g.fillRect(0,0,64,20);
    g.fillStyle(0x0a0a0a, 1); g.fillRect(28,44,8,20);
    g.fillStyle(0xfde047, 1); g.fillRect(10,28,10,10); g.fillRect(44,28,10,10);
    g.generateTexture('buildingDojo', 64, 64);
    g.destroy();
  }

  // Interior floor (16)
  if (!scene.textures.exists('floorTile')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x1c1c1c, 1); g.fillRect(0,0,16,16);
    g.fillStyle(0x2a2a2a, 1); g.fillRect(0,0,8,8); g.fillRect(8,8,8,8);
    g.generateTexture('floorTile', 16, 16);
    g.destroy();
  }
}
"

write_file "game/systems/eventBus.ts" "export type NoiaEvent = { type: string; ts: number; data: any };

type Handler = (e: NoiaEvent) => void;

export class EventBus {
  private handlers: Map<string, Set<Handler>> = new Map();

  on(type: string, fn: Handler) {
    if (!this.handlers.has(type)) this.handlers.set(type, new Set());
    this.handlers.get(type)!.add(fn);
    return () => this.handlers.get(type)!.delete(fn);
  }

  emit(type: string, data: any) {
    const e: NoiaEvent = { type, ts: Date.now(), data };
    const hs = this.handlers.get(type);
    if (hs) for (const fn of hs) fn(e);
    const anyHs = this.handlers.get('*');
    if (anyHs) for (const fn of anyHs) fn(e);
  }
}
"

write_file "game/systems/taskClient.ts" "export type Task = {
  id: string;
  title: string;
  description: string;
  status: string;
  progress: number;
  ownerAgentId?: string | null;
};

export class RuntimeClient {
  base = 'http://127.0.0.1:7777';
  ws?: WebSocket;
  onEvent?: (msg: any) => void;

  async seed() {
    await fetch(this.base + '/seed', { method: 'POST' });
  }

  async createTask(title: string, description: string, ownerAgentId?: string) {
    const res = await fetch(this.base + '/tasks/create', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title, description, ownerAgentId }),
    });
    return res.json();
  }

  async runFake(taskId: string) {
    const res = await fetch(this.base + '/tasks/run_fake', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ taskId }),
    });
    return res.json();
  }

  connectWS() {
    if (this.ws) return;
    this.ws = new WebSocket('ws://127.0.0.1:7777/ws');
    this.ws.onmessage = (ev) => {
      try { this.onEvent?.(JSON.parse(String(ev.data))); } catch {}
    };
    this.ws.onclose = () => { this.ws = undefined; };
  }
}
"

write_file "game/systems/npcSystem.ts" "import * as Phaser from 'phaser';

export type RoutePoint = { x: number; y: number };
export type NPCState = 'idle' | 'working' | 'patrolling';

export class RoutedNPC {
  sprite: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  label: Phaser.GameObjects.Text;
  route: RoutePoint[];
  routeIndex = 0;
  state: NPCState = 'patrolling';
  nextWorkAt = 0;
  workUntil = 0;

  constructor(params: {
    scene: Phaser.Scene;
    x: number; y: number;
    texture: string;
    name: string;
    route: RoutePoint[];
  }) {
    const { scene, x, y, texture, name, route } = params;
    this.sprite = scene.physics.add.sprite(x, y, texture);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setDepth(6);
    this.label = scene.add.text(x - 22, y - 28, name, {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#ffffff',
    }).setDepth(50);
    this.route = route;
    this.nextWorkAt = scene.time.now + 2000;
  }

  tick(scene: Phaser.Scene) {
    const now = scene.time.now;
    this.label.setPosition(this.sprite.x - 22, this.sprite.y - 28);

    if (this.state === 'working') {
      this.sprite.setVelocity(0);
      this.sprite.x += Math.sin(now / 40) * 0.3;
      if (now >= this.workUntil) {
        this.state = 'patrolling';
        this.sprite.setTint(0xffffff);
        this.nextWorkAt = now + 4000;
      }
      return;
    }

    if (now >= this.nextWorkAt) {
      this.state = 'working';
      this.sprite.setTint(0xff4d6d);
      this.workUntil = now + 1800;
      return;
    }

    const t = this.route[this.routeIndex];
    const dx = t.x - this.sprite.x;
    const dy = t.y - this.sprite.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const speed = 80;

    if (dist < 6) {
      this.routeIndex = (this.routeIndex + 1) % this.route.length;
      this.sprite.setVelocity(0);
    } else {
      this.sprite.setVelocity((dx / dist) * speed, (dy / dist) * speed);
    }
  }
}
"

write_file "game/systems/uiSystem.ts" "import * as Phaser from 'phaser';

export class HUDPanel {
  visible = false;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Rectangle;
  title: Phaser.GameObjects.Text;
  lines: Phaser.GameObjects.Text[] = [];

  constructor(scene: Phaser.Scene) {
    this.bg = scene.add.rectangle(400, 300, 720, 520, 0x000000, 0.75).setDepth(200);
    this.title = scene.add.text(80, 60, 'Nóia HUD', {
      fontFamily: 'monospace',
      fontSize: '18px',
      color: '#ffffff',
    }).setDepth(201);

    this.container = scene.add.container(0, 0, [this.bg, this.title]).setDepth(200);
    this.container.setVisible(false);

    for (let i = 0; i < 14; i++) {
      const t = scene.add.text(80, 100 + i * 26, '', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#d1d5db',
      }).setDepth(201);
      this.lines.push(t);
      this.container.add(t);
    }
  }

  setLines(lines: string[]) {
    for (let i = 0; i < this.lines.length; i++) {
      this.lines[i].setText(lines[i] ?? '');
    }
  }

  toggle() {
    this.visible = !this.visible;
    this.container.setVisible(this.visible);
  }

  hide() {
    this.visible = false;
    this.container.setVisible(false);
  }
}
"

# ---------- 7) Scenes ----------
write_file "game/scenes/Overworld.ts" "import * as Phaser from 'phaser';
import { ensureTextures } from '../assets/textures';
import { RoutedNPC } from '../systems/npcSystem';
import { HUDPanel } from '../systems/uiSystem';
import { RuntimeClient } from '../systems/taskClient';

export class OverworldScene extends Phaser.Scene {
  player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  enterKey!: Phaser.Input.Keyboard.Key;
  tabKey!: Phaser.Input.Keyboard.Key;

  hintText!: Phaser.GameObjects.Text;

  // Doors
  doorTownHall!: Phaser.GameObjects.Zone;
  doorPolice!: Phaser.GameObjects.Zone;
  doorFactory!: Phaser.GameObjects.Zone;
  doorDojo!: Phaser.GameObjects.Zone;
  doorBridge!: Phaser.GameObjects.Zone;

  // NPCs
  ze!: RoutedNPC;
  officer!: RoutedNPC;

  // HUD + runtime
  hud!: HUDPanel;
  client = new RuntimeClient();
  eventLog: string[] = [];

  constructor() {
    super('Overworld');
  }

  create() {
    ensureTextures(this);

    // base grass
    this.add.tileSprite(0, 0, 800, 600, 'noiaGrass').setOrigin(0);

    // roads cross
    this.add.tileSprite(0, 280, 800, 64, 'noiaRoad').setOrigin(0);
    this.add.tileSprite(368, 0, 64, 600, 'noiaRoad').setOrigin(0);

    // plaza center
    this.add.image(400, 210, 'noiaPlaza').setDepth(1);

    // sign
    this.add.image(120, 120, 'noiaSign').setDepth(5);
    this.add.text(88, 112, 'Nóia Land', { fontFamily: 'monospace', fontSize: '10px', color: '#000000' }).setDepth(6);

    // trees
    this.add.image(220, 420, 'noiaTree').setDepth(2);
    this.add.image(680, 140, 'noiaTree').setDepth(2);

    // Buildings
    const town = this.add.image(400, 180, 'buildingTownHall').setDepth(4);
    const police = this.add.image(640, 160, 'buildingPolice').setDepth(4);
    const factory = this.add.image(640, 420, 'buildingFactory').setDepth(4);
    const dojo = this.add.image(160, 420, 'buildingDojo').setDepth(4);
    const bridge = this.add.image(160, 160, 'buildingBridge').setDepth(4);

    // doors zones
    this.doorTownHall = this.add.zone(400, 235, 40, 20);
    this.doorPolice = this.add.zone(640, 215, 40, 20);
    this.doorFactory = this.add.zone(640, 475, 40, 20);
    this.doorDojo = this.add.zone(160, 475, 40, 20);
    this.doorBridge = this.add.zone(160, 215, 40, 20);

    this.physics.add.existing(this.doorTownHall, true);
    this.physics.add.existing(this.doorPolice, true);
    this.physics.add.existing(this.doorFactory, true);
    this.physics.add.existing(this.doorDojo, true);
    this.physics.add.existing(this.doorBridge, true);

    // player
    this.player = this.physics.add.sprite(120, 320, 'player8');
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(10);

    // overlap all doors
    this.physics.add.overlap(this.player, this.doorTownHall);
    this.physics.add.overlap(this.player, this.doorPolice);
    this.physics.add.overlap(this.player, this.doorFactory);
    this.physics.add.overlap(this.player, this.doorDojo);
    this.physics.add.overlap(this.player, this.doorBridge);

    // controls
    this.cursors = this.input.keyboard.createCursorKeys();
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.tabKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TAB);

    // hint
    this.hintText = this.add.text(16, 16, '', { fontFamily: 'monospace', fontSize: '14px', color: '#ffffff' })
      .setScrollFactor(0).setDepth(200);

    // HUD
    this.hud = new HUDPanel(this);

    // runtime WS
    this.client.connectWS();
    this.client.onEvent = (msg) => {
      const line = `[${new Date(msg.ts).toLocaleTimeString()}] ${msg.type} ${msg.data?.progress ?? ''}`.trim();
      this.eventLog.unshift(line);
      this.eventLog = this.eventLog.slice(0, 12);
      if (msg.type === 'task.checkpoint') {
        this.addToast(\`Checkpoint: \${msg.data.progress}% — segura o chapéu, Nóia Master\`);
      }
    };

    // NPCs
    this.ze = new RoutedNPC({
      scene: this,
      x: 520, y: 360,
      texture: 'npcWorker',
      name: 'Zé Pipeline',
      route: [
        { x: 520, y: 360 }, { x: 700, y: 360 }, { x: 700, y: 520 }, { x: 520, y: 520 },
      ],
    });

    this.officer = new RoutedNPC({
      scene: this,
      x: 600, y: 240,
      texture: 'npcOfficer',
      name: 'Capitã Zero Trust',
      route: [
        { x: 600, y: 240 }, { x: 740, y: 240 }, { x: 740, y: 320 }, { x: 600, y: 320 },
      ],
    });

    this.physics.world.setBounds(0, 0, 800, 600);

    // seed runtime on first load (best effort)
    fetch('http://127.0.0.1:7777/seed', { method: 'POST' }).catch(() => {
      this.addToast('Runtime offline. Liga com npm run runtime:dev (ou dev:all).');
    });
  }

  private addToast(text: string) {
    const t = this.add.text(16, 46, text, {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#f9fafb',
      backgroundColor: 'rgba(0,0,0,0.6)',
      padding: { left: 8, right: 8, top: 6, bottom: 6 },
    }).setDepth(999);

    this.time.delayedCall(2400, () => t.destroy());
  }

  update() {
    // movement
    const speed = 180;
    this.player.setVelocity(0);
    if (this.cursors.left?.isDown) this.player.setVelocityX(-speed);
    else if (this.cursors.right?.isDown) this.player.setVelocityX(speed);
    if (this.cursors.up?.isDown) this.player.setVelocityY(-speed);
    else if (this.cursors.down?.isDown) this.player.setVelocityY(speed);

    // HUD toggle
    if (Phaser.Input.Keyboard.JustDown(this.tabKey)) {
      this.hud.toggle();
    }

    // door logic + hint
    const door = this.getNearbyDoor();
    if (door) {
      this.hintText.setText(\`ENTER: entrar em \${door.name} | TAB: HUD\`);
      if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
        this.scene.start(door.sceneKey);
        this.hud.hide();
      }
    } else {
      this.hintText.setText('TAB: HUD');
    }

    // tick NPCs
    this.ze.tick(this);
    this.officer.tick(this);

    // update HUD contents
    if (this.hud.visible) {
      const lines = [
        '== Cidade (v1) ==',
        'Nóinha: idle (prefeitura) | Voz: slot',
        'Zé Pipeline: rota + checkpoints (obra)',
        'Capitã Zero Trust: patrulha + gates',
        '',
        '== Atalhos ==',
        'ENTER: entrar (se perto de porta)',
        'TAB: HUD',
        '',
        '== Eventos (runtime) ==',
        ...this.eventLog,
        '',
        '== Ação rápida ==',
        'Crie uma task no runtime:',
        'curl -X POST http://127.0.0.1:7777/tasks/create -H \"content-type: application/json\" -d \"{\\\"title\\\":\\\"Brado: atualizar grafo\\\",\\\"description\\\":\\\"ingest 2018+\\\"}\"',
      ];
      this.hud.setLines(lines);
    }
  }

  private getNearbyDoor(): null | { name: string; sceneKey: string } {
    const b = this.player.getBounds();
    const doors = [
      { zone: this.doorTownHall as any, name: 'Prefeitura', sceneKey: 'InteriorTownHall' },
      { zone: this.doorPolice as any, name: 'Delegacia', sceneKey: 'InteriorPolice' },
      { zone: this.doorFactory as any, name: 'Fábrica', sceneKey: 'InteriorFactory' },
      { zone: this.doorDojo as any, name: 'Dojo', sceneKey: 'InteriorDojo' },
      { zone: this.doorBridge as any, name: 'Ponte dos Noiados', sceneKey: 'InteriorBridge' },
    ];

    for (const d of doors) {
      if (Phaser.Geom.Intersects.RectangleToRectangle(b, d.zone.getBounds())) return { name: d.name, sceneKey: d.sceneKey };
    }
    return null;
  }
}
"

write_file "game/scenes/InteriorBase.ts" "import * as Phaser from 'phaser';
import { ensureTextures } from '../assets/textures';

export class InteriorBase extends Phaser.Scene {
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  escKey!: Phaser.Input.Keyboard.Key;
  player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;

  title = 'Interior';
  subtitle = 'ESC pra sair';

  constructor(key: string) {
    super(key);
  }

  create() {
    ensureTextures(this);
    this.add.rectangle(400, 300, 800, 600, 0x111111);
    this.add.tileSprite(0, 0, 800, 600, 'floorTile').setOrigin(0).setAlpha(0.85);

    this.add.text(16, 16, `${this.title}\\n${this.subtitle}`, {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#ffffff',
    }).setDepth(50);

    this.player = this.physics.add.sprite(400, 450, 'player8');
    this.player.setCollideWorldBounds(true);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

    this.physics.world.setBounds(0, 0, 800, 600);
  }

  update() {
    const speed = 180;
    this.player.setVelocity(0);
    if (this.cursors.left?.isDown) this.player.setVelocityX(-speed);
    else if (this.cursors.right?.isDown) this.player.setVelocityX(speed);
    if (this.cursors.up?.isDown) this.player.setVelocityY(-speed);
    else if (this.cursors.down?.isDown) this.player.setVelocityY(speed);

    if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
      this.scene.start('Overworld');
    }
  }
}
"

write_file "game/scenes/InteriorTownHall.ts" "import { InteriorBase } from './InteriorBase';

export class InteriorTownHall extends InteriorBase {
  constructor() {
    super('InteriorTownHall');
    this.title = 'Prefeitura — Nóinha (Oráculo)';
    this.subtitle = 'ESC pra sair | aqui vai o chat/voice slot';
  }
}
"

write_file "game/scenes/InteriorPolice.ts" "import { InteriorBase } from './InteriorBase';

export class InteriorPolice extends InteriorBase {
  constructor() {
    super('InteriorPolice');
    this.title = 'Delegacia — Zero Trust';
    this.subtitle = 'ESC pra sair | gates, policies, auditoria';
  }
}
"

write_file "game/scenes/InteriorFactory.ts" "import { InteriorBase } from './InteriorBase';

export class InteriorFactory extends InteriorBase {
  constructor() {
    super('InteriorFactory');
    this.title = 'Fábrica — Bays (FE/BE/DB/QA)';
    this.subtitle = 'ESC pra sair | esteiras de tasks e artifacts';
  }
}
"

write_file "game/scenes/InteriorDojo.ts" "import { InteriorBase } from './InteriorBase';

export class InteriorDojo extends InteriorBase {
  constructor() {
    super('InteriorDojo');
    this.title = 'Dojo — Skills';
    this.subtitle = 'ESC pra sair | treino e upgrades';
  }
}
"

write_file "game/scenes/InteriorBridge.ts" "import { InteriorBase } from './InteriorBase';

export class InteriorBridge extends InteriorBase {
  constructor() {
    super('InteriorBridge');
    this.title = 'Ponte dos Noiados — Burners';
    this.subtitle = 'ESC pra sair | sandbox + night shift';
  }
}
"

# index export
write_file "game/index.ts" "export { OverworldScene } from './scenes/Overworld';
export { InteriorTownHall } from './scenes/InteriorTownHall';
export { InteriorPolice } from './scenes/InteriorPolice';
export { InteriorFactory } from './scenes/InteriorFactory';
export { InteriorDojo } from './scenes/InteriorDojo';
export { InteriorBridge } from './scenes/InteriorBridge';
"

# ---------- 8) Update app/page.tsx (Phaser dynamic import, multi scenes) ----------
echo "==> Updating app/page.tsx (client-only Phaser)"

# ensure app/ exists
mkdir -p app

write_file "app/page.tsx" "\"use client\";

import { useEffect, useRef } from \"react\";

export default function Home() {
  const gameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let game: any = null;

    (async () => {
      const PhaserMod = await import(\"phaser\");
      const Scenes = await import(\"../game/index\");

      if (!gameRef.current) return;

      game = new PhaserMod.Game({
        type: PhaserMod.AUTO,
        width: 800,
        height: 600,
        parent: gameRef.current,
        physics: {
          default: \"arcade\",
          arcade: { debug: false },
        },
        scene: [
          Scenes.OverworldScene,
          Scenes.InteriorTownHall,
          Scenes.InteriorPolice,
          Scenes.InteriorFactory,
          Scenes.InteriorDojo,
          Scenes.InteriorBridge,
        ],
      });
    })();

    return () => {
      if (game) game.destroy(true);
    };
  }, []);

  return (
    <div className=\"flex items-center justify-center min-h-screen bg-black\">
      <div ref={gameRef} />
    </div>
  );
}
"

# ---------- 9) Scripts ----------
echo "==> Writing scripts"

write_file "scripts/dev.sh" "#!/usr/bin/env bash
set -euo pipefail
npm run dev:all
"
chmod +x scripts/dev.sh

write_file "scripts/reset_db.sh" "#!/usr/bin/env bash
set -euo pipefail
rm -f runtime/db/world.db
echo \"DB removed. It will be recreated on runtime start.\"
"
chmod +x scripts/reset_db.sh

# ---------- 10) Patch package.json scripts (via node) ----------
echo "==> Updating package.json scripts"
node - <<'NODE'
const fs = require('fs');
const path = require('path');
const p = path.join(process.cwd(), 'package.json');
const pkg = JSON.parse(fs.readFileSync(p, 'utf-8'));

pkg.scripts = pkg.scripts || {};
pkg.scripts["runtime:dev"] = "tsx runtime/server.ts";
pkg.scripts["dev:web"] = pkg.scripts["dev"] || "next dev";
pkg.scripts["dev:all"] = "concurrently -n WEB,RUNTIME -c auto \"npm run dev:web\" \"npm run runtime:dev\"";

fs.writeFileSync(p, JSON.stringify(pkg, null, 2));
console.log("package.json scripts updated:", Object.keys(pkg.scripts).filter(k=>k.startsWith('dev')||k.startsWith('runtime')));
NODE

echo ""
echo "========================================"
echo "✅ Nóia Land v1 installed."
echo ""
echo "Run:"
echo "  npm run dev:all"
echo ""
echo "Runtime endpoints:"
echo "  http://127.0.0.1:7777/health"
echo "  POST http://127.0.0.1:7777/seed"
echo "  POST http://127.0.0.1:7777/tasks/create"
echo "  POST http://127.0.0.1:7777/tasks/run_fake"
echo ""
echo "In-game:"
echo "  Arrow keys: move"
echo "  ENTER: enter building"
echo "  ESC: exit interior"
echo "  TAB: HUD"
echo "========================================"
