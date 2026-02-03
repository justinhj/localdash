import EventEmitter from 'events';
import { ModuleData } from '../types/index.js';

export abstract class BaseModule<TConfig = any> extends EventEmitter {
  public id: string;
  public config: TConfig;
  public data: ModuleData;
  protected pollInterval: number = 2000;
  private timer: NodeJS.Timeout | null = null;

  constructor(id: string, config: TConfig) {
    super();
    this.id = id;
    this.config = config;
    this.data = {
      status: 'offline',
      metrics: {},
      lastUpdated: Date.now(),
    };
  }

  abstract probe(): Promise<Record<string, any>>;

  public start() {
    this.poll();
    this.timer = setInterval(() => this.poll(), this.pollInterval);
  }

  public stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private async poll() {
    try {
      const metrics = await this.probe();
      this.updateData({
        status: 'connected',
        metrics,
        error: undefined,
      });
    } catch (error: any) {
      this.updateData({
        status: 'error',
        metrics: this.data.metrics, // Keep last known metrics if useful
        error: error.message || 'Unknown error',
      });
    }
  }

  protected updateData(newData: Partial<ModuleData>) {
    this.data = {
      ...this.data,
      ...newData,
      lastUpdated: Date.now(),
    };
    this.emit('update', this.data);
  }
}
