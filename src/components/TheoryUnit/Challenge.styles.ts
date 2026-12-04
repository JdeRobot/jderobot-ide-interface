import styled from "styled-components";
import { DeckColors } from "./colors";
import { slideIn } from "./Layout.styles";

interface ColorProps {
  $c: DeckColors;
}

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

export const StyledBanner = styled.div<ColorProps>`
  border-left: 3px solid ${(p) => p.$c.ok};
  padding: 0.3em 0 0.3em 0.8em;
  font-weight: 600;
  color: ${(p) => p.$c.ok};
  animation: ${slideIn} 0.35s ease both;
`;
