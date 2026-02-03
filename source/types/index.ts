export interface ServiceConfig {
  id: string;
  type: string;
  [key: string]: any;
}

export interface WidgetConfig {
  type: string;
  field: string;
  label?: string;
}

export interface InstanceConfig {
  id: string;
  module: string;
  services?: string[];
  widgets: WidgetConfig[];
  [key: string]: any;
}

export interface LayoutConfig {
  layout?: 'grid' | 'vertical' | 'horizontal';
  columns?: number;
  services?: ServiceConfig[]; // Legacy support or direct service definition
  instances?: InstanceConfig[]; // New structure support
}

export interface ModuleData {
  status: 'connected' | 'connecting' | 'error' | 'offline';
  error?: string;
  metrics: Record<string, any>;
  lastUpdated: number;
}

export interface Module<TConfig = any> {
  id: string;
  config: TConfig;
  data: ModuleData;
  start(): void;
  stop(): void;
}
