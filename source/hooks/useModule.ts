import { useState, useEffect, useRef } from 'react';
import { Module, ModuleData } from '../types/index.js';
import { CustomModule } from '../modules/CustomModule.js';
// Import other modules as needed

const MODULE_REGISTRY: Record<string, any> = {
  'custom': CustomModule,
  // 'postgres': PostgresModule,
};

export function useModule(type: string, id: string, config: any) {
  const [data, setData] = useState<ModuleData>({
    status: 'connecting',
    metrics: {},
    lastUpdated: 0
  });

  const moduleRef = useRef<Module | null>(null);

  useEffect(() => {
    const ModuleClass = MODULE_REGISTRY[type];
    if (!ModuleClass) {
      setData(d => ({ ...d, status: 'error', error: `Unknown module type: ${type}` }));
      return;
    }

    const instance = new ModuleClass(id, config);
    moduleRef.current = instance;

    const handleUpdate = (newData: ModuleData) => {
      setData(newData);
    };

    instance.on('update', handleUpdate);
    instance.start();

    return () => {
      instance.stop();
      instance.off('update', handleUpdate);
      moduleRef.current = null;
    };
  }, [type, id, JSON.stringify(config)]); // Re-create if config changes

  return data;
}
