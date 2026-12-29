import React, { useEffect, useState } from "react";
import { Sample, SlideContext, Theme, Visual } from "Types";
import { rich } from "./rich";
import { lineColor, mutedColor, useTheme } from "Utils";
import {
  StyledAxis,
  StyledCaption,
  StyledFigure,
  StyledFrame,
  StyledFramesStage,
  StyledPlot,
  StyledTarget,
  StyledTick,
} from "./Visuals.styles";

// Ready made visuals for the "visual" field of a slide

const Frames = ({
  images,
  captions,
  index,
}: {
  images: string[];
  captions?: string[];
  index: number;
}) => {
  const theme = useTheme();
  return (
    <StyledFigure>
      <StyledFramesStage>
        {images.map((src, i) => (
          <StyledFrame
            key={src + i}
            src={src}
            alt={captions?.[i] ?? ""}
            $on={i === index}
          />
        ))}
      </StyledFramesStage>
      {captions?.[index] && (
        <StyledCaption soft={mutedColor(theme)}>
          {rich(captions[index])}
        </StyledCaption>
      )}
    </StyledFigure>
  );
};

const LoopingFrames = ({
  images,
  captions,
  interval,
}: {
  images: string[];
  captions?: string[];
  interval: number;
}) => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % images.length),
      interval,
    );
    return () => window.clearInterval(timer);
  }, [images.length, interval]);
  return <Frames images={images} captions={captions} index={index} />;
};

/**
 * An animation made of images (png, jpg, gif or svg), one per step of the
 * slide. With `interval` (ms) the images loop on their own instead.
 */
export const frames = (
  images: string[],
  options: { captions?: string[]; interval?: number } = {},
): Visual => {
  const { captions, interval } = options;
  if (interval) {
    return (
      <LoopingFrames images={images} captions={captions} interval={interval} />
    );
  }
  const frameOfStep = (ctx: SlideContext) => (
    <Frames
      images={images}
      captions={captions}
      index={Math.min(ctx.step, images.length - 1)}
    />
  );
  return frameOfStep;
};

// One colour of the theme per line of the plot
const seriesColor = ({ palette }: Theme, index: number) => {
  const colors = [
    palette.primary,
    palette.progressBar.color,
    palette.success,
    palette.error,
  ];
  return colors[index % colors.length];
};

const W = 600;
const H = 300;
const PAD = 36;

const LivePlot = ({
  series,
  window,
  target,
  min,
  max,
}: {
  series: { key: string; samples: Sample[] }[];
  window: number;
  target?: number;
  min?: number;
  max?: number;
}) => {
  const theme = useTheme();
  const all = series.flatMap((s) => s.samples);
  const tEnd = all.length ? Math.max(...all.map((s) => s.t)) : window;
  const tStart = Math.max(0, tEnd - window);
  const visible = all.filter((s) => s.t >= tStart);
  const values = visible.map((s) => s.v).concat(target ?? []);
  let lo = min ?? (values.length ? Math.min(...values) : 0);
  let hi = max ?? (values.length ? Math.max(...values) : 1);
  if (hi - lo < 1e-6) {
    lo -= 1;
    hi += 1;
  }
  const x = (t: number) => PAD + ((t - tStart) / window) * (W - 2 * PAD);
  const y = (v: number) => H - PAD - ((v - lo) / (hi - lo)) * (H - 2 * PAD);

  return (
    <StyledFigure>
      <StyledPlot
        altBg={theme.palette.bgLight}
        border={lineColor(theme)}
        roundness={theme.roundness}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <StyledAxis
          border={lineColor(theme)}
          x1={PAD}
          y1={H - PAD}
          x2={W - PAD}
          y2={H - PAD}
        />
        <StyledAxis
          border={lineColor(theme)}
          x1={PAD}
          y1={PAD}
          x2={PAD}
          y2={H - PAD}
        />
        <StyledTick
          soft={mutedColor(theme)}
          x={PAD - 6}
          y={y(hi) + 4}
          textAnchor="end"
        >
          {+hi.toFixed(2)}
        </StyledTick>
        <StyledTick
          soft={mutedColor(theme)}
          x={PAD - 6}
          y={y(lo) + 4}
          textAnchor="end"
        >
          {+lo.toFixed(2)}
        </StyledTick>
        <StyledTick
          soft={mutedColor(theme)}
          x={W - PAD}
          y={H - PAD + 18}
          textAnchor="end"
        >
          {tEnd.toFixed(1)} s
        </StyledTick>
        {target !== undefined && (
          <StyledTarget
            soft={mutedColor(theme)}
            x1={PAD}
            x2={W - PAD}
            y1={y(target)}
            y2={y(target)}
          />
        )}
        {series.map((s, i) => (
          <polyline
            key={s.key}
            fill="none"
            stroke={seriesColor(theme, i)}
            strokeWidth={2.5}
            points={s.samples
              .filter((p) => p.t >= tStart)
              .map((p) => `${x(p.t)},${y(p.v)}`)
              .join(" ")}
          />
        ))}
      </StyledPlot>
      <StyledCaption soft={mutedColor(theme)}>
        {series.map((s, i) => {
          const last = s.samples[s.samples.length - 1];
          return (
            <span key={s.key} style={{ color: seriesColor(theme, i) }}>
              {s.key}
              {last ? ` = ${+last.v.toFixed(3)}` : " (no data yet)"}
            </span>
          );
        })}
      </StyledCaption>
    </StyledFigure>
  );
};

/**
 * Live plot of numbers sent with WebGUI.report(key, value) by the student code.
 * `window` is the visible time span in seconds and `target` draws a reference line.
 */
export const livePlot = (
  keys: string[],
  options: {
    window?: number;
    target?: number;
    min?: number;
    max?: number;
  } = {},
): ((ctx: SlideContext) => React.JSX.Element) => {
  const plotOfLive = (ctx: SlideContext) => (
    <LivePlot
      series={keys.map((key) => ({
        key,
        samples: ctx.live.history[key] ?? [],
      }))}
      window={options.window ?? 20}
      target={options.target}
      min={options.min}
      max={options.max}
    />
  );
  return plotOfLive;
};
