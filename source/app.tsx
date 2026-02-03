import React, { useEffect } from 'react';
import { Text, Box, useInput, useApp } from 'ink';
import { ConfigProvider, useConfig } from './context/ConfigContext.js';
import { useModule } from './hooks/useModule.js';
import { PortMonitorWidget } from './components/PortMonitorWidget.js';

const WIDGET_REGISTRY: Record<string, React.FC<any>> = {
  'port_monitor': PortMonitorWidget,
};

const ServiceBox = ({ service }: { service: any }) => {
  const data = useModule(service.type, service.id, service);
  
  // Validate widgets for this service type
  if (service.type === 'custom') {
     // Custom validation logic if needed
  }

  return (
    <Box flexDirection="column" borderStyle="single" padding={1} marginBottom={1} borderColor={data.status === 'connected' ? 'green' : 'gray'}>
      <Text bold>{service.id} [{service.type}]</Text>
      <Box flexDirection="column" marginTop={1}>
        {data.status === 'error' ? (
           <Text color="red">Error: {data.error}</Text>
        ) : (
           service.widgets?.map((widget: any, idx: number) => {
             const WidgetComponent = WIDGET_REGISTRY[widget.type];
             if (!WidgetComponent) return <Text key={idx} color="yellow">Unknown widget: {widget.type}</Text>;
             return <WidgetComponent key={idx} data={data} />;
           })
        )}
      </Box>
      <Text color="gray" dimColor>Last updated: {new Date(data.lastUpdated).toLocaleTimeString()}</Text>
    </Box>
  );
};

const Dashboard = () => {
  const { config, loading, error } = useConfig();
  const { exit } = useApp();

  useInput(() => {
    exit();
  });

  useEffect(() => {
    if (!loading && (error || !config)) {
      // Allow the error to be rendered for a moment or just exit?
      // User asked to "fail on load", usually implies showing the error.
      // We will show it in the render.
    }
  }, [loading, error, config]);

  if (loading) return <Text>Loading configuration...</Text>;
  
  if (error || !config) {
    return (
      <Box flexDirection="column">
        <Text color="red" bold>Configuration Error:</Text>
        <Text>{error || "Config file is empty or invalid."}</Text>
        <Text dimColor>Press any key to exit.</Text>
      </Box>
    );
  }

  return (
    <Box flexDirection="column">
      <Text bold underline>localdash</Text>
      <Text dimColor>Press any key to exit.</Text>
      <Box flexDirection="column" marginTop={1}>
        {config.services?.map((service: any) => (
          <ServiceBox key={service.id} service={service} />
        ))}
      </Box>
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
