import React from 'react';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConnectorState, ConnectorType } from 'generated-sources';
import ListPage from 'components/Connect/List/ListPage';
import { render, WithRoute } from 'lib/testHelpers';
import { clusterConnectorsPath } from 'lib/paths';
import { useConnectors } from 'lib/hooks/api/kafkaConnect';

jest.mock('components/Connect/List/Statistics/Statistics', () => () => null);
jest.mock('components/common/Fts/Fts', () => () => null);
jest.mock('components/common/Fts/useFts', () => () => ({
  isFtsEnabled: false,
}));
jest.mock(
  'components/Connect/List/ConnectorsTable/connectorsColumns/cells/ActionsCell',
  () => () => null
);
jest.mock('lib/hooks/api/kafkaConnect', () => ({ useConnectors: jest.fn() }));

const connectors = [
  {
    name: 'many',
    connect: 'first',
    connectorClass: 'org.example.connect.ManySourceConnector',
    type: ConnectorType.SOURCE,
    topics: ['t.c', 't.a', 't.b'],
    status: { state: ConnectorState.RUNNING },
    tasksCount: 1,
  },
  {
    name: 'one',
    connect: 'first',
    connectorClass: 'OneSink',
    type: ConnectorType.SINK,
    topics: ['t.one'],
    status: { state: ConnectorState.RUNNING },
    tasksCount: 1,
  },
];

const renderPage = (query = '') =>
  render(
    <WithRoute path={clusterConnectorsPath()}>
      <ListPage />
    </WithRoute>,
    { initialEntries: [`${clusterConnectorsPath('local')}${query}`] }
  );

const openMenu = () =>
  userEvent.click(screen.getByRole('button', { name: /^Columns/ }));
const header = (name: string) => screen.queryByRole('columnheader', { name });

describe('Connectors table', () => {
  beforeEach(() => {
    localStorage.clear();
    (useConnectors as jest.Mock).mockReturnValue({
      isSuccess: true,
      data: connectors,
    });
  });

  it('shows one topic and opens the rest on click', async () => {
    renderPage();
    expect(screen.getByText('t.a')).toBeInTheDocument();
    expect(screen.queryByText('t.b')).not.toBeInTheDocument();
    expect(screen.getAllByText(/more$/)).toHaveLength(1);

    await userEvent.click(screen.getByRole('button', { name: '+2 more' }));
    expect(screen.getByText('t.b')).toBeInTheDocument();
    expect(screen.getByText('t.c')).toBeInTheDocument();

    // The button stays above the list, where the user clicked to open it.
    const showLess = screen.getByRole('button', { name: 'Show less' });
    expect(showLess.compareDocumentPosition(screen.getByText('t.b'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );

    await userEvent.click(showLess);
    expect(screen.queryByText('t.b')).not.toBeInTheDocument();
  });

  it('shows the topic that matches the filter first', () => {
    renderPage('?topics=t.c');
    expect(screen.getByText('t.c')).toBeInTheDocument();
    expect(screen.queryByText('t.a')).not.toBeInTheDocument();
  });

  it('sorts by the topic that is shown', () => {
    (useConnectors as jest.Mock).mockReturnValue({
      isSuccess: true,
      data: [
        { ...connectors[0], name: 'z', topics: ['t.z', 't.m'] },
        { ...connectors[0], name: 'b', topics: ['t.b'] },
        { ...connectors[0], name: 'a', topics: ['t.y', 't.a'] },
      ],
    });
    renderPage('?sortBy=topics&sortDirection=asc');
    expect(
      screen.getAllByRole('link', { name: /^t\./ }).map((l) => l.textContent)
    ).toEqual(['t.a', 't.b', 't.m']);
  });

  it('shows the short plugin name with the full one as a title', () => {
    renderPage();
    expect(screen.getByText('ManySourceConnector')).toHaveAttribute(
      'title',
      'org.example.connect.ManySourceConnector'
    );
    expect(screen.getByText('OneSink')).toBeInTheDocument();
  });

  it('hides a column and remembers it', async () => {
    const { unmount } = renderPage();
    expect(header('Plugin')).toBeInTheDocument();
    await openMenu();
    await userEvent.click(
      screen.getByRole('menuitemcheckbox', { name: 'Plugin' })
    );
    expect(header('Plugin')).not.toBeInTheDocument();
    expect(
      screen.getByRole('menuitemcheckbox', { name: 'Plugin' })
    ).not.toBeChecked();

    unmount();
    renderPage();
    expect(header('Plugin')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Columns (1 hidden)' })
    ).toBeInTheDocument();
  });

  it('keeps a column that has an active filter', async () => {
    localStorage.setItem('kafbat-ui-connectorsHiddenColumns', '["type"]');
    renderPage('?type=SINK');
    expect(
      screen.getByRole('columnheader', { name: /^Type/ })
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('table')).queryByText('many')
    ).not.toBeInTheDocument();
    await openMenu();
    expect(
      screen.getByRole('menuitemcheckbox', { name: 'Type (filter is on)' })
    ).toHaveAttribute('aria-disabled', 'true');
  });
});
