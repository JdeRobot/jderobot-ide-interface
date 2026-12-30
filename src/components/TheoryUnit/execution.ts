import { states } from "jderobot-commsmanager";
import { useEffect, useRef } from "react";
import { TheoryUnit } from "Types";
import { useIDE } from "Utils";
import { slideWorld } from "./progress";

const READY = [states.TOOLS_READY, states.RUNNING, states.PAUSED];
const ACTIVE = [states.RUNNING, states.PAUSED];

// Run and Reset of the code, the same actions as the header buttons
export const useRunner = () => {
  const IDE = useIDE();
  return {
    ready: READY.includes(IDE.ram_state) && !IDE.loading,
    running: IDE.ram_state === states.RUNNING,
    run: () => IDE.execution.execute(),
    reset: () => IDE.execution.reset(),
  };
};

// Every slide starts from a clean robot in its own world. Opening a slide
// loads the world it asks for, or the default one, and moving to another
// slide stops the code. A world picked by hand stays until a slide asks
// for a different one.
export const useSlideWorld = (unit: TheoryUnit, slide: number) => {
  const IDE = useIDE();
  const target = slideWorld(unit, slide) ?? IDE.availableWorlds[0];
  const ready = READY.includes(IDE.ram_state);
  const applied = useRef<string | undefined>(undefined);
  const shown = useRef<number | null>(null);

  useEffect(() => {
    if (IDE.manager === null) {
      applied.current = undefined;
    }
  }, [IDE.manager]);

  useEffect(() => {
    const moved = shown.current !== null && shown.current !== slide;
    shown.current = slide;
    if (!ready || target === undefined) {
      return;
    }
    if (target !== applied.current) {
      applied.current = target;
      // Changing the world already stops the code
      if (target !== IDE.world.resource) {
        IDE.world.set(target);
        return;
      }
    }
    if (moved && ACTIVE.includes(IDE.ram_state)) {
      IDE.execution.reset();
    }
  }, [slide, target, ready]);
};
