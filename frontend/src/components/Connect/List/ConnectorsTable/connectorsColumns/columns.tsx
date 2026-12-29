import { ColumnDef } from '@tanstack/react-table';
import { FullConnectorInfo } from 'generated-sources';
import BreakableTextCell from 'components/common/NewTable/BreakableTextCell';
import { TagCell } from 'components/common/NewTable';

import { KafkaConnectLinkCell } from './cells/KafkaConnectLinkCell';
import PluginCell, { getShortClassName } from './cells/PluginCell';
import TopicsCell, { sortTopics } from './cells/TopicsCell';
import RunningTasksCell, {
  getRunningTasksCountText,
} from './cells/RunningTasksCell';
import ActionsCell from './cells/ActionsCell';
import ConsumerGroupCell from './cells/ConsumerGroupCell';

// The table sorts again on each render, so the first topic is worked out only once.
const firstTopics = new WeakMap<FullConnectorInfo, string>();
const firstTopicOf = (connector: FullConnectorInfo) => {
  let first = firstTopics.get(connector);
  if (first === undefined) {
    [first = ''] = sortTopics(connector.topics);
    firstTopics.set(connector, first);
  }
  return first;
};

// The sizes add up to the free width of a 1440 px window. A wider window stretches them.
export const connectorsColumns: ColumnDef<FullConnectorInfo, string>[] = [
  {
    header: 'Name',
    accessorKey: 'name',
    size: 185,
    cell: KafkaConnectLinkCell,
    enableResizing: true,
  },
  {
    header: 'Connect',
    accessorKey: 'connect',
    size: 110,
    cell: BreakableTextCell,
    filterFn: 'includesSome',
    meta: { filterVariant: 'multi-select' },
    enableResizing: true,
  },
  {
    header: 'Type',
    accessorKey: 'type',
    size: 95,
    meta: { filterVariant: 'multi-select' },
    filterFn: 'arrIncludesSome',
  },
  {
    header: 'Plugin',
    accessorKey: 'connectorClass',
    size: 178,
    cell: PluginCell,
    sortingFn: (a, b) =>
      getShortClassName(a.original.connectorClass).localeCompare(
        getShortClassName(b.original.connectorClass)
      ),
    meta: {
      filterVariant: 'multi-select',
      csvFn: (row) => row.connectorClass ?? '',
    },
    filterFn: 'arrIncludesSome',
    enableResizing: true,
  },
  {
    header: 'Topics',
    accessorKey: 'topics',
    size: 205,
    cell: TopicsCell,
    sortingFn: (a, b) =>
      firstTopicOf(a.original).localeCompare(firstTopicOf(b.original)),
    enableColumnFilter: true,
    meta: {
      filterVariant: 'multi-select',
      csvFn: (row) => (row.topics ? row.topics.join(', ') : '-'),
    },
    filterFn: 'arrIncludesSome',
    enableResizing: true,
  },
  {
    header: 'Status',
    accessorKey: 'status.state',
    size: 105,
    cell: TagCell,
    meta: { filterVariant: 'multi-select', csvFn: (row) => row.status.state },
    filterFn: 'arrIncludesSome',
  },
  {
    header: 'Consumers',
    accessorKey: 'consumer',
    size: 167,
    cell: ConsumerGroupCell,
    enableColumnFilter: true,
    meta: {
      filterVariant: 'text',
      csvFn: (row) => row.consumer || '-',
    },
    filterFn: 'includesString',
    enableResizing: true,
  },
  {
    id: 'running_task',
    accessorKey: 'tasksCount',
    size: 118,
    header: 'Running Tasks',
    cell: RunningTasksCell,
    meta: { csvFn: (row) => getRunningTasksCountText(row).text },
  },
  {
    header: '',
    id: 'action',
    size: 45,
    cell: ActionsCell,
  },
];
