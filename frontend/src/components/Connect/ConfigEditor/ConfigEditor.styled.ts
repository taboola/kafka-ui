import styled from 'styled-components';

export const ResizeHandle = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 12px;
  cursor: row-resize;
  touch-action: none;

  &::after {
    content: '';
    width: 48px;
    height: 4px;
    border-radius: 2px;
    background-color: ${({ theme }) => theme.metrics.indicator.lightTextColor};
  }

  &:hover::after,
  &:focus-visible::after {
    background-color: ${({ theme }) => theme.table.resizer.background.hover};
  }
`;
