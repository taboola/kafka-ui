import { ConsumerGroupTopicPartition } from 'generated-sources';
import { createColumnHelper } from '@tanstack/react-table';
import { NA } from 'components/Brokers/BrokersList/lib';
import * as Cell from 'components/ConsumerGroups/Details/TopicsTable/cells/cells';
import { LagTrend } from 'lib/consumerGroups';
import { textMatcher } from 'lib/textMatcher';

import { ConsumerGroupTopicsTableRow } from './types';

const getConsumerLagByTopic = (partitions: ConsumerGroupTopicPartition[]) =>
  partitions.reduce<Record<string, (number | undefined)[]>>(
    (acc, p) => ({
      ...acc,
      [p.topic]: [...(acc[p.topic] ?? []), p.consumerLag],
    }),
    {}
  );

const isKnown = (lag: number | undefined): lag is number => lag != null;

const calculateConsumerLag = (lags: (number | undefined)[]) => {
  const nonNullLags = lags.filter(isKnown);
  return nonNullLags.length === 0 ? NA : nonNullLags.reduce((a, v) => a + v, 0);
};

export const getConsumerGroupTopicsTableData = ({
  partitions = [],
  searchQuery,
  onlyWithLag = false,
  lagTrends,
  lags,
}: {
  partitions: ConsumerGroupTopicPartition[];
  searchQuery: string;
  onlyWithLag?: boolean;
  lagTrends: Record<string, LagTrend>;
  lags: Record<string, number | undefined> | undefined;
}): ConsumerGroupTopicsTableRow[] => {
  if (partitions.length === 0) return [];

  const grouped = getConsumerLagByTopic(partitions);
  const match = textMatcher(searchQuery);
  return Object.entries(grouped)
    .filter(([topic]) => match(topic))
    .map(([topic, partitionLags]) => ({
      topicName: topic,
      consumerLag: lags?.[topic] ?? calculateConsumerLag(partitionLags),
      lagTrend: lagTrends?.[topic] ?? 'none',
    }))
    .filter(
      // A topic with an unknown lag stays: it can be behind.
      ({ topicName, consumerLag }) =>
        !onlyWithLag || consumerLag !== 0 || !grouped[topicName].every(isKnown)
    );
};

export const getConsumerGroupTopicsTableColumns = () => {
  const columnHelper = createColumnHelper<ConsumerGroupTopicsTableRow>();

  return [
    columnHelper.accessor('topicName', {
      header: 'Topic',
      cell: Cell.TopicName,
      size: 800,
    }),
    columnHelper.accessor('consumerLag', {
      header: 'Consumer lag',
      cell: Cell.ConsumerLag,
      meta: { csvFn: (row) => String(row.consumerLag) },
      size: 350,
    }),
    columnHelper.accessor('topicName', {
      id: 'actions',
      header: undefined,
      cell: Cell.Actions,
      size: 10,
    }),
  ];
};
