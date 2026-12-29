import styled from "styled-components";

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

interface StyledCaptionProps {
  soft?: string;
}

export const StyledCaption = styled.figcaption<StyledCaptionProps>`
  font-size: 0.8em;
  color: ${(p) => p.soft};
  text-align: center;
  display: flex;
  justify-content: center;
  gap: 1.2em;
`;

interface StyledPlotProps {
  altBg?: string;
  border?: string;
  roundness?: number;
}

export const StyledPlot = styled.svg<StyledPlotProps>`
  flex: 1;
  min-height: 0;
  width: 100%;
  background: ${(p) => p.altBg};
  border: 1px solid ${(p) => p.border};
  border-radius: ${(p) => p.roundness}px;
`;

interface StyledAxisProps {
  border?: string;
}

export const StyledAxis = styled.line<StyledAxisProps>`
  stroke: ${(p) => p.border};
  stroke-width: 1.5;
`;

interface StyledTargetProps {
  soft?: string;
}

export const StyledTarget = styled.line<StyledTargetProps>`
  stroke: ${(p) => p.soft};
  stroke-dasharray: 6 6;
`;

interface StyledTickProps {
  soft?: string;
}

export const StyledTick = styled.text<StyledTickProps>`
  fill: ${(p) => p.soft};
  font-size: 12px;
`;
