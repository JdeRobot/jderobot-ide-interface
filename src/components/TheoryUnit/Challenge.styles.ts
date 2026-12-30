import styled from "styled-components";
import { slideIn } from "./Layout.styles";

export const StyledToolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5em;
  align-items: center;
  min-width: 0;
`;

export const StyledToolbarEnd = styled.span`
  display: flex;
  gap: 0.3em;
  margin-left: auto;
`;

interface StyledBannerProps {
  active?: string;
}

export const StyledBanner = styled.div<StyledBannerProps>`
  border-left: 3px solid ${(p) => p.active};
  padding: 0.3em 0 0.3em 0.8em;
  font-weight: 600;
  color: ${(p) => p.active};
  animation: ${slideIn} 0.35s ease both;
`;
