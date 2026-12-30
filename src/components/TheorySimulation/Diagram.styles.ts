import styled from "styled-components";

interface StyledDiagramProps {
  color?: string;
}

export const StyledDiagram = styled.svg<StyledDiagramProps>`
  width: 100%;
  height: 100%;
  font-family: inherit;

  & text {
    fill: ${(p) => p.color};
    text-anchor: middle;
  }
`;

interface StyledBoxProps {
  altBg?: string;
  border?: string;
  soft?: string;
  $lit: boolean;
}

export const StyledBox = styled.g<StyledBoxProps>`
  & rect {
    fill: ${(p) => p.altBg};
    stroke: ${(p) => p.border};
    stroke-width: ${(p) => (p.$lit ? 2.5 : 1.5)};
  }

  & text {
    dominant-baseline: middle;
    font-weight: 700;
    font-size: 17px;
  }

  & text + text {
    fill: ${(p) => p.soft};
    font-weight: 400;
    font-size: 13px;
  }
`;

interface StyledWireProps {
  color?: string;
}

export const StyledWire = styled.path<StyledWireProps>`
  stroke: ${(p) => p.color};
  stroke-width: 1.5;
  fill: none;
`;
