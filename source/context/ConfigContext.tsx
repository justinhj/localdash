import React, { createContext, useContext, useEffect, useState } from 'react';
import fs from 'fs';
import path from 'path';
import { LayoutConfig } from '../types/index.js';

const CONFIG_PATH = path.resolve(process.cwd(), 'localdash.json');

interface ConfigContextType {
  config: LayoutConfig | null;
  loading: boolean;
  error: string | null;
}

const ConfigContext = createContext<ConfigContextType>({
  config: null,
  loading: true,
  error: null,
});

export const useConfig = () => useContext(ConfigContext);

export const ConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<LayoutConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConfig = () => {
    try {
      if (!fs.existsSync(CONFIG_PATH)) {
        throw new Error(`Config file not found at ${CONFIG_PATH}`);
      }
      const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      setConfig(parsed);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
    
    // Simple polling for config changes or use fs.watch
    // fs.watch can be flaky on some systems, but let's try it for hot-reload
    const watcher = fs.watch(CONFIG_PATH, (eventType) => {
      if (eventType === 'change') {
        loadConfig();
      }
    });

    return () => {
      watcher.close();
    };
  }, []);

  return (
    <ConfigContext.Provider value={{ config, loading, error }}>
      {children}
    </ConfigContext.Provider>
  );
};
