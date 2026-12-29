import styled, { css } from 'styled-components';
import { MultiLineTag } from 'components/common/Tag/Tag.styled';

// The column width decides, not the longest name in it.
export const FitColumn = styled.div`
  display: flex;
  width: 0;
  min-width: 100%;

  & > * {
    min-width: 0;
  }
`;

export const PluginName = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const FirstLine = styled.div`
  display: flex;
  flex: 0 0 100%;
  align-items: baseline;
  gap: 4px;

  & > * {
    min-width: 0;
  }
`;

export const TagsWrapper = styled(FitColumn)<{ $isExpanded: boolean }>`
  ${({ theme, $isExpanded }) => css`
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 4px;

    ${MultiLineTag} {
      background-color: ${theme.chips.backgroundColor.normal};
      color: ${theme.chips.color.normal};

      &:hover {
        background-color: ${theme.chips.backgroundColor.hover};
        color: ${theme.chips.color.hover};
      }
    }

    /* An open list shows the full names. */
    && a {
      white-space: ${$isExpanded ? 'normal' : 'nowrap'};
      word-break: break-word;
    }

    button {
      flex: none;
      color: ${theme.link.color};

      &[aria-expanded='true'] {
        border-color: currentColor;
      }
    }
  `}
`;
