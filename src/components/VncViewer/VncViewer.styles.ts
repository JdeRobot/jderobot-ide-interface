import styled from "styled-components";

const primaryColor = "#007bff";

interface StyledVNCViewerProps {
    bgColor?: string;
}

export const StyledVNCViewer = styled.div<StyledVNCViewerProps>`
    height: 100%;
    width: 100%;
    background-color: ${p => p.bgColor ?? primaryColor};
`;

export const StyledVNCViewerLoader = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
`;

export const StyledVNCScreen = styled.iframe`
    width: 100%;
    height: 100%;
    border: 0;
`;

interface StyledVNCMsgProps {
    color?: string;
}

export const StyledVNCMsg = styled.h3<StyledVNCMsgProps>`
    color: ${p => p.color ?? primaryColor};
    padding: 3rem;
    text-align: center;
`;

interface StyledTitleProps {
  bg: string;
  color: string;
  roundness?: number;
}

export const Terminal = styled.div<StyledTitleProps>`
  width: 100%;
  height: 100%;
  display: flex;

  background-color: ${(p) => p.bg};

  .xterm {
    padding: 8px;
    flex-grow: 1;
  }

  .xterm-viewport {
    background-color: unset !important;
  }

  .xterm-scrollable-element {
    background-color: unset !important;
    height: 100%;
    width: 100%;
  }

  .vertical {
    .slider {
      left: 6px !important;
      width: 6px !important;
      border-radius: 3px;
    }
  }

  span {
    color: ${(p) => p.color} !important;
  }

  border-radius: ${(p) => p.roundness ?? 1}px;
  overflow: hidden;
  flex-grow: 1;
`;
