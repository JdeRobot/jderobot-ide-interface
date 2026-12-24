import styled, { css } from "styled-components";
import { DeckColors } from "Types";
import { tint } from "Utils";
import { MONO } from "./Layout.styles";

interface ColorProps {
  $c: DeckColors;
}

export type TokenKind = "kw" | "str" | "num" | "com" | "fn" | "blank";

export const StyledToken = styled.span<ColorProps & { $kind: TokenKind }>`
  ${(p) =>
    p.$kind === "blank"
      ? css`
          color: transparent;
          background: ${tint(p.$c.accent, 35)};
          border-bottom: 2px solid ${p.$c.accent};
        `
      : css`
          color: ${p.$c.code[p.$kind]};
        `}
`;

const codeFont = css`
  font-family: ${MONO};
  font-size: 0.8em;
  line-height: 1.5;
`;

export const StyledCode = styled.pre<ColorProps>`
  ${codeFont}
  margin: 0;
  padding: 10px 0;
  background: ${(p) => p.$c.code.bg};
  border: 1px solid ${(p) => p.$c.line};
  border-radius: ${(p) => p.$c.roundness}px;
  overflow: auto;
  min-height: 0;
  flex-shrink: 0;
`;

export const StyledCodeLine = styled.span<ColorProps & { $hl?: boolean }>`
  display: block;
  padding: 0 14px 0 13px;
  white-space: pre;
  border-left: 3px solid ${(p) => (p.$hl ? p.$c.accent : "transparent")};
  background: ${(p) => (p.$hl ? tint(p.$c.accent, 12) : "transparent")};
  transition: background 0.25s;
`;

// Editable code in challenges, a transparent textarea over the highlighted code

export const StyledEditor = styled.div<ColorProps>`
  ${codeFont}
  position: relative;
  flex: 1;
  min-height: 0;
  background: ${(p) => p.$c.code.bg};
  border: 1px solid ${(p) => p.$c.line};
  border-radius: ${(p) => p.$c.roundness}px;
  overflow: hidden;

  &:focus-within {
    border-color: ${(p) => p.$c.accent};
  }
`;

const editorLayer = css`
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 10px 16px;
  border: 0;
  font: inherit;
  white-space: pre;
  tab-size: 4;
  overflow: auto;
  box-sizing: border-box;
`;

export const StyledEditorCode = styled.pre<ColorProps>`
  ${editorLayer}
  overflow: hidden;
  color: ${(p) => p.$c.text};
  pointer-events: none;
`;

export const StyledEditorLine = styled.span`
  display: block;
`;

export const StyledEditorInput = styled.textarea<ColorProps>`
  ${editorLayer}
  color: transparent;
  caret-color: ${(p) => p.$c.accent};
  background: transparent;
  resize: none;
  outline: none;

  &::selection {
    background: ${(p) => tint(p.$c.accent, 35)};
  }
`;
