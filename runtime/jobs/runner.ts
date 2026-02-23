import { nanoid } from 'nanoid';
import { db } from '../db/db';

export type JobContext = {
  emit: (type: string, data: any) => void;
  upsertTaskProgress: (taskId: string, progress: number, status?: string) => void;
};

export async function runFakeProgressJob(taskId: string, ctx: JobContext) {
  // Simula um job longo (ex.: "Brado ingest" / "audit")
  const steps = [10, 25, 40, 55, 70, 80, 90, 100];

  for (const p of steps) {
    await new Promise(r => setTimeout(r, 700));
    ctx.upsertTaskProgress(taskId, p, p === 100 ? 'done' : (p === 25 || p === 55 || p === 80 ? 'checkpoint' : 'running'));
    ctx.emit(p === 25 || p === 55 || p === 80 ? 'task.checkpoint' : 'task.progress', { taskId, progress: p });
  }
}

