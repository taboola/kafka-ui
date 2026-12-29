import React from 'react';
import ClusterContext, {
  initialValue,
} from 'components/contexts/ClusterContext';
import { render, WithRoute } from 'lib/testHelpers';
import { clusterConnectConnectorConfigPath } from 'lib/paths';
import Config from 'components/Connect/Details/Config/Config';
import { connector } from 'lib/fixtures/kafkaConnect';
import { waitFor } from '@testing-library/dom';
import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  useConnectorConfig,
  useUpdateConnectorConfig,
} from 'lib/hooks/api/kafkaConnect';

const mockEditor: { onChange?: (v: string) => void } = {};
jest.mock(
  'components/Connect/ConfigEditor/ConfigEditor',
  () =>
    ({
      value,
      onChange,
      readOnly,
    }: {
      value: string;
      onChange: (v: string) => void;
      readOnly: boolean;
    }) => {
      mockEditor.onChange = onChange;
      return (
        <textarea
          aria-label="config"
          readOnly={readOnly}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    }
);

const mockHistoryPush = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockHistoryPush,
}));
jest.mock('lib/hooks/api/kafkaConnect', () => ({
  useConnectorConfig: jest.fn(),
  useUpdateConnectorConfig: jest.fn(),
}));

const [clusterName, connectName, connectorName] = [
  'my-cluster',
  'my-connect',
  'my-connector',
];

describe('Config', () => {
  const pathname = clusterConnectConnectorConfigPath();
  const renderComponent = (isReadOnly = false) =>
    render(
      <ClusterContext.Provider value={{ ...initialValue, isReadOnly }}>
        <WithRoute path={pathname}>
          <Config />
        </WithRoute>
      </ClusterContext.Provider>,
      {
        initialEntries: [
          clusterConnectConnectorConfigPath(
            clusterName,
            connectName,
            connectorName
          ),
        ],
      }
    );

  beforeEach(() => {
    (useConnectorConfig as jest.Mock).mockImplementation(() => ({
      data: connector.config,
    }));
  });

  it('shows the config without Submit on a read-only cluster', () => {
    renderComponent(true);
    expect(screen.getByLabelText('config')).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Sort A–Z')).toBeEnabled();
    expect(
      screen.queryByRole('button', { name: 'Submit' })
    ).not.toBeInTheDocument();
  });

  it('calls updateConfig and redirects to connector config view on successful submit', async () => {
    const updateConfig = jest.fn(() => {
      return Promise.resolve(connector);
    });
    (useUpdateConnectorConfig as jest.Mock).mockImplementation(() => ({
      mutateAsync: updateConfig,
    }));

    renderComponent();
    fireEvent.submit(screen.getByRole('form'));
    await waitFor(() => expect(updateConfig).toHaveBeenCalledTimes(1));
  });

  it('does not redirect to connector config view on unsuccessful submit', async () => {
    const updateConfig = jest.fn(() => {
      return Promise.resolve();
    });
    (useUpdateConnectorConfig as jest.Mock).mockImplementation(() => ({
      mutateAsync: updateConfig,
    }));
    renderComponent();
    await act(() => {
      fireEvent.submit(screen.getByRole('form'));
    });
    expect(mockHistoryPush).not.toHaveBeenCalled();
  });

  it('can submit after typing over a selection', async () => {
    (useUpdateConnectorConfig as jest.Mock).mockReturnValue({});
    renderComponent();
    await act(async () => {}); // the first validation is done
    // Ace sends two changes at once: the selection goes away, the new text comes in.
    await act(async () => {
      const { onChange } = mockEditor;
      onChange?.('{"name":""}');
      onChange?.('{"name":"new"}');
    });
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled()
    );
  });

  it('keeps unsaved edits when a new config arrives from the server', async () => {
    let config = { name: 'old' };
    (useConnectorConfig as jest.Mock).mockImplementation(() => ({
      data: config,
    }));
    (useUpdateConnectorConfig as jest.Mock).mockReturnValue({});
    renderComponent();
    const editor = screen.getByLabelText('config');
    const oldText = (editor as HTMLTextAreaElement).value;

    fireEvent.change(editor, { target: { value: '{"name":"mine"}' } });
    config = { name: 'theirs' };
    // This edit also renders the page again, now with the new config.
    fireEvent.change(editor, { target: { value: '{"name":"mine 2"}' } });
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled()
    );
    expect(editor).toHaveValue('{"name":"mine 2"}');

    // Without edits, the new config is shown.
    fireEvent.change(editor, { target: { value: oldText } });
    await waitFor(() =>
      expect((editor as HTMLTextAreaElement).value).toContain('theirs')
    );
  });

  describe('Sort switch', () => {
    const editor = () => screen.getByLabelText<HTMLTextAreaElement>('config');
    const sortSwitch = () => screen.getByRole('checkbox', { name: /Sort/ });
    const keys = () => Object.keys(JSON.parse(editor().value));

    beforeEach(() => {
      const config = { 'tasks.max': '1', 'connector.class': 'x', name: 'y' };
      (useConnectorConfig as jest.Mock).mockImplementation(() => ({
        data: config,
      }));
      (useUpdateConnectorConfig as jest.Mock).mockImplementation(() => ({
        mutateAsync: jest.fn(),
      }));
    });

    it('sorts the view only: there is nothing to submit', async () => {
      renderComponent();
      expect(keys()).toEqual(['tasks.max', 'connector.class', 'name']);

      await userEvent.click(sortSwitch());
      expect(keys()).toEqual(['connector.class', 'name', 'tasks.max']);
      expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();

      await userEvent.click(sortSwitch());
      expect(keys()).toEqual(['tasks.max', 'connector.class', 'name']);
    });

    it('is disabled while there are unsaved edits', async () => {
      renderComponent();
      fireEvent.change(editor(), { target: { value: '{"name":"z"}' } });
      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled()
      );
      expect(sortSwitch()).toBeDisabled();
      expect(keys()).toEqual(['name']);
    });
  });
});
