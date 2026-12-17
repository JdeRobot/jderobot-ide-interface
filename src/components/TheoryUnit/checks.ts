import { Check, CheckResult, LiveData, StateMachine, Transition } from "Types";

// Ready made checks for challenge slides. Units can also write their own.

export const isAllowed = (machine: StateMachine, t: Transition) => {
  if (t.from === null) {
    return t.to === machine.initial;
  }
  return machine.edges.some((e) => e.from === t.from && e.to === t.to);
};

export const reportsState = (label = "The robot reports its state"): Check => ({
  label,
  test: (live) => live.transitions.length > 0,
});

export const onlyMachineTransitions = (
  machine: StateMachine,
  label = "Only transitions that exist in the diagram",
): Check => ({
  label,
  test: (live) => {
    const bad = live.transitions.filter((t) => !isAllowed(machine, t));
    if (bad.length > 0) {
      const last = bad[bad.length - 1];
      return { ok: false, failed: true, detail: `${last.from} → ${last.to}` };
    }
    return live.transitions.length > 0;
  },
});

export const transitionWhen = (
  from: string,
  to: string,
  contextKey: string,
  label: string,
): Check => ({
  label,
  test: (live) => {
    const hits = live.transitions.filter((t) => t.from === from && t.to === to);
    const wrong = hits.filter((t) => !t.context?.[contextKey]);
    if (wrong.length > 0) {
      return { ok: false, failed: true };
    }
    return hits.length > 0;
  },
});

export const transitionCount = (
  from: string,
  to: string,
  times: number,
  label: string,
): Check => ({
  label,
  test: (live) => {
    const n = live.transitions.filter(
      (t) => t.from === from && t.to === to,
    ).length;
    return { ok: n >= times, detail: `${Math.min(n, times)}/${times}` };
  },
});

export const reportedValue = (
  key: string,
  predicate: (value: unknown) => boolean,
  label: string,
): Check => ({
  label,
  test: (live) => key in live.values && predicate(live.values[key]),
});

export const runCheck = (check: Check, live: LiveData) => {
  const r: CheckResult = check.test(live);
  return typeof r === "boolean" ? { ok: r, failed: false, detail: "" } : r;
};

export const valueHolds = (
  key: string,
  predicate: (value: number) => boolean,
  seconds: number,
  label: string,
): Check => ({
  label,
  test: (live) => {
    const samples = live.history[key] ?? [];
    if (samples.length === 0) {
      return false;
    }
    // Time since the value last broke the condition
    const last = samples[samples.length - 1];
    const broken = [...samples].reverse().find((s) => !predicate(s.v));
    const start = broken ? broken.t : samples[0].t;
    const held = last.t - start;
    return {
      ok: held >= seconds,
      detail: `${Math.min(held, seconds).toFixed(1)}/${seconds} s`,
    };
  },
});
