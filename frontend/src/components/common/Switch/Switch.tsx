import React from 'react';

import * as S from './Switch.styled';

export interface SwitchProps {
  onChange(): void;
  checked: boolean;
  name: string;
  disabled?: boolean;
}
const Switch: React.FC<SwitchProps> = ({
  name,
  checked,
  onChange,
  disabled,
}) => {
  return (
    <S.StyledLabel>
      <S.StyledInput
        name={name}
        type="checkbox"
        onChange={onChange}
        checked={checked}
        disabled={disabled}
      />
      <S.StyledSlider checked={checked} />
    </S.StyledLabel>
  );
};

export default Switch;
