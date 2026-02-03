import React from 'react';
import {Text, Box} from 'ink';
import { ConfigProvider, useConfig } from './context/ConfigContext.js';

const Dashboard = () => {
  const { config, loading, error } = useConfig();

  if (loading) return <Text>Loading config...</Text>;
  if (error) return <Text color="red">Error: {error}</Text>;

  return (
    <Box flexDirection="column">
      <Text color="green">Config Loaded!</Text>
      <Text>Services: {config?.services?.length || 0}</Text>
      <Text>{JSON.stringify(config, null, 2)}</Text>
    </Box>
  );
};

export default function App() {
	return (
    <ConfigProvider>
      <Dashboard />
    </ConfigProvider>
	);
}
