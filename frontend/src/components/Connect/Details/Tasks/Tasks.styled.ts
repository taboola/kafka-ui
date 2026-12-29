import styled from 'styled-components';
import { Button } from 'components/common/Button/Button';

export const CopyButton = styled(Button)`
  & svg {
    width: 16px;
    height: 16px;
  }
`;

export const Trace = styled.pre`
  && {
    width: auto;
  }
  max-height: 480px;
  margin-top: 12px;
  overflow: auto;
  font-size: 12px;
  line-height: 18px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;
