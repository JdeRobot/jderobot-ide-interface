import type { CommsManager } from "jderobot-commsmanager";
import type JSZip from "jszip";
import type { Entry, ViewersEntry } from "Types";

export type Layout = "only-editor" | "only-viewers" | "both";
export type Resource<T> = {
  set: (resource: T) => void;
  resource: T;
};

export type ArrayResource<T> = Resource<T> & {
  list: () => T[];
};

export type IdeContext = {
  id: string;
  name: string;
  layout: Resource<Layout>;
  user: Resource<string | undefined>;
  world: Resource<string | undefined>;
  file: Resource<Entry | undefined>;
  tools: ViewersEntry[];
  toggleTools: ArrayResource<string>;
  toolState: {
    set: (id: string) => void;
    get: (id: string) => boolean;
  };
  connect: (state?: string, callback?: () => void) => void;
  download: () => Promise<void>;
  execution: {
    execute: () => Promise<void>;
    reset: () => Promise<void>;
    kill: () => Promise<void>;
  };
} & IdeContextStates;

export type IdeContextStates = {
  loading: boolean;
  availableWorlds: string[];
  manager: CommsManager | null;
  ram_state: string;
};

export type IdeInternalContextStates = {
  world?: string;
  layout: Layout;
  drivers: ViewersEntry[];
  toggleTool?: string;
  openFile?: Entry;
  runningFile?: { file: Entry; content: JSZip };
  user?: string;
};

export type IdeFullContextStates = IdeContextStates & IdeInternalContextStates;
