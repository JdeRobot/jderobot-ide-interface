import styled, { keyframes } from "styled-components";
import { EASE, StyledColumn, StyledRow } from "./Layout.styles";

const fill = keyframes`
  from {
    stroke-dashoffset: 264;
  }
`;

export const StyledFinish = styled(StyledRow)`
  align-items: center;

  /* The editor panel can be narrow, then the video goes below the score */
  @container (max-width: 700px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

export const StyledScoreRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1.6em;
`;

export const StyledRing = styled.svg`
  width: 7.5em;
  height: 7.5em;
  flex-shrink: 0;

  & circle {
    fill: none;
    stroke-width: 9;
  }
`;

interface StyledRingTrackProps {
  altBg?: string;
}

export const StyledRingTrack = styled.circle<StyledRingTrackProps>`
  stroke: ${(p) => p.altBg};
`;

interface StyledRingFillProps {
  accent?: string;
}

export const StyledRingFill = styled.circle<StyledRingFillProps>`
  stroke: ${(p) => p.accent};
  stroke-linecap: round;
  transform: rotate(-90deg);
  transform-origin: 50% 50%;
  animation: ${fill} 1.2s 0.3s ${EASE} both;
`;

interface StyledRingLabelProps {
  color?: string;
}

export const StyledRingLabel = styled.text<StyledRingLabelProps>`
  fill: ${(p) => p.color};
  font-size: 20px;
  font-weight: 700;
  text-anchor: middle;
`;

interface StyledVideoProps {
  roundness?: number;
}

export const StyledVideo = styled(StyledColumn)<StyledVideoProps>`
  align-self: stretch;
  justify-content: center;

  & iframe {
    width: 100%;
    aspect-ratio: 16 / 9;
    height: auto;
    border: 0;
    border-radius: ${(p) => p.roundness}px;
  }
`;
