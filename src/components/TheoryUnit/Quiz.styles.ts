import styled from "styled-components";
import { StyledColumn, slideIn } from "./Layout.styles";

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

interface StyledScoreDotProps {
  accent?: string;
  border?: string;
  color?: string;
  $current: boolean;
}

export const StyledScoreDot = styled.span<StyledScoreDotProps>`
  width: 1.8em;
  height: 4px;
  border-radius: 2px;
  cursor: pointer;
  background: ${(p) => (p.$current ? p.accent : (p.color ?? p.border))};
  transition: background 0.25s;
`;

interface StyledTagProps {
  active?: string;
  soft?: string;
  $ok?: boolean;
}

export const StyledTag = styled.span<StyledTagProps>`
  color: ${(p) => (p.$ok ? p.active : p.soft)};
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

interface StyledLetterProps {
  bg?: string;
  color?: string;
  roundness?: number;
}

export const StyledLetter = styled.span<StyledLetterProps>`
  flex: 0 0 1.7em;
  height: 1.7em;
  display: grid;
  place-items: center;
  border-radius: ${(p) => p.roundness}px;
  background: ${(p) => p.bg};
  color: ${(p) => p.color};
  font-size: 0.85em;
  font-weight: 700;
  transition: background 0.2s;
`;

interface StyledOptionProps {
  accent?: string;
  bg?: string;
  border?: string;
  color?: string;
  roundness?: number;
}

export const StyledOption = styled.button<StyledOptionProps>`
  appearance: none;
  text-align: left;
  font: inherit;
  color: ${(p) => p.color};
  border-radius: ${(p) => p.roundness}px;
  padding: 0.55em 0.8em;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.8em;
  transition:
    border-color 0.2s,
    background 0.2s,
    transform 0.2s;
  border: 1px solid ${(p) => p.border};
  background: ${(p) => p.bg};

  &:hover:not(:disabled) {
    border-color: ${(p) => p.accent};
    transform: translateX(0.25em);
  }

  &:disabled {
    cursor: default;
  }
`;

interface StyledWhyProps {
  accent?: string;
  soft?: string;
}

export const StyledWhy = styled.div<StyledWhyProps>`
  border-left: 3px solid ${(p) => p.accent};
  padding-left: 0.8em;
  color: ${(p) => p.soft};
  font-size: 0.9em;
  animation: ${slideIn} 0.3s ease both;
`;
