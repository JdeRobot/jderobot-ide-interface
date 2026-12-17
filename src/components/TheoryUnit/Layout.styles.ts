import styled, { css, keyframes } from "styled-components";
import { DeckColors } from "./colors";

interface ColorProps {
  $c: DeckColors;
}

export const MONO = `"JetBrains Mono", Consolas, monospace`;
export const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";

export const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateX(5%);
  }
  to {
    opacity: 1;
    transform: none;
  }
`;

export const slideInBack = keyframes`
  from {
    opacity: 0;
    transform: translateX(-5%);
  }
  to {
    opacity: 1;
    transform: none;
  }
`;

export const rise = keyframes`
  from {
    opacity: 0;
    transform: translateY(0.8em);
  }
`;

export const zoomIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.94);
  }
`;

export const noMotion = css`
  @media (prefers-reduced-motion: reduce) {
    animation: none !important;
    transition: none !important;
  }
`;

// Content hidden until its step of the slide arrives
export const fragment = (on: boolean) => css`
  opacity: ${on ? 1 : 0};
  transform: ${on ? "none" : "translateY(0.4em)"};
  transition:
    opacity 0.35s ease,
    transform 0.35s ease;
  ${noMotion}
`;

// Layout of a slide, also used by the units in their own slides

export const StyledColumn = styled.div<{ $flex?: number }>`
  flex: ${(p) => p.$flex ?? 1};
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.9em;
`;

export const StyledRow = styled.div<{ $flip?: boolean; $align?: string }>`
  display: flex;
  flex-direction: ${(p) => (p.$flip ? "row-reverse" : "row")};
  align-items: ${(p) => p.$align ?? "stretch"};
  gap: 2em;
  flex: 1;
  min-height: 0;

  /* Text alone keeps a readable line length */
  & > ${StyledColumn}:only-child {
    max-width: 46em;
  }
`;

export const StyledFill = styled.div`
  flex: 1;
  min-height: 0;
`;

// A video takes the width it has and never grows past the visual area
export const StyledVisual = styled(StyledColumn)`
  flex: 1;
  min-height: 0;
  animation: ${zoomIn} 0.6s 0.1s ${EASE} both;
  ${noMotion}

  & div:has(> iframe) {
    height: 100%;
    align-items: center;
  }

  & iframe {
    width: 100%;
    height: auto;
    max-height: 100%;
    aspect-ratio: 16 / 9;
    border: 0;
  }
`;

export const StyledFragment = styled.div<{ $on: boolean }>`
  ${(p) => fragment(p.$on)}
`;

// Doubled so it wins over the text colour of the points
export const StyledAccent = styled.span<ColorProps>`
  && {
    color: ${(p) => p.$c.accent};
  }
`;

export const StyledMuted = styled.p<ColorProps & { $size?: number }>`
  color: ${(p) => p.$c.muted};
  font-size: ${(p) => p.$size ?? 0.8}em;
`;

export const StyledCard = styled.div<ColorProps>`
  border-left: 3px solid ${(p) => p.$c.accent};
  padding: 0.2em 0 0.2em 0.9em;
`;

export type ButtonVariant = "default" | "primary" | "icon" | "cta";

export const StyledButton = styled.button<
  ColorProps & { $variant: ButtonVariant }
>`
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 0.3em;
  flex-shrink: 0;
  white-space: nowrap;
  cursor: pointer;
  font: inherit;
  font-size: ${(p) => (p.$variant === "cta" ? 1 : 0.85)}em;
  padding: ${(p) =>
    p.$variant === "icon"
      ? "0.35em 0.45em"
      : p.$variant === "cta"
        ? "0.7em 1.3em"
        : "0.35em 0.9em"};
  border-radius: ${(p) => p.$c.roundness}px;
  border: 1px solid ${(p) => p.$c.line};
  background: transparent;
  color: ${(p) => p.$c.text};

  ${(p) =>
    (p.$variant === "primary" || p.$variant === "cta") &&
    css`
      background: ${p.$c.accent};
      border-color: ${p.$c.accent};
      color: ${p.$c.onAccent};
      font-weight: 600;
    `}

  &:hover:not(:disabled) {
    background: ${(p) =>
      p.$variant === "primary" || p.$variant === "cta"
        ? p.$c.accent2
        : p.$c.surface2};
    border-color: ${(p) =>
      p.$variant === "primary" || p.$variant === "cta"
        ? p.$c.accent2
        : p.$c.line};
  }

  /* Disabled buttons change colour instead of fading their text */
  &:disabled {
    background: ${(p) => p.$c.surface2};
    border-color: ${(p) => p.$c.line};
    color: ${(p) => p.$c.muted};
    cursor: default;
  }

  & svg {
    font-size: 1.2em;
  }

  & small {
    font-size: 0.8em;
    font-variant-numeric: tabular-nums;
  }
`;

// Interactive simulations drawn by the units

export const StyledSim = styled.div<ColorProps>`
  display: flex;
  flex-direction: column;
  gap: 0.5em;
  min-height: 0;

  & canvas {
    width: 100%;
    border-radius: ${(p) => p.$c.roundness}px;
    display: block;
  }
`;

export const StyledSimBar = styled.div<ColorProps>`
  display: flex;
  align-items: center;
  gap: 0.8em;
  font-size: 0.8em;
  color: ${(p) => p.$c.muted};

  & button {
    display: inline-flex;
    align-items: center;
    gap: 0.25em;
    appearance: none;
    border: 1px solid ${(p) => p.$c.line};
    background: transparent;
    color: ${(p) => p.$c.text};
    border-radius: ${(p) => p.$c.roundness}px;
    padding: 0.25em 0.7em;
    font: inherit;
    cursor: pointer;
  }

  & button:hover {
    background: ${(p) => p.$c.surface2};
  }

  & button svg {
    font-size: 1.2em;
  }
`;

export const StyledMeter = styled.div<ColorProps & { $value: number }>`
  flex: 1;
  height: 4px;
  background: ${(p) => p.$c.line};
  border-radius: 2px;
  overflow: hidden;

  &::after {
    content: "";
    display: block;
    height: 100%;
    width: ${(p) => Math.max(0, Math.min(1, p.$value)) * 100}%;
    background: ${(p) => p.$c.accent};
    transition: width 0.3s;
  }
`;

// Checks of a challenge and of the finish slide

export type CheckState = "ok" | "bad" | "pending";

export const StyledChecks = styled.ul<{ $size?: number }>`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45em;
  font-size: ${(p) => p.$size ?? 0.85}em;
`;

export const StyledCheck = styled.li<ColorProps & { $state: CheckState }>`
  display: flex;
  gap: 0.6em;
  align-items: baseline;
  color: ${(p) => (p.$state === "ok" ? p.$c.text : p.$c.muted)};
`;

export const StyledMark = styled.span<ColorProps & { $state: CheckState }>`
  flex: 0 0 1.2em;
  display: inline-flex;
  color: ${(p) =>
    p.$state === "ok" ? p.$c.ok : p.$state === "bad" ? p.$c.bad : p.$c.muted};

  & svg {
    font-size: 1.2em;
  }
`;
