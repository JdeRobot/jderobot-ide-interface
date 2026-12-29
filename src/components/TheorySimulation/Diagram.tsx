import React, { ReactNode, useId } from "react";
import { DiagramLayer } from "Types";
import { lineColor, mutedColor, textColor, useTheme } from "Utils";
import { StyledBox, StyledDiagram, StyledWire } from "./Diagram.styles";

// Block diagrams with pulses that run along the wires

export const TheoryDiagram = ({
  width,
  height,
  children,
}: {
  width: number;
  height: number;
  children: ReactNode;
}) => {
  const theme = useTheme();
  return (
    <StyledDiagram
      color={textColor(theme)}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
    >
      {children}
    </StyledDiagram>
  );
};

export const DiagramBox = ({
  x,
  y,
  w,
  h,
  title,
  sub,
  lit = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  lit?: boolean;
}) => {
  const theme = useTheme();
  return (
    <StyledBox
      altBg={theme.palette.bgLight}
      border={lit ? theme.palette.primary : lineColor(theme)}
      soft={mutedColor(theme)}
      $lit={lit}
    >
      <rect x={x} y={y} width={w} height={h} rx={8} />
      <text x={x + w / 2} y={y + h / 2 - (sub ? 7 : 0)}>
        {title}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 14}>
          {sub}
        </text>
      )}
    </StyledBox>
  );
};

export const DiagramWire = ({ d }: { d: string }) => {
  const color = mutedColor(useTheme());
  const id = useId();
  return (
    <>
      <marker
        id={id}
        viewBox="0 0 10 10"
        refX={9}
        refY={5}
        markerWidth={7}
        markerHeight={7}
        orient="auto"
      >
        <path d="M0,0 L10,5 L0,10 z" fill={color} />
      </marker>
      <StyledWire color={color} d={d} markerEnd={`url(#${id})`} />
    </>
  );
};

// Dots that run along a wire, several per period for the fast ones
export const DiagramPulses = ({
  path,
  period,
  color,
}: {
  path: string;
  period: number;
  color?: string;
}) => {
  const theme = useTheme();
  const n = period < 0.5 ? 3 : 1;
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} r={5} fill={color ?? theme.palette.secondary}>
          <animateMotion
            dur={`${period * n}s`}
            begin={`${(-i * period).toFixed(2)}s`}
            repeatCount="indefinite"
            path={path}
          />
        </circle>
      ))}
    </>
  );
};

// Levels of an architecture one above the other, each one with its own rate.
// The level of the step is lit and the last one ends in `end`
export const LayersDiagram = ({
  layers,
  end,
  step = -1,
}: {
  layers: DiagramLayer[];
  end: string;
  step?: number;
}) => {
  const height = 30 + layers.length * 120;
  return (
    <TheoryDiagram width={620} height={height + 10}>
      {layers.map((layer, i) => {
        const y = 30 + i * 120;
        const wire = i < layers.length - 1 ? 118 : 104;
        return (
          <g key={layer.title}>
            <DiagramBox
              x={150}
              y={y}
              w={300}
              h={74}
              title={layer.title}
              sub={layer.sub}
              lit={i === step}
            />
            <DiagramWire d={`M300,${y + 74} L300,${y + wire}`} />
            <DiagramPulses
              path={`M300,${y + 76} L300,${y + wire - 2}`}
              period={layer.period}
              color={layer.color}
            />
          </g>
        );
      })}
      <text x={300} y={height + 2} fontSize={14} fontWeight={600}>
        {end}
      </text>
    </TheoryDiagram>
  );
};
