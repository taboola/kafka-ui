import React from 'react';
import { CellContext } from '@tanstack/react-table';
import { FullConnectorInfo } from 'generated-sources';

export const getShortClassName = (className = '') =>
  className.split('.').pop() ?? '';

const PluginCell = ({ row }: CellContext<FullConnectorInfo, string>) => {
  const { connectorClass } = row.original;
  return (
    <span title={connectorClass}>{getShortClassName(connectorClass)}</span>
  );
};

export default PluginCell;
