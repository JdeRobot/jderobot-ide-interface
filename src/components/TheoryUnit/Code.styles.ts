import styled, { css } from "styled-components";
import { tint } from "Utils";
import { MONO } from "./Layout.styles";

interface StyledCodeProps {
  accent?: string;
  border?: string;
  roundness?: number;
}

const codeBox = css<StyledCodeProps>`
  font-family: ${MONO};
  font-size: 0.8em;
  border: 1px solid ${(p) => p.border};
  border-radius: ${(p) => p.roundness}px;
  min-height: 0;

  & .cm-editor {
    outline: none;
  }

  & .cm-scroller {
    font-family: inherit;
    line-height: 1.5;
  }

  & .cm-content {
    padding: 10px 0;
  }

  & .cm-line {
    padding: 0 14px 0 13px;
    border-left: 3px solid transparent;
    transition: background 0.25s;
  }

  /* Gaps the student has to fill */
  & .cm-blank,
  & .cm-blank * {
    color: transparent;
  }

  & .cm-blank {
    background: ${(p) => tint(p.accent, 35)};
    border-bottom: 2px solid ${(p) => p.accent};
  }

  & .cm-line.cm-marked {
    border-left-color: ${(p) => p.accent};
    background: ${(p) => tint(p.accent, 12)};
  }
`;

export const StyledCode = styled.div<StyledCodeProps>`
  ${codeBox}
  overflow: auto;
  flex-shrink: 0;
`;

export const StyledEditor = styled.div<StyledCodeProps>`
  ${codeBox}
  flex: 1;
  overflow: hidden;

  & .cm-theme,
  & .cm-editor {
    height: 100%;
  }

  &:focus-within {
    border-color: ${(p) => p.accent};
  }
`;
