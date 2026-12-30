import { useCallback, useState } from "react";
import { TheoryUnit, UnitSummary } from "Types";

// What the student did in a unit. It is a per browser convenience only.
export interface UnitProgress {
  slide: number;
  step: number;
  done: Record<number, boolean>;
  scores: Record<number, number>;
  seen: Record<number, boolean>;
  // The challenge whose code is in the code file
  active: number;
}

export const storageKey = (unit: TheoryUnit) => `ra-theory-${unit.id}`;

export const loadStored = (name: string) => {
  try {
    return JSON.parse(window.localStorage.getItem(name) ?? "{}");
  } catch {
    return {};
  }
};

export const store = (name: string, data: object) => {
  try {
    window.localStorage.setItem(name, JSON.stringify(data));
  } catch {
    return;
  }
};

const load = (unit: TheoryUnit): UnitProgress => {
  const stored = loadStored(storageKey(unit));
  return {
    slide: Math.min(stored.slide ?? 0, unit.slides.length - 1),
    step: stored.step ?? 0,
    done: stored.done ?? {},
    scores: stored.scores ?? {},
    seen: stored.seen ?? {},
    active:
      stored.active ?? unit.slides.findIndex((s) => s.type === "challenge"),
  };
};

// Single source of the progress, shared by the index and the deck
export const useUnitProgress = (unit: TheoryUnit) => {
  const [progress, setProgress] = useState<UnitProgress>(() => load(unit));

  const update = useCallback(
    (change: Partial<UnitProgress>) =>
      setProgress((current) => {
        const next = { ...current, ...change };
        next.seen = next.seen[next.slide]
          ? next.seen
          : { ...next.seen, [next.slide]: true };
        store(storageKey(unit), next);
        return next;
      }),
    [unit],
  );

  return { progress, update };
};

// The world of a slide is the last one set up to it, if any
export const slideWorld = (unit: TheoryUnit, index: number) => {
  for (let i = index; i >= 0; i--) {
    if (unit.slides[i].world) {
      return unit.slides[i].world;
    }
  }
  return undefined;
};

// What the finish slide tells about the unit
export const unitSummary = (
  unit: TheoryUnit,
  { seen, done, scores }: UnitProgress,
): UnitSummary => {
  const quizIndex = unit.slides.findIndex((s) => s.type === "quiz");
  const quiz = unit.slides[quizIndex];
  return {
    seen: Object.keys(seen).length,
    total: unit.slides.length,
    challenges: unit.slides.flatMap((s, i) =>
      s.type === "challenge" ? [{ title: s.title, passed: !!done[i] }] : [],
    ),
    quiz:
      quiz?.type === "quiz"
        ? { score: scores[quizIndex] ?? 0, total: quiz.questions.length }
        : null,
  };
};
