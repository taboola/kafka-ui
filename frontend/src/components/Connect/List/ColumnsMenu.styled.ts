import styled from 'styled-components';

// Only a picture of the state: the menu item around it has the role and the click.
export const Checkbox = styled.input.attrs({
  type: 'checkbox',
  readOnly: true,
  tabIndex: -1,
  'aria-hidden': true,
})`
  margin: 0 8px 0 0;
  pointer-events: none;
  accent-color: ${({ theme }) => theme.input.borderColor.focus};
`;
