import React from 'react';
import { Link } from 'react-router-dom';
import { FullConnectorInfo } from 'generated-sources';
import { CellContext } from '@tanstack/react-table';
import { Button } from 'components/common/Button/Button';
import { MultiLineTag } from 'components/common/Tag/Tag.styled';
import { ClusterNameRoute, clusterTopicPath } from 'lib/paths';
import useAppParams from 'lib/hooks/useAppParams';

import * as S from './TopicsCell.styled';

// Topics that match the column filter come first, so the closed cell shows why the row is here.
export const sortTopics = (topics: string[] = [], filter: string[] = []) =>
  [...topics].sort(
    (a, b) =>
      Number(filter.includes(b)) - Number(filter.includes(a)) ||
      a.localeCompare(b)
  );

const TopicsCell: React.FC<CellContext<FullConnectorInfo, unknown>> = ({
  row,
  column,
}) => {
  const { topics = [] } = row.original;
  const { clusterName } = useAppParams<ClusterNameRoute>();
  const [isExpanded, setIsExpanded] = React.useState(false);

  const sorted = sortTopics(topics, column.getFilterValue() as string[]);
  const moreCount = topics.length - 1;

  const renderTopic = (t: string) => (
    <MultiLineTag key={t} color="green" title={t}>
      <Link to={clusterTopicPath(clusterName, t)}>{t}</Link>
    </MultiLineTag>
  );

  return (
    <S.TagsWrapper $isExpanded={isExpanded}>
      {/* The button stays next to the first topic: same place to open and to close. */}
      <S.FirstLine>
        {sorted.slice(0, 1).map(renderTopic)}
        {moreCount > 0 && (
          <Button
            buttonType={isExpanded ? 'secondary' : 'text'}
            buttonSize="S"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Show less' : `+${moreCount} more`}
          </Button>
        )}
      </S.FirstLine>
      {isExpanded && sorted.slice(1).map(renderTopic)}
    </S.TagsWrapper>
  );
};

export default TopicsCell;
