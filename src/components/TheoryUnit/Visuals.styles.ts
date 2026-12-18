import styled from "styled-components";
import { DeckColors } from "./colors";

interface ColorProps {
  $c: DeckColors;
}

export const StyledFigure = styled.figure`
  margin: 0;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5em;
`;

export const StyledFramesStage = styled.div`
  position: relative;
  flex: 1;
  min-height: 0;
`;

export const StyledFrame = styled.img<{ $on: boolean }>`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  opacity: ${(p) => (p.$on ? 1 : 0)};
  transition: opacity 0.4s ease;
`;

export const StyledCaption = styled.figcaption<ColorProps>`
  font-size: 0.8em;
  color: ${(p) => p.$c.muted};
  text-align: center;
  display: flex;
  justify-content: center;
  gap: 1.2em;
`;

export const StyledPlot = styled.svg<ColorProps>`
  flex: 1;
  min-height: 0;
  width: 100%;
  background: ${(p) => p.$c.code.bg};
  border: 1px solid ${(p) => p.$c.line};
  border-radius: ${(p) => p.$c.roundness}px;
`;

export const StyledAxis = styled.line<ColorProps>`
  stroke: ${(p) => p.$c.line};
  stroke-width: 1.5;
`;

export const StyledTarget = styled.line<ColorProps>`
  stroke: ${(p) => p.$c.muted};
  stroke-dasharray: 6 6;
`;

export const StyledTick = styled.text<ColorProps>`
  fill: ${(p) => p.$c.muted};
  font-size: 12px;
`;
