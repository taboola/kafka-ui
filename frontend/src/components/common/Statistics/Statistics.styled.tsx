import styled from 'styled-components';

export const Container = styled.div`
  margin: 16px ${({ theme }) => theme.layout.gutter} 20px;
  display: flex;
  width: fit-content;
  border: 1px solid ${({ theme }) => theme.layout.stuffBorderColor};
  border-radius: ${({ theme }) => theme.radius.card};
  overflow: hidden;
  background: ${({ theme }) => theme.kafkaConectClusters.statistics.background};
`;
