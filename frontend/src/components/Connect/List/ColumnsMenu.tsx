import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { MenuItem } from '@szhsin/react-menu';
import { VisibilityState } from '@tanstack/react-table';
import { Button } from 'components/common/Button/Button';
import { Dropdown } from 'components/common/Dropdown';

import * as S from './ColumnsMenu.styled';

const STORAGE_KEY = 'connectorsHiddenColumns';

// Column id -> label. "Name" is not here: it always stays.
const COLUMNS = {
  connect: 'Connect',
  type: 'Type',
  connectorClass: 'Plugin',
  topics: 'Topics',
  status_state: 'Status',
  consumer: 'Consumers',
  running_task: 'Running Tasks',
};
const COLUMN_IDS = Object.keys(COLUMNS) as (keyof typeof COLUMNS)[];

const readHidden = (): string[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export const useColumnVisibility = () => {
  const [searchParams] = useSearchParams();
  const [hidden, setHidden] = React.useState(readHidden);

  // A column with an active filter stays: without it, missing rows have no visible reason.
  const isFiltered = (id: string) => !!searchParams.get(id);

  const visibility: VisibilityState = {};
  COLUMN_IDS.forEach((id) => {
    visibility[id] = isFiltered(id) || !hidden.includes(id);
  });

  const toggle = (id: string) => {
    const next = hidden.includes(id)
      ? hidden.filter((h) => h !== id)
      : [...hidden, id];
    setHidden(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  return { visibility, toggle, isFiltered };
};

const ColumnsMenu: React.FC<ReturnType<typeof useColumnVisibility>> = ({
  visibility,
  toggle,
  isFiltered,
}) => {
  const hiddenCount = COLUMN_IDS.filter((id) => !visibility[id]).length;
  const label = hiddenCount ? `Columns (${hiddenCount} hidden)` : 'Columns';

  return (
    <Dropdown
      aria-label={label}
      offsetY={4}
      openBtnEl={
        <Button buttonType="secondary" buttonSize="M">
          {label}
        </Button>
      }
    >
      {COLUMN_IDS.map((id) => (
        <MenuItem
          key={id}
          type="checkbox"
          checked={visibility[id]}
          disabled={isFiltered(id)}
          title={isFiltered(id) ? 'Clear its filter to hide it' : undefined}
          onClick={(e) => {
            // eslint-disable-next-line no-param-reassign
            e.keepOpen = true;
            toggle(id);
          }}
        >
          <S.Checkbox checked={visibility[id]} />
          {COLUMNS[id]}
        </MenuItem>
      ))}
    </Dropdown>
  );
};

export default ColumnsMenu;
