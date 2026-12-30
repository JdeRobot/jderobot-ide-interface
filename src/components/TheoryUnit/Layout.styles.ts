import styled, { css, keyframes } from "styled-components";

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

interface StyledAccentProps {
  accent?: string;
}

// Doubled so it wins over the text colour of the points
export const StyledAccent = styled.span<StyledAccentProps>`
  && {
    color: ${(p) => p.accent};
  }
`;

interface StyledMutedProps {
  soft?: string;
  $size?: number;
}

export const StyledMuted = styled.p<StyledMutedProps>`
  color: ${(p) => p.soft};
  font-size: ${(p) => p.$size ?? 0.8}em;
`;

interface StyledCardProps {
  accent?: string;
}

export const StyledCard = styled.div<StyledCardProps>`
  border-left: 3px solid ${(p) => p.accent};
  padding: 0.2em 0 0.2em 0.9em;
`;

export type ButtonVariant = "default" | "primary" | "icon" | "cta";

interface StyledButtonProps {
  accent?: string;
  accentText?: string;
  altBg?: string;
  border?: string;
  color?: string;
  hover?: string;
  roundness?: number;
  soft?: string;
  $variant: ButtonVariant;
}

export const StyledButton = styled.button<StyledButtonProps>`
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
  border-radius: ${(p) => p.roundness}px;
  border: 1px solid ${(p) => p.border};
  background: transparent;
  color: ${(p) => p.color};

  ${(p) =>
    (p.$variant === "primary" || p.$variant === "cta") &&
    css`
      background: ${p.accent};
      border-color: ${p.accent};
      color: ${p.accentText};
      font-weight: 600;
    `}

  &:hover:not(:disabled) {
    background: ${(p) =>
      p.$variant === "primary" || p.$variant === "cta" ? p.hover : p.altBg};
    border-color: ${(p) =>
      p.$variant === "primary" || p.$variant === "cta" ? p.hover : p.border};
  }

  /* Disabled buttons change colour instead of fading their text */
  &:disabled {
    background: ${(p) => p.altBg};
    border-color: ${(p) => p.border};
    color: ${(p) => p.soft};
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

interface StyledCheckProps {
  color?: string;
  soft?: string;
  $state: CheckState;
}

export const StyledCheck = styled.li<StyledCheckProps>`
  display: flex;
  gap: 0.6em;
  align-items: baseline;
  color: ${(p) => (p.$state === "ok" ? p.color : p.soft)};
`;

interface StyledMarkProps {
  active?: string;
  err?: string;
  soft?: string;
  $state: CheckState;
}

export const StyledMark = styled.span<StyledMarkProps>`
  flex: 0 0 1.2em;
  display: inline-flex;
  color: ${(p) =>
    p.$state === "ok" ? p.active : p.$state === "bad" ? p.err : p.soft};

  & svg {
    font-size: 1.2em;
  }
`;
