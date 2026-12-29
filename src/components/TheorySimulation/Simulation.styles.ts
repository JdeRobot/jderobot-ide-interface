import styled, { keyframes } from "styled-components";
import { tint } from "Utils";

export const StyledSim = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.5em;
  height: 100%;
  min-height: 0;
`;

interface StyledSimBarProps {
  accent?: string;
  altBg?: string;
  bg?: string;
  border?: string;
  color?: string;
  roundness?: number;
  soft?: string;
}

export const StyledSimBar = styled.div<StyledSimBarProps>`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4em 0.8em;
  font-size: 0.8em;
  color: ${(p) => p.soft};

  & button {
    display: inline-flex;
    align-items: center;
    gap: 0.25em;
    appearance: none;
    border: 1px solid ${(p) => p.border};
    background: transparent;
    color: ${(p) => p.color};
    border-radius: ${(p) => p.roundness}px;
    padding: 0.25em 0.7em;
    font: inherit;
    cursor: pointer;
  }

  & button:hover {
    background: ${(p) => p.altBg};
  }

  & button[aria-pressed="true"] {
    border-color: ${(p) => p.accent};
    background: ${(p) => tint(p.accent, 22, p.bg)};
  }

  & button:disabled {
    cursor: default;
    color: ${(p) => p.soft};
  }

  & button svg {
    font-size: 1.2em;
  }
`;

interface StyledMeterProps {
  bg?: string;
  color?: string;
  $value: number;
}

export const StyledMeter = styled.div<StyledMeterProps>`
  flex: 1;
  height: 4px;
  background: ${(p) => p.bg};
  border-radius: 2px;
  overflow: hidden;

  &::after {
    content: "";
    display: block;
    height: 100%;
    width: ${(p) => Math.max(0, Math.min(1, p.$value)) * 100}%;
    background: ${(p) => p.color};
    transition: width 0.3s;
  }
`;

// Area of the canvas, it keeps the aspect of the scene and centres it
export const StyledStage = styled.div`
  position: relative;
  flex: 0 1 auto;
  width: 100%;
  min-height: 0;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  & canvas {
    display: block;
    touch-action: none;
  }
`;

export const StyledStages = styled.div`
  flex: 0 1 auto;
  min-height: 0;
  display: flex;
  gap: 0.6em;
`;

interface StyledTextProps {
  color?: string;
}

export const StyledPane = styled.div<StyledTextProps>`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3em;

  & > span {
    font-size: 0.78em;
    font-weight: 600;
    color: ${(p) => p.color};
    text-align: center;
  }
`;

export const StyledChoice = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.3em;
`;

interface StyledSliderProps {
  accent?: string;
  color?: string;
}

export const StyledSlider = styled.label<StyledSliderProps>`
  display: inline-flex;
  align-items: center;
  gap: 0.45em;
  color: ${(p) => p.color};

  & input {
    accent-color: ${(p) => p.accent};
    width: 6em;
  }

  & b {
    font-variant-numeric: tabular-nums;
    min-width: 2.4em;
  }
`;

export const StyledLegend = styled.span`
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.2em 0.4em;
`;

export type SwatchShape = "dot" | "ring" | "line" | "dash";

interface StyledSwatchProps {
  border?: string;
  color?: string;
  $shape: SwatchShape;
}

const handleShape = (p: StyledSwatchProps) => {
  switch (p.$shape) {
    case "dot":
      return `
        background: ${p.color};
        box-shadow: 0 0 0 1px ${p.border};
      `;
    case "ring":
      return `
        box-shadow: 0 0 0 1.5px ${p.color};
      `;
    case "line":
    case "dash":
      return `
        width: 1.1em;
        height: 0;
        border-radius: 0;
        border-top: 3px ${p.$shape === "dash" ? "dashed" : "solid"} ${p.color};
      `;
  }
};

export const StyledSwatch = styled.i<StyledSwatchProps>`
  display: inline-block;
  width: 0.7em;
  height: 0.7em;
  border-radius: 50%;
  margin-left: 0.5em;
  ${handleShape}
`;

export const StyledInfo = styled.span<StyledTextProps>`
  margin-left: auto;
  font-variant-numeric: tabular-nums;
  color: ${(p) => p.color};
  font-weight: 600;
`;

const appear = keyframes`
  from {
    transform: translateY(-0.4em);
    opacity: 0;
  }
`;

interface StyledCaptionProps {
  color?: string;
  $lines: number;
}

export const StyledCaption = styled.div<StyledCaptionProps>`
  min-height: ${(p) => p.$lines * 1.35}em;
  line-height: 1.35;
  color: ${(p) => p.color};
  font-size: 0.85em;
  font-weight: 600;
  text-align: center;
  animation: ${appear} 0.3s ease-out;
`;
