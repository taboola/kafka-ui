import React from 'react';
import { CellContext } from '@tanstack/react-table';
import { FullConnectorInfo } from 'generated-sources';
import { Link, useParams } from 'react-router-dom';
import { clusterConsumerGroupDetailsPath } from 'lib/paths';
import { MultiLineChipTag } from 'components/common/Tag/Tag.styled';

import { FitColumn } from './TopicsCell.styled';

const ConsumerGroupCell = ({ row }: CellContext<FullConnectorInfo, string>) => {
  const { consumer } = row.original;
  const { clusterName } = useParams<{ clusterName: string }>();

  if (!consumer || !clusterName) {
    return <span>-</span>;
  }

  const toConsumerGroupDetails = clusterConsumerGroupDetailsPath(
    clusterName,
    consumer
  );

  return (
    <FitColumn>
      <MultiLineChipTag color="gray" title={consumer}>
        <Link to={toConsumerGroupDetails}>{consumer}</Link>
      </MultiLineChipTag>
    </FitColumn>
  );
};

export default ConsumerGroupCell;
