import { createContext, useContext } from "react";
import type { IdeContext } from "Types";

const defaultContext: IdeContext = {
  id: "id",
  name: "project",
  manager: null,
  loading: false,
  tools: [],
  world: {
    set: async () => {},
    resource: undefined,
  },
  layout: {
    set: async () => {},
    resource: "both",
  },
  user: {
    set: async () => {},
    resource: "",
  },
  toggleTools: {
    set: async () => {},
    resource: "",
    list: () => [],
  },
  file: {
    set: () => {},
  },
  connect: async () => {},
  availableWorlds: [],
  execution: {
    execute: async () => {},
    reset: async () => {},
    kill: async () => {},
  }
};

export const ideContext = createContext(defaultContext);
const useIDE = () => useContext(ideContext);

export default useIDE;
