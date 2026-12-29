import React from 'react';
import { CellContext } from '@tanstack/react-table';
import { FullConnectorInfo } from 'generated-sources';

import { FitColumn, PluginName } from './TopicsCell.styled';

export const getShortClassName = (className = '') =>
  className.split('.').pop() ?? '';

const PluginCell = ({ row }: CellContext<FullConnectorInfo, string>) => {
  const { connectorClass } = row.original;
  return (
    <FitColumn>
      <PluginName title={connectorClass}>
        {getShortClassName(connectorClass)}
      </PluginName>
    </FitColumn>
  );
};

export default PluginCell;
