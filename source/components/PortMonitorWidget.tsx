import React from 'react';
import { Text } from 'ink';

interface Props {
  data: any;
}

export const PortMonitorWidget: React.FC<Props> = ({ data }) => {
  const { portOpen, port } = data.metrics || {};
  
  return (
    <Text>
      Port {port}: {portOpen ? <Text color="green">● Listening</Text> : <Text color="red">● Closed</Text>}
    </Text>
  );
};
