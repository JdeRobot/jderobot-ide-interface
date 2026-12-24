import styled, { css, keyframes } from "styled-components";
import { DeckColors } from "Types";
import { tint } from "Utils";
import { MONO, noMotion } from "./Layout.styles";

interface ColorProps {
  $c: DeckColors;
}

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

export const StyledArrow = styled.path<{ $fill: string }>`
  fill: ${(p) => p.$fill};
`;

export const StyledNode = styled.g<ColorProps & { $active: boolean }>`
  & circle {
    fill: ${(p) =>
      p.$active ? tint(p.$c.accent, 18, p.$c.surface) : p.$c.surface};
    stroke: ${(p) => (p.$active ? p.$c.accent : p.$c.muted)};
    stroke-width: ${(p) => (p.$active ? 3 : 2)};
    filter: ${(p) =>
      p.$active ? `drop-shadow(0 0 10px ${p.$c.accent})` : "none"};
    transition:
      fill 0.3s,
      stroke 0.3s;
  }

  & text {
    fill: ${(p) => p.$c.text};
    font-weight: 600;
    font-size: 19px;
    text-anchor: middle;
  }
`;

export const StyledAction = styled.text<ColorProps & { $on: boolean }>`
  && {
    fill: ${(p) => p.$c.muted};
    font-weight: 400;
    font-size: 15px;
    font-family: ${MONO};
  }
  opacity: ${(p) => (p.$on ? 1 : 0)};
  transition: opacity 0.4s ease;
`;

export type EdgeKind = "idle" | "hot" | "bad";

export const edgeColor = (c: DeckColors, kind: EdgeKind) =>
  kind === "hot" ? c.accent : kind === "bad" ? c.bad : c.muted;

export const StyledEdge = styled.g<ColorProps & { $kind: EdgeKind }>`
  & path {
    fill: none;
    stroke: ${(p) => edgeColor(p.$c, p.$kind)};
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

export const StyledEdgeLabel = styled.text<
  ColorProps & {
    $hot: boolean;
    $on: boolean;
  }
>`
  fill: ${(p) => (p.$hot ? p.$c.text : p.$c.muted)};
  font-size: 16px;
  opacity: ${(p) => (p.$on ? 1 : 0)};
  transition: opacity 0.4s ease;
`;
