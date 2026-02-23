export type Task = {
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

