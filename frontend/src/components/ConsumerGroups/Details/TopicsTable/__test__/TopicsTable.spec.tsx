import React from 'react';
import { clusterConsumerGroupDetailsPath } from 'lib/paths';
import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TopicsTable } from 'components/ConsumerGroups/Details/TopicsTable/TopicsTable';
import { render, WithRoute } from 'lib/testHelpers';
import { ConsumerGroupTopicPartition } from 'generated-sources';
import { consumerGroupPayload } from 'lib/fixtures/consumerGroups';
import {
  getConsumerGroupTopicsTableColumns,
  getConsumerGroupTopicsTableData,
} from 'components/ConsumerGroups/Details/TopicsTable/lib/utils';
import ClusterContext, {
  initialValue,
} from 'components/contexts/ClusterContext';

const clusterName = 'cluster1';

const renderComponent = (
  topicPartitions: ConsumerGroupTopicPartition[] = [],
  isReadOnly = false
) =>
  render(
    <ClusterContext.Provider value={{ ...initialValue, isReadOnly }}>
      <WithRoute path={clusterConsumerGroupDetailsPath()}>
        <table>
          <tbody>
            <TopicsTable
              partitions={topicPartitions}
              topicsLagInfo={{ lags: {}, trends: {} }}
              partitionsLagInfo={{ lags: {}, trends: {} }}
            />
          </tbody>
        </table>
      </WithRoute>
    </ClusterContext.Provider>,
    {
      initialEntries: [
        clusterConsumerGroupDetailsPath(
          clusterName,
          consumerGroupPayload.groupId
        ),
      ],
    }
  );

describe('TopicContent', () => {
  it('renders empty table', () => {
    renderComponent();
    expect(screen.getByText('No topics')).toBeInTheDocument();
  });

  it('renders partitions only for the expanded topic', () => {
    renderComponent(consumerGroupPayload.partitions);

    const firstTopicPartition = consumerGroupPayload.partitions[0];
    const firstTopic = firstTopicPartition.topic;

    const expectedPartitions = consumerGroupPayload.partitions.filter(
      (partition) => partition.topic === firstTopic
    );

    expect(expectedPartitions.length).toBeGreaterThan(0);

    const topicLink = screen.getByRole('link', { name: firstTopic });
    expect(topicLink).toBeInTheDocument();

    const topicRow = topicLink.closest('tr');
    const expandButton = within(topicRow as HTMLElement).getByRole('button', {
      name: 'Expand row',
    });

    act(() => fireEvent.click(expandButton));

    const expandedRow = topicRow?.nextElementSibling as HTMLElement | null;
    expect(expandedRow).toBeTruthy();

    const expandedCell = expandedRow?.querySelector('td[colspan="5"]');
    expect(expandedCell).toHaveAttribute('colspan', '5');

    const nestedTable = within(expandedCell as HTMLElement).getByRole('table');
    const nestedRows = within(nestedTable)
      .getAllByRole('row')
      .filter((row) => row.querySelector('td'));

    const shownPartitions = nestedRows
      .map((row) => within(row).getAllByRole('cell')[0].textContent?.trim())
      .filter(Boolean);

    const expectedPartitionIds = expectedPartitions.map((partition) =>
      String(partition.partition)
    );

    expect(shownPartitions).toEqual(expectedPartitionIds);
  });
});

describe('Delete offsets action', () => {
  it('is offered when the cluster is writable', async () => {
    renderComponent(consumerGroupPayload.partitions, false);

    const [toggle] = screen.getAllByRole('button', {
      name: 'Dropdown Toggle',
    });
    await userEvent.click(toggle);

    const item = screen.getByRole('menuitem', { name: /Delete offsets/i });
    expect(item).not.toHaveAttribute('aria-disabled');
  });

  it('is disabled when the cluster is read-only', async () => {
    renderComponent(consumerGroupPayload.partitions, true);

    const [toggle] = screen.getAllByRole('button', {
      name: 'Dropdown Toggle',
    });
    await userEvent.click(toggle);

    const item = screen.getByRole('menuitem', { name: /Delete offsets/i });
    expect(item).toHaveAttribute('aria-disabled');
  });
});

