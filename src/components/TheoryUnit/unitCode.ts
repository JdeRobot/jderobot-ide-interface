import { useEffect, useRef, useState } from "react";
import { Entry, ExtraApi } from "Types";
import { publish, subscribe, unsubscribe, useIDE } from "Utils";

const SAVE_DELAY = 1000;

// Waits for the open editor to save, the same request Run makes
const saveOpenEditor = () =>
  new Promise<void>((resolve) => {
    const done = () => {
      unsubscribe("autoSaveCompleted", done);
      resolve();
    };
    subscribe("autoSaveCompleted", done);
    publish("autoSave");
  });

// The code file that Run executes. The slides and the standard editor write
// it in turns: `open` tells that the standard editor has it.
export const useUnitCode = (api: ExtraApi, file: Entry) => {
  const IDE = useIDE();
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  openRef.current = open;
  // Undefined until it is read
  const [code, setCode] = useState<string | undefined>(undefined);
  const savedRef = useRef<string | undefined>(undefined);
  const pendingRef = useRef<string | undefined>(undefined);
  const timerRef = useRef<number | null>(null);
  const savingRef = useRef<Promise<void>>(Promise.resolve());
  const userRef = useRef(IDE.user.resource);
  userRef.current = IDE.user.resource;

  const read = async () => {
    const content: string = await api.file
      .get(IDE.id, file, userRef.current)
      .catch(() => "");
    savedRef.current = content;
    setCode(content);
  };

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Writes the code changed in the slides, only when it changed. It ends when
  // the file is up to date, so Run also waits for a save already on its way.
  const flush = () => {
    stopTimer();
    const content = pendingRef.current;
    pendingRef.current = undefined;
    if (content !== undefined && content !== savedRef.current) {
      savedRef.current = content;
      savingRef.current = savingRef.current
        .catch(() => undefined)
        .then(() => api.file.save(IDE.id, file, content, userRef.current))
        .catch((e) => {
          // Try again with the next save
          savedRef.current = undefined;
          pendingRef.current ??= content;
          throw e;
        });
    }
    return savingRef.current;
  };

  const change = (content: string) => {
    setCode(content);
    pendingRef.current = content;
    stopTimer();
    timerRef.current = window.setTimeout(flush, SAVE_DELAY);
  };

  const openEditor = async () => {
    if (!open) {
      await flush();
      setOpen(true);
    }
  };

  // The slides pick up what was written in the editor
  const closeEditor = async () => {
    if (open) {
      await saveOpenEditor();
      setCode(undefined);
      setOpen(false);
      await read();
    }
  };

  useEffect(() => {
    // Run executes the code file whatever is open
    IDE.file.set(file);

    // While the slides are open they answer the save request of Run,
    // the standard editor does it when it is open
    const onAutoSave = async () => {
      if (!openRef.current) {
        await flush();
        publish("autoSaveCompleted");
      }
    };
    subscribe("autoSave", onAutoSave);
    return () => {
      unsubscribe("autoSave", onAutoSave);
      flush();
    };
  }, []);

  // The code belongs to the user, so it is read again when the user changes
  useEffect(() => {
    if (!openRef.current) {
      read();
    }
  }, [IDE.user.resource]);

  return { code, change, open, openEditor, closeEditor };
};
