import React, { useRef, useState } from "react";
import PauseRoundedIcon from "@mui/icons-material/PauseRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import SkipNextRoundedIcon from "@mui/icons-material/SkipNextRounded";

// Clock of an animation told in stages. It stops a moment at the end of
// every stage, it can be paused and it can finish the stage on screen
export const useStepper = (hold = 2) => {
  const [playing, setPlaying] = useState(true);
  const [fast, setFast] = useState(false);
  const s = useRef({
    clock: 0,
    prev: 0,
    stage: 0,
    held: 0,
    hold: 0,
    skip: false,
    last: 0,
    playing: true,
    fast: false,
  }).current;
  s.playing = playing;
  s.fast = fast;

  // Moves the clock and returns how much it moved this frame
  const advance = (dt: number) => {
    if (s.skip) {
      s.hold = 0;
    } else if (s.hold > 0 && s.playing) {
      s.hold -= dt;
    }
    const running = s.skip || (s.playing && s.hold <= 0);
    const d = running ? dt * (s.skip ? 10 : s.fast ? 3 : 1) : 0;
    s.prev = s.clock;
    s.clock += d;
    return d;
  };

  // Tells the stage on screen and returns its caption
  const report = (stage: number, caps: string[]) => {
    s.last = caps.length - 1;
    if (stage > s.stage) {
      // The pause shows the end of the stage that just finished
      s.held = s.stage;
      s.stage = stage;
      s.hold = hold;
      s.clock = s.prev;
      if (s.skip) {
        s.skip = false;
        setPlaying(false);
      }
    }
    const k = Math.min(s.hold > 0 ? s.held : s.stage, caps.length - 1);
    return `Step ${k + 1} of ${caps.length} · ${caps[k]}`;
  };

  const restart = () => {
    Object.assign(s, {
      clock: 0,
      prev: 0,
      stage: 0,
      held: 0,
      hold: 0,
      skip: false,
    });
    setPlaying(true);
  };

  const toggle = () => {
    s.hold = 0;
    setPlaying(!playing);
  };

  // Finish the stage on screen and stop at its end
  const step = () => {
    if (s.stage >= s.last) {
      s.hold = 0;
      setPlaying(true);
      return;
    }
    s.skip = true;
    setPlaying(false);
  };

  return { s, advance, report, restart, toggle, step, playing, fast, setFast };
};

type Stepper = ReturnType<typeof useStepper>;

export const PlayButton = ({
  playing,
  onClick,
}: {
  playing: boolean;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    title={playing ? "Pause" : "Play"}
    aria-label={playing ? "Pause" : "Play"}
  >
    {playing ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}
  </button>
);

export const RestartButton = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} title="Restart" aria-label="Restart">
    <ReplayRoundedIcon />
  </button>
);

// Buttons of the clock
export const StepperButtons = ({
  stepper,
}: {
  stepper: Pick<Stepper, "playing" | "fast" | "toggle" | "step" | "setFast">;
}) => (
  <>
    <PlayButton playing={stepper.playing} onClick={stepper.toggle} />
    <button onClick={stepper.step} title="Next step" aria-label="Next step">
      <SkipNextRoundedIcon />
    </button>
    <button
      aria-pressed={stepper.fast}
      onClick={() => stepper.setFast(!stepper.fast)}
    >
      Fast
    </button>
  </>
);
