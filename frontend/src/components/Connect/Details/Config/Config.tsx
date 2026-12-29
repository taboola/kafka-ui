import React from 'react';
import AceEditor from 'react-ace';
import useAppParams from 'lib/hooks/useAppParams';
import { Controller, useForm } from 'react-hook-form';
import { ErrorMessage } from '@hookform/error-message';
import { yupResolver } from '@hookform/resolvers/yup';
import { RouterParamsClusterConnectConnector } from 'lib/paths';
import yup from 'lib/yupExtended';
import ClusterContext from 'components/contexts/ClusterContext';
import ConfigEditor from 'components/Connect/ConfigEditor/ConfigEditor';
import Switch from 'components/common/Switch/Switch';
import { Button } from 'components/common/Button/Button';
import {
  useConnectorConfig,
  useUpdateConnectorConfig,
} from 'lib/hooks/api/kafkaConnect';

import {
  ConnectEditWarningMessageStyled,
  ConnectEditWrapperStyled,
  SortSwitchStyled,
} from './Config.styled';

const validationSchema = yup.object().shape({
  config: yup.string().required().isJsonObject(),
});

interface FormValues {
  config: string;
}

const toText = (config: Record<string, unknown> | undefined, sorted: boolean) =>
  JSON.stringify(
    config && sorted
      ? Object.fromEntries(
          Object.entries(config).sort(([a], [b]) => a.localeCompare(b))
        )
      : config,
    null,
    '\t'
  );

const Config: React.FC = () => {
  const routerParams = useAppParams<RouterParamsClusterConnectConnector>();
  const { data: config } = useConnectorConfig(routerParams);
  const mutation = useUpdateConnectorConfig(routerParams);
  const { isReadOnly } = React.useContext(ClusterContext);
  const [sorted, setSorted] = React.useState(false);

  const {
    handleSubmit,
    control,
    reset,
    watch,
    formState: { isDirty, isSubmitting, isValid, errors, defaultValues },
  } = useForm<FormValues>({
    mode: 'onChange',
    resolver: yupResolver(validationSchema),
    defaultValues: {
      config: toText(config, sorted),
    },
  });

  // Without this, typing over a selection (two changes at once) does not set isDirty.
  watch('config');

  // Sorting changes only the view: the sorted text becomes the new clean state.
  // A config that arrives from the server does not replace unsaved edits.
  React.useEffect(() => {
    if (config && !isDirty) {
      reset({ config: toText(config, sorted) });
    }
  }, [config, sorted, isDirty, reset]);

  // Undo stops at the clean state and does not go back to the text before it.
  const aceRef = React.useRef<AceEditor | null>(null);
  React.useEffect(() => {
    aceRef.current?.editor.session.getUndoManager().reset();
  }, [defaultValues?.config]);

  const onSubmit = async (values: FormValues) => {
    try {
      const requestBody = JSON.parse(values.config.trim());
      await mutation.mutateAsync(requestBody);
      reset(values);
    } catch {
      // do nothing
    }
  };

  const hasCredentials = config && toText(config, false).includes('"******"');
  return (
    <ConnectEditWrapperStyled>
      {hasCredentials && !isReadOnly && (
        <ConnectEditWarningMessageStyled>
          Please replace ****** with the real credential values to avoid
          accidentally breaking your connector config!
        </ConnectEditWarningMessageStyled>
      )}
      <form onSubmit={handleSubmit(onSubmit)} aria-label="Edit connect form">
        <SortSwitchStyled>
          <label>
            <Switch
              name="SortKeys"
              checked={sorted}
              onChange={() => setSorted((v) => !v)}
              disabled={isDirty || isSubmitting}
            />
            Sort A–Z
          </label>
          {isDirty && <span>Submit or undo your changes to sort</span>}
        </SortSwitchStyled>
        <div>
          <Controller
            control={control}
            name="config"
            render={({ field }) => (
              <ConfigEditor
                {...field}
                ref={(ace) => {
                  field.ref(ace);
                  aceRef.current = ace;
                }}
                readOnly={isReadOnly || isSubmitting}
              />
            )}
          />
        </div>
        <div>
          <ErrorMessage errors={errors} name="config" />
        </div>
        {!isReadOnly && (
          <Button
            buttonSize="M"
            buttonType="primary"
            type="submit"
            disabled={!isValid || isSubmitting || !isDirty}
          >
            Submit
          </Button>
        )}
      </form>
    </ConnectEditWrapperStyled>
  );
};

export default Config;
