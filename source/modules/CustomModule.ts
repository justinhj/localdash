import { BaseModule } from './BaseModule.js';
// @ts-ignore
import isPortReachable from 'is-port-reachable';

interface CustomConfig {
  bin?: string;
  port?: number;
  widgets?: any[];
}

export class CustomModule extends BaseModule<CustomConfig> {
  async probe(): Promise<Record<string, any>> {
    let portOpen = false;
    
    if (this.config.port) {
      portOpen = await isPortReachable(this.config.port, { host: 'localhost' });
    }

    return {
      portOpen,
      port: this.config.port
    };
  }
}
