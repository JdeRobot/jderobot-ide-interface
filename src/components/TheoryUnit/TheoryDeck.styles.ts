import styled, { css, keyframes } from "styled-components";
import { tint } from "Utils";
import {
  EASE,
  MONO,
  fragment,
  noMotion,
  rise,
  slideIn,
  slideInBack,
  StyledRow,
  StyledVisual,
} from "./Layout.styles";

interface StyledDeckProps {
  bg?: string;
  color?: string;
}

export const StyledDeck = styled.div<StyledDeckProps>`
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: ${(p) => p.bg};
  color: ${(p) => p.color};
  font-family:
    -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  text-align: left;
  outline: none;
  overflow: hidden;
`;

export const StyledStageWrap = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  container-type: size;
`;

// Text follows the size of the panel
export const StyledStage = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  container-type: inline-size;
  font-size: clamp(14px, min(1.9cqw, 2.8cqh), 24px);
`;

interface StyledSlideProps {
  accent?: string;
  altBg?: string;
  $back: boolean;
  $hero: boolean;
}

export const StyledSlide = styled.div<StyledSlideProps>`
  position: absolute;
  inset: 0;
  padding: 2em 2.8em 4.4em;
  display: flex;
  flex-direction: column;
  justify-content: ${(p) => (p.$hero ? "center" : "flex-start")};
  gap: 1em;
  animation: ${(p) => (p.$back ? slideInBack : slideIn)} 0.5s ${EASE} both;
  ${noMotion}

  & h1 {
    font-size: 2.3em;
    line-height: 1.15;
    margin: 0;
    font-weight: 700;
  }

  & h2 {
    font-size: 1.75em;
    line-height: 1.2;
    margin: 0;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 0.45em;
  }

  /* Orange mark like the tabs of the IDE */
  & h2::before {
    content: "";
    flex: 0 0 0.3em;
    height: 1em;
    border-radius: 2px;
    background: ${(p) => p.accent};
  }

  & p {
    margin: 0;
    line-height: 1.5;
  }

  & strong {
    font-weight: 600;
  }

  & code {
    font-family: ${MONO};
    font-size: 0.9em;
    background: ${(p) => p.altBg};
    padding: 0.05em 0.3em;
    border-radius: 3px;
  }
`;

interface StyledKickerProps {
  accent?: string;
}

export const StyledKicker = styled.div<StyledKickerProps>`
  color: ${(p) => p.accent};
  font-size: 0.8em;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin-bottom: -0.4em;
`;

// Title slide

export const StyledHeroText = styled.div`
  max-width: 50%;
  display: flex;
  flex-direction: column;
  gap: 1em;

  @container (max-width: 1000px) {
    max-width: none;
  }
`;

export const StyledHeroVisual = styled.div`
  position: absolute;
  right: 3em;
  top: 50%;
  width: 42%;
  height: 75%;
  transform: translateY(-50%);

  /* A narrow panel puts the visual below the title, as wide as the slide */
  @container (max-width: 1000px) {
    position: relative;
    right: auto;
    top: auto;
    width: 100%;
    height: auto;
    flex: 1;
    min-height: 0;
    transform: none;
  }
`;

// Points

// A narrow panel puts the visual below the text, as wide as the slide
export const StyledPointsRow = styled(StyledRow)`
  @container (max-width: 1000px) {
    flex-direction: column;
    gap: 1em;

    & > :first-child {
      flex: none;
    }

    & > ${StyledVisual} {
      flex: 1;
      min-height: 12em;
    }
  }
`;

