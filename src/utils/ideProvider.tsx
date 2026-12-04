import { CommsManager } from "jderobot-commsmanager";
import React, { createContext, useContext, useEffect, useRef, useState, type RefObject } from "react";
import { subscribe, unsubscribe } from "Utils";

interface IdeProviderProps {
  project: string;
  managerAddress: string;
  listWorlds: (project:string) => Promise<string[]>,
  connectExtra: () => void,
  children?: React.ReactNode;
}

type Layout = "only-editor" | "only-viewers" | "both"

export interface IdeContextInt {
  manager: CommsManager | null;
  layout: {
    set: (layout: Layout) => void;
    get: () => Layout;
  }
  connect: (state?: string, callback?: () => void) => Promise<void>
}

const defaultContext: IdeContextInt = {
  manager: null,
};

const IdeContext = createContext(defaultContext);
export const useIde = () => useContext(IdeContext) ?? defaultContext;

export const ThemeProvider = ({ project,managerAddress,listWorlds,connectExtra, children }: IdeProviderProps) => {
  const [worlds, setWorlds] = useState<string[] | undefined>(undefined);
  const [layout, setLayout] = useState<"only-editor" | "only-viewers" | "both">(
    "both",
  );
  const hasTriedToConnect = useRef(false);
  const timeoutRef = useRef<number | null>(null);
  const connectTimeoutRef = useRef<number | null>(null);

  const clearTimeouts = (timeoutsRef: RefObject<number | null>[]) => {
    for (const element of timeoutsRef) {
      if (element.current) {
        window.clearTimeout(element.current);
      }
    }
  };

  const getWorldList = async (project: string) => {
    const list = await listWorlds(project);
    if (list.length === 0) {
      list.push("");
    }

    setWorlds(list);
  };

  const resetWorld = (e: unknown) => {
    const T = CustomEvent<{ detail: unknown }>;
    if (e instanceof T) {
      if (e.detail.state == states.IDLE) {
        setWorlds(undefined);
      }
    }
  };

  useEffect(() => {
    subscribe("CommsManagerStateChange", resetWorld);

    return () => {
      unsubscribe("CommsManagerStateChange", resetWorld);

      if (hasTriedToConnect.current) {
        const currManager = CommsManager.getInstance();
        if (currManager) {
          currManager.disconnect();
          CommsManager.deleteInstance();
          setManager(null);
        }
      }

      clearTimeouts([timeoutRef, connectTimeoutRef]);
    };
  }, []);

  const connectWithRetry = async (
    desiredState?: string,
    callback?: () => void,
  ) => {
    try {
      connectExtra()
      const currManager = CommsManager.getInstance(managerAddress);
      hasTriedToConnect.current = true;
      await currManager.connect();
      getWorldList(project);
      console.log("Connected!", currManager.getState());
      setManager(currManager);
      if (callback) {
        waitManagerState(desiredState ? desiredState : "connected", callback);
      }
    } catch {
      console.log("Connection failed, trying again!");
      timeoutRef.current = window.setTimeout(
        connectWithRetry,
        2000,
        desiredState,
        callback,
      );
    }
  };

  const waitManagerState = async (state: string, callback: () => void) => {
    const currManager = CommsManager.getInstance(managerAddress);
    if (currManager?.getState() === state) {
      callback();
    } else {
      connectTimeoutRef.current = window.setTimeout(
        waitManagerState,
        100,
        state,
        callback,
      );
    }
  };

  return (
    <IdeContext.Provider value={{ manager: manager }}>{children}</IdeContext.Provider>
  );
};
