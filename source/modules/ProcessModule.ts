import { BaseModule } from './BaseModule.js';
// @ts-ignore
import psList from 'ps-list';
// @ts-ignore
import isPortReachable from 'is-port-reachable';

interface ProcessConfig {
  bin: string;
  port?: number;
}

export class ProcessModule extends BaseModule<ProcessConfig> {
  async probe(): Promise<Record<string, any>> {
    const processes = await psList();
    // Simple matching by binary name (this is a heuristic)
    // In a real app we might want more specific matching
    const match = processes.find((p: any) => p.name === this.config.bin || p.cmd?.includes(this.config.bin));

    let portStatus = false;
    if (this.config.port) {
      portStatus = await isPortReachable(this.config.port, { host: 'localhost' });
    }

    if (!match && !portStatus) {
      throw new Error(`Process ${this.config.bin} not found and port ${this.config.port} unreachable`);
    }

    return {
      pid: match?.pid || null,
      cpu: match?.cpu || 0,
      memory: match?.memory || 0, // Note: ps-list might return different memory keys depending on OS
      portOpen: portStatus,
    };
  }
}
