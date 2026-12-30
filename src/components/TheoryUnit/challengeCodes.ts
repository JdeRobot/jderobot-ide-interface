import { useEffect, useState } from "react";
import { TheoryUnit } from "Types";
import { UnitProgress, loadStored, store, storageKey } from "./progress";

const codesKey = (unit: TheoryUnit) => `${storageKey(unit)}-code`;

// Each challenge keeps its own code. The code file holds the one of the
// challenge opened last, maybe changed in the standard editor since then.
export const useChallengeCodes = (
  unit: TheoryUnit,
  { slide, active }: UnitProgress,
  updateProgress: (change: Partial<UnitProgress>) => void,
  code: string,
  onCodeChange: (code: string) => void,
) => {
  const [codes, setCodes] = useState<Record<number, string>>(() => {
    const stored = loadStored(codesKey(unit)) as Record<number, string>;
    const initial: Record<number, string> = {};
    unit.slides.forEach((s, i) => {
      if (s.type === "challenge") {
        initial[i] = stored[i] ?? s.template;
      }
    });
    if (active >= 0 && code.trim()) {
      initial[active] = code;
    }
    store(codesKey(unit), initial);
    return initial;
  });

  // Opening a challenge makes its code the one that Run executes
  useEffect(() => {
    if (unit.slides[slide].type === "challenge") {
      if (active !== slide) {
        updateProgress({ active: slide });
      }
      if (codes[slide] !== code) {
        onCodeChange(codes[slide]);
      }
    }
  }, [slide]);

  const changeCode = (value: string) => {
    const next = { ...codes, [slide]: value };
    setCodes(next);
    store(codesKey(unit), next);
    onCodeChange(value);
  };

  return { slideCode: codes[slide] ?? null, changeCode };
};
