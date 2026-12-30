import React, { CSSProperties, ReactNode, RefObject } from "react";
import { lineColor, mutedColor, textColor, useTheme } from "Utils";
import { StyledCanvas } from "../Theory/Canvas.styles";
import {
  StyledCaption,
  StyledChoice,
  StyledInfo,
  StyledLegend,
  StyledMeter,
  StyledPane,
  StyledSim,
  StyledSimBar,
  StyledSlider,
  StyledStage,
  StyledStages,
  StyledSwatch,
  SwatchShape,
} from "./Simulation.styles";

interface Children {
  children?: ReactNode;
}

// Box of an interactive simulation, with its caption, stage and controls
export const TheorySim = ({
  height,
  children,
}: Children & { height?: CSSProperties["height"] }) => (
  <StyledSim style={{ height }}>{children}</StyledSim>
);

// Buttons, sliders and legend below the stage
export const TheorySimBar = ({ children }: Children) => {
  const theme = useTheme();
  return (
    <StyledSimBar
      accent={theme.palette.primary}
      altBg={theme.palette.bgLight}
      bg={theme.palette.bg}
      border={lineColor(theme)}
      color={textColor(theme)}
      roundness={theme.roundness}
      soft={mutedColor(theme)}
    >
      {children}
    </StyledSimBar>
  );
};

// What the animation is doing, above the stage. It moves in when it changes.
// A text that wraps can reserve its lines so the stage does not jump
export const TheoryCaption = ({
  lines = 1,
  children,
}: Children & { lines?: number }) => {
  const theme = useTheme();
  return (
    <StyledCaption
      key={typeof children === "string" ? children : undefined}
      color={textColor(theme)}
      $lines={lines}
    >
      {children}
    </StyledCaption>
  );
};

// Canvas of useStage
export const TheoryStage = ({
  stage,
  cursor,
  onPointerLeave,
}: {
  stage: {
    boxRef: RefObject<HTMLDivElement | null>;
    canvasRef: RefObject<HTMLCanvasElement | null>;
  };
  cursor?: CSSProperties["cursor"];
  onPointerLeave?: () => void;
}) => {
  const theme = useTheme();
  return (
    <StyledStage ref={stage.boxRef} onPointerLeave={onPointerLeave}>
      <StyledCanvas
        ref={stage.canvasRef}
        bg={theme.palette.bg}
        roundness={theme.roundness}
        style={{ cursor }}
      />
    </StyledStage>
  );
};

// Several stages side by side, each one in a pane with its title
export const TheoryStages = ({ children }: Children) => (
  <StyledStages>{children}</StyledStages>
);

export const TheoryPane = ({
  title,
  children,
}: Children & { title: string }) => {
  const theme = useTheme();
  return (
    <StyledPane color={textColor(theme)}>
      <span>{title}</span>
      {children}
    </StyledPane>
  );
};

// Buttons that choose one option
export const TheoryChoice = ({ children }: Children) => (
  <StyledChoice>{children}</StyledChoice>
);

// Slider with its name on the left and its value on the right
export const TheorySlider = ({
  label,
  title,
  value,
  min,
  max,
  step,
  format = (v) => v.toFixed(2),
  onChange,
}: {
  label?: string;
  title?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format?: (value: number) => string;
  onChange: (value: number) => void;
}) => {
  const theme = useTheme();
  return (
    <StyledSlider
      accent={theme.palette.primary}
      color={textColor(theme)}
      title={title}
    >
      {label}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={title ?? label}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <b>{format(value)}</b>
    </StyledSlider>
  );
};

export const TheoryLegend = ({ children }: Children) => (
  <StyledLegend>{children}</StyledLegend>
);

// Colour of an element of the legend, with the shape it has on the canvas
export const TheorySwatch = ({
  color,
  shape = "dot",
}: {
  color?: string;
  shape?: SwatchShape;
}) => {
  const theme = useTheme();
  return (
    <StyledSwatch border={mutedColor(theme)} color={color} $shape={shape} />
  );
};

// Numbers of the simulation, on the right of the bar
export const TheoryInfo = ({ children }: Children) => {
  const theme = useTheme();
  return <StyledInfo color={textColor(theme)}>{children}</StyledInfo>;
};

// Thin progress bar, value from 0 to 1
export const TheoryMeter = ({
  value,
  color,
}: {
  value: number;
  color?: string;
}) => {
  const theme = useTheme();
  return (
    <StyledMeter
      bg={lineColor(theme)}
      color={color ?? theme.palette.primary}
      $value={value}
    />
  );
};
