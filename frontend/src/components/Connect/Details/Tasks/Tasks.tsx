import React from 'react';
import { useConnectorTasks } from 'lib/hooks/api/kafkaConnect';
import useAppParams from 'lib/hooks/useAppParams';
import { RouterParamsClusterConnectConnector } from 'lib/paths';
import { ColumnDef, Row } from '@tanstack/react-table';
import { Task } from 'generated-sources';
import Table, { TagCell } from 'components/common/NewTable';
import { Button } from 'components/common/Button/Button';
import ClipboardIcon from 'components/common/Icons/ClipboardIcon';
import useDataSaver from 'lib/hooks/useDataSaver';

import ActionsCellTasks from './ActionsCellTasks';
import * as S from './Tasks.styled';

const ExpandedTaskRow: React.FC<{ row: Row<Task> }> = ({ row }) => {
  const { id, trace = '' } = row.original.status;
  const { copyToClipboard } = useDataSaver(`task-${id}-trace`, trace);
  return (
    <>
      <Button buttonType="secondary" buttonSize="S" onClick={copyToClipboard}>
        <ClipboardIcon /> Copy error
      </Button>
      <S.Trace>{trace}</S.Trace>
    </>
  );
};

const MAX_LENGTH = 100;

const Tasks: React.FC = () => {
  const routerProps = useAppParams<RouterParamsClusterConnectConnector>();
  const { data = [] } = useConnectorTasks(routerProps);

  const columns = React.useMemo<ColumnDef<Task>[]>(
    () => [
      { header: 'ID', accessorKey: 'status.id' },
      { header: 'Worker', accessorKey: 'status.workerId' },
      { header: 'State', accessorKey: 'status.state', cell: TagCell },
      {
        header: 'Trace',
        accessorKey: 'status.trace',
        enableSorting: false,
        cell: ({ getValue }) => {
          // The expanded row shows the full trace.
          const [firstLine] = (getValue<string>() || '').split('\n');
          return firstLine.length > MAX_LENGTH
            ? `${firstLine.substring(0, MAX_LENGTH - 3)}...`
            : firstLine;
        },
        meta: { width: '70%' },
      },
      {
        id: 'actions',
        header: '',
        cell: ActionsCellTasks,
      },
    ],
    []
  );

  return (
    <Table
      columns={columns}
      data={data}
      emptyMessage="No tasks found"
      enableSorting
      getRowCanExpand={(row) => {
        const { trace } = row.original.status;
        if (trace === undefined) return false;
        return trace.length > 0;
      }}
      renderSubComponent={ExpandedTaskRow}
    />
  );
};

export default Tasks;
