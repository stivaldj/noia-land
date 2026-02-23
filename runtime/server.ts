import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import { nanoid } from 'nanoid';
import { initDb, db } from './db/db';
import { runFakeProgressJob } from './jobs/runner';
// @ts-ignore
import { WebSocket } from 'ws';

type EventMsg = { type: string; ts: number; data: any };

initDb();

const app = Fastify({ logger: false });
app.register(websocket);

const clients = new Set<any>();
let bridgeWs: WebSocket | null = null;

function emit(type: string, data: any) {
  const msg: EventMsg = { type, ts: Date.now(), data };
  const id = nanoid();
  db.prepare('INSERT INTO events (id, ts, type, data) VALUES (?, ?, ?, ?)').run(id, msg.ts, msg.type, JSON.stringify(msg.data));

  const payload = JSON.stringify(msg);
  for (const c of clients) {
    try { c.send(payload); } catch { }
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
    .run(id, title, description, 'queued', 0, ownerAgentId, now, now, JSON.stringify({ checkpoints: [25, 55, 80, 100] }));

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

app.post('/commands/dispatch', async (req: any) => {
  const body = req.body ?? {};
  if (bridgeWs && bridgeWs.readyState === WebSocket.OPEN) {
    const payload = {
      action: body.action || 'unknown',
      params: body.params || {},
      source: 'noia-land-ui'
    };
    console.log(`[NoiaRuntime] Dispatching UI command: ${payload.action}`);
    bridgeWs.send(JSON.stringify({ type: 'dispatch_to_bridge', ...payload }));

    // Also push to the bridge via REST if socket is just for downstream
    await fetch('http://localhost:4000/command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(e => console.error('[NoiaRuntime] REST Relay failed:', e.message));

    return { ok: true };
  }
  return { ok: false, error: 'Bridge not connected' };
});

app.get('/ws', { websocket: true }, (conn) => {
  clients.add(conn.socket);

  conn.socket.send(JSON.stringify({ type: 'hello', ts: Date.now(), data: { msg: 'bem-vindo à Nóia Land runtime' } }));

  conn.socket.on('message', (raw: any) => {
    try {
      const msg = JSON.parse(String(raw));
      // echo/command slot
      if (msg?.type === 'ping') conn.socket.send(JSON.stringify({ type: 'pong', ts: Date.now(), data: {} }));
    } catch { }
  });

  conn.socket.on('close', () => clients.delete(conn.socket));
});

// Bridge Integration
function connectToBridge() {
  const bridgeUrl = 'ws://localhost:4000/ws';
  const ws = new WebSocket(bridgeUrl);
  bridgeWs = ws;

  ws.on('open', () => {
    console.log('[NoiaRuntime] Connected to Mission Control Bridge');
  });

  ws.on('message', (data: any) => {
    try {
      const event = JSON.parse(data.toString());
      console.log(`[NoiaRuntime] Received from Bridge: ${event.type}`);

      // Map Dev-Enterprise events to Noia-Land visual events
      if (event.type === 'job.started') {
        const jobId = event.data.jobId;
        // Create an automated task in Noia-Land to represent the Dev-Enterprise job
        const taskId = `bridge-${jobId}`;
        const title = `Dev-Enterprise Job: ${event.data.procedureId}`;

        // Upsert to DB
        const now = Date.now();
        const existing = db.prepare('SELECT id FROM tasks WHERE id = ?').get(taskId);
        if (!existing) {
          db.prepare('INSERT INTO tasks (id, title, description, status, progress, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)')
            .run(taskId, title, 'Sync from Mission Control Bridge', 'running', 0, now, now);

          emit('task.created', { taskId, title });
        } else {
          db.prepare('UPDATE tasks SET status = ?, updatedAt = ? WHERE id = ?')
            .run('running', now, taskId);
          emit('task.assigned', { taskId, runner: 'dev-enterprise' });
        }
      }

      // Forward everything to game clients for generic visual reactions
      emit('external.event', event);
    } catch (err) {
      console.error('[NoiaRuntime] Error parsing bridge event:', err);
    }
  });

  ws.on('error', (err: any) => {
    console.warn('[NoiaRuntime] Bridge connection error:', err.message);
  });

  ws.on('close', () => {
    console.log('[NoiaRuntime] Bridge connection closed. Retrying in 5s...');
    setTimeout(connectToBridge, 5000);
  });
}

connectToBridge();

const port = 7777;
app.listen({ port, host: '127.0.0.1' })
  .then(() => {
    console.log();
    console.log('TIP: POST http://127.0.0.1:7777/seed');
  })
  .catch((e) => { console.error(e); process.exit(1); });

