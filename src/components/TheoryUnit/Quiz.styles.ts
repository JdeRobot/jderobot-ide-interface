import styled, { css } from "styled-components";
import { DeckColors } from "Types";
import { tint } from "Utils";
import { StyledColumn, slideIn } from "./Layout.styles";

interface ColorProps {
  $c: DeckColors;
}

export type Answer = "right" | "wrong" | null;

const answerColor = (c: DeckColors, answer: Answer) =>
  answer === "right" ? c.ok : answer === "wrong" ? c.bad : null;

export const StyledQuiz = styled(StyledColumn)`
  max-width: 48em;
  gap: 1.4cqw;
`;

export const StyledQuizHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1em;
`;

export const StyledScore = styled.div`
  display: flex;
  gap: 4px;
`;

export const StyledScoreDot = styled.span<
  ColorProps & { $answer: Answer; $current: boolean }
>`
  width: 1.8em;
  height: 4px;
  border-radius: 2px;
  cursor: pointer;
  background: ${(p) =>
    p.$current ? p.$c.accent : (answerColor(p.$c, p.$answer) ?? p.$c.line)};
  transition: background 0.25s;
`;

export const StyledTag = styled.span<ColorProps & { $ok?: boolean }>`
  color: ${(p) => (p.$ok ? p.$c.ok : p.$c.muted)};
  font-size: 0.8em;
`;

export const StyledQuestion = styled.div`
  font-size: 1.15em;
  font-weight: 600;
  line-height: 1.35;
`;

export const StyledOptions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6em;
`;

export const StyledLetter = styled.span<ColorProps & { $answer: Answer }>`
  flex: 0 0 1.7em;
  height: 1.7em;
  display: grid;
  place-items: center;
  border-radius: ${(p) => p.$c.roundness}px;
  background: ${(p) => answerColor(p.$c, p.$answer) ?? p.$c.accent2};
  color: ${(p) => (p.$answer ? p.$c.onStatus : p.$c.onAccent)};
  font-size: 0.85em;
  font-weight: 700;
  transition: background 0.2s;
`;

export const StyledOption = styled.button<ColorProps & { $answer: Answer }>`
  appearance: none;
  text-align: left;
  font: inherit;
  color: ${(p) => p.$c.text};
  border-radius: ${(p) => p.$c.roundness}px;
  padding: 0.55em 0.8em;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.8em;
  transition:
    border-color 0.2s,
    background 0.2s,
    transform 0.2s;
  ${(p) => {
    const color = answerColor(p.$c, p.$answer);
    return css`
      border: 1px solid ${color ?? p.$c.line};
      background: ${color ? tint(color, 12, p.$c.code.bg) : p.$c.code.bg};
    `;
  }}

  &:hover:not(:disabled) {
    border-color: ${(p) => p.$c.accent};
    transform: translateX(0.25em);
  }

  &:disabled {
    cursor: default;
  }
`;

export const StyledWhy = styled.div<ColorProps>`
  border-left: 3px solid ${(p) => p.$c.accent};
  padding-left: 0.8em;
  color: ${(p) => p.$c.muted};
  font-size: 0.9em;
  animation: ${slideIn} 0.3s ease both;
`;