describe('Consumer lag CSV export', () => {
  it('exports consumer lag value via csvFn', () => {
    const columns = getConsumerGroupTopicsTableColumns();
    const lagColumn = columns.find((c) => c.accessorKey === 'consumerLag');

    expect(lagColumn?.meta?.csvFn).toBeDefined();
    expect(
      lagColumn?.meta?.csvFn?.({
        topicName: 'topic1',
        consumerLag: 1545,
        lagTrend: 'none',
      })
    ).toBe('1545');
    expect(
      lagColumn?.meta?.csvFn?.({
        topicName: 'topic1',
        consumerLag: 'N/A',
        lagTrend: 'none',
      })
    ).toBe('N/A');
  });
});

describe('Live lag updates with only topics with lag', () => {
  const Page = ({ lags }: { lags: Record<string, number> }) => (
    <ClusterContext.Provider value={initialValue}>
      <WithRoute path={clusterConsumerGroupDetailsPath()}>
        <TopicsTable
          partitions={Object.keys(lags).map((topic) => ({
            topic,
            partition: 0,
            consumerLag: 1,
          }))}
          topicsLagInfo={{ lags, trends: {} }}
          partitionsLagInfo={{ lags: {}, trends: {} }}
        />
      </WithRoute>
    </ClusterContext.Provider>
  );
  const path = clusterConsumerGroupDetailsPath('c', 'g');

  it('keeps the same topic open when the topic above it goes away', () => {
    const { rerender } = render(<Page lags={{ a: 1, b: 1, c: 1 }} />, {
      initialEntries: [`${path}?onlyWithLag=true`],
    });
    const rowOf = (name: string) =>
      screen.getByRole('link', { name }).closest('tr') as HTMLElement;
    fireEvent.click(
      within(rowOf('b')).getByRole('button', { name: 'Expand row' })
    );
    rerender(<Page lags={{ a: 0, b: 1, c: 1 }} />);
    expect(screen.queryByRole('link', { name: 'a' })).not.toBeInTheDocument();
    expect(
      within(rowOf('b').nextElementSibling as HTMLElement).getByRole('table')
    ).toBeInTheDocument();
    expect(rowOf('c').nextElementSibling).toBeNull();
  });

  it('shows the last page when the open page goes away', () => {
    const lags = Object.fromEntries(
      Array.from({ length: 26 }, (_, i) => [`t${i}`, 1])
    );
    const { rerender } = render(<Page lags={lags} />, {
      initialEntries: [`${path}?onlyWithLag=true&page=2`],
    });
    expect(screen.getByRole('link', { name: 't25' })).toBeInTheDocument();
    rerender(<Page lags={{ ...lags, t25: 0 }} />);
    expect(screen.getByRole('link', { name: 't0' })).toBeInTheDocument();
    expect(screen.queryByText('No topics with lag')).not.toBeInTheDocument();
  });
});

describe('Only topics with lag', () => {
  const rows = (onlyWithLag: boolean) =>
    getConsumerGroupTopicsTableData({
      partitions: [
        { topic: 'behind', partition: 0, consumerLag: 5 },
        { topic: 'caught-up', partition: 0, consumerLag: 0 },
        { topic: 'unknown', partition: 0 },
        { topic: 'partly-unknown', partition: 0, consumerLag: 0 },
        { topic: 'partly-unknown', partition: 1 },
        { topic: 'behind-by-live-lag', partition: 0, consumerLag: 0 },
      ],
      searchQuery: '',
      onlyWithLag,
      lags: { 'behind-by-live-lag': 3, 'caught-up': 0 },
      lagTrends: {},
    }).map(({ topicName, consumerLag }) => [topicName, consumerLag]);

  it('hides only the topics with a known lag of 0', () => {
    expect(rows(true)).toEqual([
      ['behind', 5],
      ['unknown', 'N/A'],
      ['partly-unknown', 0],
      ['behind-by-live-lag', 3],
    ]);
    expect(rows(false)).toHaveLength(5);
  });
});
