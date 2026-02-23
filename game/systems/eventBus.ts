export type NoiaEvent = { type: string; ts: number; data: any };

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

