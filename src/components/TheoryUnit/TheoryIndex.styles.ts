import styled from "styled-components";

const primaryColor = "#666";

// Same frame as the file explorer: a menu row over a rounded list

export const StyledIndexPanel = styled.div<{ bgColor?: string }>`
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  background-color: ${(p) => p.bgColor ?? primaryColor};
`;

export const StyledIndexMenu = styled.div<{ color?: string }>`
  display: flex;
  align-items: center;
  height: 32px;
  min-height: 32px;
  padding: 0 10px;
  gap: 6px;
  color: ${(p) => p.color ?? primaryColor};
  font-size: 0.85em;
  font-weight: 600;

  & svg {
    height: 18px;
    width: 18px;
  }
`;

export const StyledIndexList = styled.div<{ bgColor?: string }>`
  flex: 1 1 1px;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: none;
  border-radius: 0 20px 20px 0;
  padding: 5px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  background-color: ${(p) => p.bgColor ?? primaryColor};
`;

interface StyledIndexItemProps {
  $color?: string;
  $activeColor?: string;
  $accent?: string;
  $roundness?: number;
  $depth: number;
  $active?: boolean;
}

export const StyledIndexItem = styled.button<StyledIndexItemProps>`
  appearance: none;
  border: 0;
  font: inherit;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 0 8px 0 ${(p) => 8 + 20 * p.$depth}px;
  border-radius: ${(p) => p.$roundness ?? 1}px;
  /* The open slide is marked with a background and an accent, never by
     fading the rest */
  background-color: ${(p) => (p.$active ? p.$activeColor : "transparent")};
  box-shadow: ${(p) =>
    p.$active ? `inset 3px 0 0 ${p.$accent ?? primaryColor}` : "none"};
  color: ${(p) => p.$color ?? primaryColor};

  &:hover {
    background-color: ${(p) => p.$activeColor ?? primaryColor};
  }

  & label {
    cursor: pointer;
    font-size: 0.9em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  & svg {
    height: 18px;
    width: 18px;
    min-width: 18px;
  }
`;

export const StyledIndexSection = styled.div<{ color?: string }>`
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 6px 8px 0;
  color: ${(p) => p.color ?? primaryColor};
  font-size: 0.75em;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;

  & svg {
    height: 16px;
    width: 16px;
  }
`;

export const StyledIndexDivider = styled.div<{ bgColor?: string }>`
  height: 1px;
  margin: 4px 8px;
  background-color: ${(p) => p.bgColor ?? primaryColor};
`;