export const StyledPoints = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.7em;
`;

interface StyledPointProps {
  accent?: string;
  color?: string;
  roundness?: number;
  $on: boolean;
  $now: boolean;
  $reveal: boolean;
  $delay: number;
}

export const StyledPoint = styled.li<StyledPointProps>`
  ${(p) => fragment(p.$on)}
  display: flex;
  gap: 0.9em;
  align-items: flex-start;
  line-height: 1.45;
  padding: 0.55em 0.8em;
  border-radius: ${(p) => p.roundness}px;
  /* The point just revealed is marked without fading the others */
  border: 1px solid
    ${(p) => (p.$reveal && p.$now ? tint(p.accent, 45) : "transparent")};
  background: ${(p) =>
    p.$reveal && p.$now ? tint(p.accent, 9) : "transparent"};
  transition:
    opacity 0.4s ease,
    transform 0.4s ease,
    background 0.4s ease,
    border-color 0.4s ease;

  /* Without reveal the points rise one after another */
  ${(p) =>
    !p.$reveal &&
    css`
      animation: ${rise} 0.5s ${EASE} both;
      animation-delay: ${p.$delay}s;
    `}
  ${noMotion}

  & b {
    display: block;
    font-weight: 700;
    color: ${(p) => p.accent};
  }

  & span {
    color: ${(p) => p.color};
  }
`;

interface StyledPointNumberProps {
  accent?: string;
  accentText?: string;
  altBg?: string;
  roundness?: number;
  soft?: string;
  $lit: boolean;
}

export const StyledPointNumber = styled.span<StyledPointNumberProps>`
  && {
    flex: 0 0 1.7em;
    height: 1.7em;
    display: grid;
    place-items: center;
    border-radius: ${(p) => p.roundness}px;
    background: ${(p) => (p.$lit ? p.accent : p.altBg)};
    color: ${(p) => (p.$lit ? p.accentText : p.soft)};
    font-size: 0.8em;
    font-weight: 700;
    margin-top: 0.1em;
    transition:
      background 0.4s,
      color 0.4s;
  }
`;

export const StyledTakeaway = styled.div<{ $on: boolean }>`
  ${(p) => fragment(p.$on)}
  margin-top: auto;

  & > p {
    margin: 0;
  }
`;

// Big next button, the main way forward

const nudge = (color: string) => keyframes`
  0%,
  70%,
  100% {
    box-shadow: 0 0 0 0 ${tint(color, 60)};
  }
  85% {
    box-shadow: 0 0 0 0.5em transparent;
  }
`;

export const StyledNextBar = styled.div`
  position: absolute;
  right: 2.4em;
  bottom: 1.1em;
  display: flex;
  align-items: center;
  gap: 1em;
  animation: ${slideIn} 0.4s 0.15s ease both;
  ${noMotion}
`;

interface StyledNextProps {
  accent?: string;
  accentText?: string;
  hover?: string;
  roundness?: number;
}

export const StyledNext = styled.button<StyledNextProps>`
  appearance: none;
  border: 0;
  border-radius: ${(p) => p.roundness}px;
  background: ${(p) => p.accent};
  color: ${(p) => p.accentText};
  font: inherit;
  font-size: 0.9em;
  font-weight: 700;
  min-height: 2.6em;
  padding: 0.35em 0.8em 0.35em 1.1em;
  display: flex;
  align-items: center;
  gap: 0.8em;
  text-align: left;
  cursor: pointer;
  max-width: 24em;
  transition:
    background 0.2s,
    transform 0.2s;
  /* A gentle reminder when the student stays on a slide */
  animation: ${(p) => nudge(p.accent)} 2.6s 5s ease-in-out infinite;
  ${noMotion}

  &:hover {
    background: ${(p) => p.hover};
    transform: translateY(-2px);
    animation: none;
  }

  & small {
    font-size: 0.65em;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  & svg {
    font-size: 1.3em;
    transition: transform 0.2s;
  }

  &:hover svg {
    transform: translateX(4px);
  }
`;

export const StyledNextText = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;

  & > span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

// Slide counter between the arrows of the editor menu
export const StyledCounter = styled.span<{ $color?: string }>`
  align-self: center;
  padding: 0 6px;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: ${(p) => p.$color ?? "inherit"};
`;
