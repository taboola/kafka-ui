import styled, { css } from 'styled-components';
import { MultiLineTag } from 'components/common/Tag/Tag.styled';

export const TagsWrapper = styled.div<{ $isExpanded: boolean }>`
  ${({ theme, $isExpanded }) => css`
    display: flex;
    flex-wrap: ${$isExpanded ? 'wrap' : 'nowrap'};
    align-items: center;
    gap: 2px 4px;
    /* The column width decides, not the longest topic name. */
    width: 0;
    min-width: 100%;

    ${MultiLineTag} {
      min-width: 0;
      background-color: ${theme.chips.backgroundColor.normal};
      color: ${theme.chips.color.normal};

      &:hover {
        background-color: ${theme.chips.backgroundColor.hover};
        color: ${theme.chips.color.hover};
      }
    }

    button {
      flex: none;
    }
  `}
`;
