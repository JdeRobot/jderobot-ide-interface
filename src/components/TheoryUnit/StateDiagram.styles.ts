import styled, { css, keyframes } from "styled-components";
import { tint } from "Utils";
import { MONO, noMotion } from "./Layout.styles";

const dash = keyframes`
  to {
    stroke-dashoffset: -12;
  }
`;

export const StyledDiagram = styled.svg`
  width: 100%;
  height: 100%;
  min-height: 0;
`;

export const StyledReveal = styled.g<{ $on: boolean }>`
  opacity: ${(p) => (p.$on ? 1 : 0)};
  transition: opacity 0.4s ease;
`;

interface StyledArrowProps {
  color?: string;
}

export const StyledArrow = styled.path<StyledArrowProps>`
  fill: ${(p) => p.color};
`;

interface StyledNodeProps {
  accent?: string;
  bg?: string;
  color?: string;
  soft?: string;
  $active: boolean;
}

export const StyledNode = styled.g<StyledNodeProps>`
  & circle {
    fill: ${(p) => (p.$active ? tint(p.accent, 18, p.bg) : p.bg)};
    stroke: ${(p) => (p.$active ? p.accent : p.soft)};
    stroke-width: ${(p) => (p.$active ? 3 : 2)};
    filter: ${(p) =>
      p.$active ? `drop-shadow(0 0 10px ${p.accent})` : "none"};
    transition:
      fill 0.3s,
      stroke 0.3s;
  }

  & text {
    fill: ${(p) => p.color};
    font-weight: 600;
    font-size: 19px;
    text-anchor: middle;
  }
`;

interface StyledActionProps {
  soft?: string;
  $on: boolean;
}

export const StyledAction = styled.text<StyledActionProps>`
  && {
    fill: ${(p) => p.soft};
    font-weight: 400;
    font-size: 15px;
    font-family: ${MONO};
  }
  opacity: ${(p) => (p.$on ? 1 : 0)};
  transition: opacity 0.4s ease;
`;

export type EdgeKind = "idle" | "hot" | "bad";

interface StyledEdgeProps {
  $kind: EdgeKind;
}

export const StyledEdge = styled.g<StyledEdgeProps>`
  & path {
    fill: none;
    stroke: ${(p) => p.color};
    stroke-width: ${(p) => (p.$kind === "idle" ? 1.8 : 2.6)};
    transition: stroke 0.3s;
    ${(p) =>
      p.$kind === "hot" &&
      css`
        stroke-dasharray: 7 5;
        animation: ${dash} 0.6s linear infinite;
        ${noMotion}
      `}
    ${(p) =>
      p.$kind === "bad" &&
      css`
        stroke-dasharray: 4 5;
      `}
  }
`;

interface StyledEdgeLabelProps {
  color?: string;
  soft?: string;
  $hot: boolean;
  $on: boolean;
}

export const StyledEdgeLabel = styled.text<StyledEdgeLabelProps>`
  fill: ${(p) => (p.$hot ? p.color : p.soft)};
  font-size: 16px;
  opacity: ${(p) => (p.$on ? 1 : 0)};
  transition: opacity 0.4s ease;
`;
