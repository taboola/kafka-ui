import React from 'react';
import { render, WithRoute } from 'lib/testHelpers';
import {
  clusterConnectConnectorConfigPath,
  clusterConnectConnectorPath,
  getNonExactPath,
} from 'lib/paths';
import { fireEvent, screen } from '@testing-library/react';
import { Link } from 'react-router-dom';
import { useConnector, useConnectorTasks } from 'lib/hooks/api/kafkaConnect';
import DetailsPage from 'components/Connect/Details/DetailsPage';

const DetailsCompText = {
  overview: 'Overview Pane',
  tasks: 'Tasks Page',
  config: 'Config Page',
  actions: 'Actions',
};

jest.mock('components/Connect/Details/Overview/Overview', () => () => (
  <div>{DetailsCompText.overview}</div>
));

jest.mock('components/Connect/Details/Tasks/Tasks', () => () => (
  <div>{DetailsCompText.tasks}</div>
));

jest.mock('components/Connect/Details/Config/Config', () => () => (
  <input aria-label={DetailsCompText.config} />
));

jest.mock('components/Connect/Details/Actions/Actions', () => () => (
  <div>{DetailsCompText.actions}</div>
));

jest.mock('lib/hooks/api/kafkaConnect', () => ({
  useConnector: jest.fn(),
  useConnectorTasks: jest.fn(),
}));

describe('Details Page', () => {
  const clusterName = 'my-cluster';
  const connectName = 'my-connect';
  const connectorName = 'my-connector';
  const defaultPath = clusterConnectConnectorPath(
    clusterName,
    connectName,
    connectorName
  );

  beforeEach(() => {
    (useConnector as jest.Mock).mockReturnValue({ isSuccess: true });
    (useConnectorTasks as jest.Mock).mockReturnValue({ isSuccess: true });
  });

  const renderComponent = (path: string = defaultPath) =>
    render(
      <WithRoute path={getNonExactPath(clusterConnectConnectorPath())}>
        <>
          <DetailsPage />
          <Link
            to={clusterConnectConnectorConfigPath(
              clusterName,
              connectName,
              'other'
            )}
          >
            Other connector
          </Link>
        </>
      </WithRoute>,
      { initialEntries: [path] }
    );

  it('renders actions', () => {
    renderComponent();
    expect(screen.getByText(DetailsCompText.actions));
  });

  it('does not carry unsaved config edits over to another connector', () => {
    renderComponent(
      clusterConnectConnectorConfigPath(clusterName, connectName, connectorName)
    );
    const editor = () => screen.getByLabelText(DetailsCompText.config);
    fireEvent.change(editor(), { target: { value: 'draft' } });
    expect(editor()).toHaveValue('draft');

    fireEvent.click(screen.getByText('Other connector'));
    expect(editor()).toHaveValue('');
  });
});
