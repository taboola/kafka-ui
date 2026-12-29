import React, { useState, useRef, useEffect } from 'react';
import useClickOutside from 'lib/hooks/useClickOutside';
import DropdownArrowIcon from 'components/common/Icons/DropdownArrowIcon';

import * as S from './Select.styled';

export interface SelectProps<T> {
  options?: SelectOption<T>[];
  id?: string;
  name?: string;
  selectSize?: 'M' | 'L';
  minWidth?: string;
  value?: T;
  defaultValue?: T;
  placeholder?: string;
  disabled?: boolean;
  onChange?: (option: T) => void;
  isThemeMode?: boolean;
  formatSelectedOption?: (option: SelectOption<T>) => string;
}

export interface SelectOption<T> {
  label: string | number | React.ReactElement;
  value: T;
  disabled?: boolean;
}

// Use the generic type T for forwardRef
const Select = <T extends object>(
  {
    options = [],
    value,
    defaultValue,
    selectSize = 'L',
    placeholder = '',
    disabled = false,
    onChange,
    isThemeMode,
    formatSelectedOption,
    ...props
  }: SelectProps<T>,
  ref?: React.Ref<HTMLUListElement>
) => {
  const [selectedOption, setSelectedOption] = useState(value);
  const [showOptions, setShowOptions] = useState(false);

  useEffect(() => {
    setSelectedOption(value);
  }, [value]);

  const showOptionsHandler = () => {
    if (!disabled) setShowOptions(!showOptions);
  };

  const selectContainerRef = useRef<HTMLDivElement>(null);
  const clickOutsideHandler = () => setShowOptions(false);
  useClickOutside(selectContainerRef, clickOutsideHandler);

  const updateSelectedOption = (option: SelectOption<T>) => {
    if (!option.disabled) {
      setSelectedOption(option.value);

      if (onChange) {
        onChange(option.value);
      }

      setShowOptions(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && showOptions) {
      setShowOptions(false);
      // The option with the focus goes away.
      selectContainerRef.current?.querySelector('ul')?.focus();
    }
    if (!['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    if (!showOptions) {
      showOptionsHandler();
    } else if (e.key.startsWith('Arrow')) {
      const items = Array.from(
        selectContainerRef.current?.querySelectorAll<HTMLElement>('ul ul li') ??
          []
      );
      const step = e.key === 'ArrowDown' ? 1 : -1;
      const next = items.indexOf(document.activeElement as HTMLElement) + step;
      items[Math.min(items.length - 1, Math.max(0, next))]?.focus();
    }
  };

  const onOptionKeyDown =
    (option: SelectOption<T>) => (e: React.KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      e.stopPropagation();
      updateSelectedOption(option);
      selectContainerRef.current?.querySelector('ul')?.focus();
    };

  const displayedOption = options.find(
    (option) => option.value === (defaultValue || selectedOption)
  );

  // eslint-disable-next-line no-nested-ternary
  const displayedOptionLabel = displayedOption
    ? formatSelectedOption
      ? formatSelectedOption(displayedOption)
      : displayedOption.label
    : placeholder;

  return (
    <div
      ref={selectContainerRef}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setShowOptions(false);
      }}
    >
      <S.Select
        role="listbox"
        selectSize={selectSize}
        disabled={disabled}
        onClick={showOptionsHandler}
        onKeyDown={onKeyDown}
        aria-expanded={showOptions}
        isThemeMode={isThemeMode}
        ref={ref}
        tabIndex={0}
        {...props}
      >
        <S.SelectedOptionWrapper>
          <S.SelectedOption
            role="option"
            tabIndex={0}
            isThemeMode={isThemeMode}
          >
            {displayedOptionLabel}
          </S.SelectedOption>
        </S.SelectedOptionWrapper>
        {showOptions && (
          <S.OptionList>
            {options?.map((option) => (
              <S.Option
                value={option.value.toString()}
                key={option.value.toString()}
                disabled={option.disabled}
                onClick={() => updateSelectedOption(option)}
                onKeyDown={onOptionKeyDown(option)}
                aria-selected={option.value === selectedOption}
                tabIndex={0}
                role="option"
              >
                {option.label}
              </S.Option>
            ))}
          </S.OptionList>
        )}
        <DropdownArrowIcon isOpen={showOptions} />
      </S.Select>
    </div>
  );
};

Select.displayName = 'Select';

export default React.forwardRef(Select) as <T>(
  props: SelectProps<T> & React.RefAttributes<HTMLUListElement>
) => React.ReactElement;
