import { CommsManager, states } from "jderobot-commsmanager";
import JSZip from "jszip";
import React, { useEffect, useReducer, useRef, type RefObject } from "react";
import type { Entry, IdeFullContextStates, Layout, ViewersEntry } from "Types";
import { publish, subscribe, unsubscribe, useError } from "./";
import { ideContext as IdeContext } from "./ideContext";
import { compareZips, getLanguage, getToolsUtils, mergeZips } from "./ideUtils";

enum IdeContextActions {
  LAYOUT_CHANGE = "changed_layout",
  USER_CHANGE = "changed_user",
  WORLD_CHANGE = "changed_world",
  WORLD_LIST_CHANGE = "changed_world_list",
  MANAGER_UPDATE = "update_manager",
  STATE_UPDATE = "update_state",
  DO_ACTION = "start_loading",
  END_ACTION = "stop_loading",
  FILE_CHANGE = "file_change",
  FILE_EXECUTE = "file_execute",
  TOGGLE_TOOL = "toggle_tool",
  CHANGE_DRIVERS = "changed_drivers",
  TOOL_VISIBILITY = "toggle_tool_visibility",
}

interface IdeContextAction {
  type: IdeContextActions;
  manager?: CommsManager;
  world?: string;
  ram_state?: string;
  availableWorlds?: string[];
  layout?: Layout;
  drivers?: string[];
  toolId?: string;
  toggleTool?: string;
  user?: string;
  openFile?: Entry;
  runningContent?: JSZip;
}

const initialState: IdeFullContextStates = {
  loading: false,
  availableWorlds: [],
  layout: "both",
  manager: null,
  ram_state: states.IDLE,
  drivers: [],
};

interface IdeProviderProps {
  id: string;
  name: string;
  supportedLangEntrypoints: string[];
  extraEntrypoints: string[];
  supportedTools: ViewersEntry[];
  analytics?: {
    execution?: (id: string, event: string) => void;
  };
  listWorlds: (project: string) => Promise<string[]>;
  setManagerAddress: () => Promise<string|undefined>;
  getUserZip: (id: string, entrypoint: Entry, user?: string) => Promise<JSZip>;
  getExtraZip: (
    id: string,
    entrypoint: Entry,
    language?: string,
  ) => Promise<JSZip>;
  getWorldConfig: (id: string, world: string) => Promise<any>;
  children?: React.ReactNode;
}

export const IdeProvider = ({
  id,
  name,
  extraEntrypoints,
  supportedLangEntrypoints,
  supportedTools,
  analytics,
  listWorlds,
  setManagerAddress,
  getUserZip,
  getExtraZip,
  getWorldConfig,
  children,
}: IdeProviderProps) => {
  const { warning, error } = useError();
  const [ideState, dispatch] = useReducer(reducer, initialState);
  const toggleTools = getToolsUtils(ideState.drivers);

  const isCodeUpdatedRef = useRef<boolean>(false);
  const hasTriedToConnect = useRef(false);
  const timeoutRef = useRef<number | null>(null);
  const connectTimeoutRef = useRef<number | null>(null);
  const saveTimeoutRef = useRef<number | null>(null);

  function reducer(state: IdeFullContextStates, action: IdeContextAction) {
    switch (action.type) {
      case IdeContextActions.LAYOUT_CHANGE: {
        return {
          ...state,
          layout: action.layout ?? "both",
        };
      }
      case IdeContextActions.TOGGLE_TOOL: {
        if (action.toggleTool === undefined) {
          return state;
        }

        // Get old group visibility
        let oldVis = true;
        for (const driver of state.drivers) {
          //TODO: review if this works
          if (driver.name === state.toggleTool) {
            oldVis = driver.active;
          }
        }

        const nextDrivers = state.drivers.map((driver) => {
          if (driver.name === action.toggleTool) {
            return {
              ...driver,
              active: oldVis,
            };
          } else {
            return driver;
          }
        });

        return {
          ...state,
          toggleTool: action.toggleTool,
          drivers: nextDrivers,
        };
      }
      case IdeContextActions.TOOL_VISIBILITY: {
        if (action.toolId === undefined) {
          return state;
        }
        const nextDrivers = state.drivers.map((driver) => {
          if (driver.id === action.toolId) {
            return {
              ...driver,
              active: !driver.active,
            };
          } else {
            return driver;
          }
        });

        return {
          ...state,
          drivers: nextDrivers,
        };
      }
      case IdeContextActions.CHANGE_DRIVERS: {
        const drivers = action.drivers ?? [];
        const tools = [];
        for (const driver of drivers) {
          for (const supportedTool of supportedTools) {
            if (supportedTool.id === driver) {
              tools.push(supportedTool);
            }
          }
        }
        return {
          ...state,
          drivers: tools.sort((a, b) => a.order - b.order),
        };
      }
      case IdeContextActions.USER_CHANGE: {
        return {
          ...state,
          user: action.user,
        };
      }
      case IdeContextActions.WORLD_CHANGE: {
        console.log("Change World", action.world);
        return {
          ...state,
          world: action.world,
        };
      }
      case IdeContextActions.WORLD_LIST_CHANGE: {
        return {
          ...state,
          availableWorlds: action.availableWorlds ?? [],
        };
      }
      case IdeContextActions.MANAGER_UPDATE: {
        return {
          ...state,
          manager: action.manager ?? null,
        };
      }
      case IdeContextActions.STATE_UPDATE: {
        return {
          ...state,
          ram_state: action.ram_state ?? states.IDLE,
        };
      }
      case IdeContextActions.DO_ACTION: {
        return {
          ...state,
          loading: true,
        };
      }
      case IdeContextActions.END_ACTION: {
        return {
          ...state,
          loading: false,
        };
      }
      case IdeContextActions.FILE_CHANGE: {
        return {
          ...state,
          openFile: action.openFile,
        };
      }
      case IdeContextActions.FILE_EXECUTE: {
        return {
          ...state,
          runningFile: { file: state.openFile, content: action.runningContent },
        };
      }
    }
    throw Error("Unknown action: " + action.type);
  }

  const clearTimeouts = (timeoutsRef: RefObject<number | null>[]) => {
    for (const element of timeoutsRef) {
      if (element.current) {
        window.clearTimeout(element.current);
      }
    }
  };

  const getWorldList = async (project: string) => {
    const list = await listWorlds(project);
    dispatch({
      type: IdeContextActions.WORLD_LIST_CHANGE,
      availableWorlds: list,
    });
  };

  const updateState = (e: unknown) => {
    const T = CustomEvent<{ detail: unknown }>;
    if (e instanceof T && e.detail.state) {
      dispatch({
        type: IdeContextActions.STATE_UPDATE,
        ram_state: e.detail.state,
      });

      // Reset world list
      if (e.detail.state == states.IDLE) {
        console.log("Reset world list");
        dispatch({ type: IdeContextActions.WORLD_LIST_CHANGE });
      }
    }
  };

  const onAutoSaveCompleted = () => {
    isCodeUpdatedRef.current = true;
  };

  useEffect(() => {
    subscribe("CommsManagerStateChange", updateState);
    subscribe("autoSaveCompleted", onAutoSaveCompleted);

    return () => {
      unsubscribe("CommsManagerStateChange", updateState);
      unsubscribe("autoSaveCompleted", onAutoSaveCompleted);

      if (hasTriedToConnect.current) {
        const currManager = CommsManager.getInstance();
        if (currManager) {
          currManager.disconnect();
          CommsManager.deleteInstance();
          dispatch({ type: IdeContextActions.MANAGER_UPDATE });
        }
      }

      clearTimeouts([timeoutRef, connectTimeoutRef, saveTimeoutRef]);
    };
  }, []);

  useEffect(() => {
    if (ideState.manager && ideState.world) {
      startWorld(ideState.world);
    }
  }, [ideState.manager, ideState.world]);

  useEffect(() => {
    if (ideState.manager && ideState.availableWorlds.length > 0) {
      const world = ideState.availableWorlds[0];
      setWorld(world);
    }
  }, [ideState.manager, ideState.availableWorlds]);

  const connect = (desiredState?: string, callback?: () => void) => {
    startLoading();
    connectWithRetry(desiredState, callback);
  };

  const connectWithRetry = async (
    desiredState?: string,
    callback?: () => void,
  ) => {
    try {
      const ramAddress: string | undefined = await setManagerAddress();
      const currManager = CommsManager.getInstance(
        ramAddress ?? "ws://127.0.0.1:7163/manager",
        onManagerClose,
      );
      hasTriedToConnect.current = true;
      await currManager.connect();
      await getWorldList(id);
      console.log("Connected!", currManager.getState());
      dispatch({
        type: IdeContextActions.MANAGER_UPDATE,
        manager: currManager,
      });
      stopLoading();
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

  const onManagerClose = () => {
    clearTimeouts([timeoutRef, connectTimeoutRef]);
    hasTriedToConnect.current = false;
    CommsManager.deleteInstance();
    stopLoading();
    dispatch({ type: IdeContextActions.MANAGER_UPDATE });
    dispatch({ type: IdeContextActions.WORLD_CHANGE });
    dispatch({ type: IdeContextActions.CHANGE_DRIVERS });
    dispatch({ type: IdeContextActions.STATE_UPDATE });
    dispatch({ type: IdeContextActions.WORLD_LIST_CHANGE });
  };

  const waitManagerState = async (state: string, callback: () => void) => {
    const currManager = CommsManager.getInstance();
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

  const executionAnalytics = (event: string) => {
    if (analytics?.execution !== undefined) {
      analytics.execution(id, event);
    }
  };

  const pause = async () => {
    const manager = ideState.manager;

    startLoading();
    executionAnalytics("stop_execution");
    try {
      await manager.pause();
      console.log("App paused correctly!");
    } catch (e: unknown) {
      console.error("Error pausing app: " + (e as Error).message);
      error("Failed to stop the application. See the traces in the terminal.");
    }
    stopLoading();
  };

  const resume = async () => {
    const manager = ideState.manager;

    executionAnalytics("resume_execution");
    try {
      await manager.resume();
      console.log("App resumed correctly!");
    } catch (e: unknown) {
      console.error("Error resuming app: " + (e as Error).message);
      error(
        "Failed to resume the application. See the traces in the terminal.",
      );
    }
  };

  const play = async (zip: JSZip) => {
    const manager = ideState.manager;
    const entrypoint = ideState.openFile;

    // Convert the blob to base64 using FileReader
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64data = reader.result; // Get the zip in base64
      // Send the base64 encoded blob
      if (base64data && entrypoint) {
        const entrypoints = [`/workspace/code/${entrypoint.path}`];
        extraEntrypoints.forEach((entrypoint) => {
          entrypoints.push(entrypoint);
        });

        const lint_files = extraEntrypoints;
        try {
          await manager.run(
            entrypoints,
            [entrypoint.path].concat(lint_files),
            base64data as string,
          );

          executionAnalytics("start_execution");
        } catch {
          error(
            "Failed to run the application. See the traces in the terminal.",
          );
          return;
        }
        console.log("App started successfully");
      }
    };

    zip.generateAsync({ type: "blob" }).then(function (content: Blob) {
      reader.readAsDataURL(content);
    });
  };

  const startWorld = async (world: string) => {
    const manager = ideState.manager;
    let config;

    try {
      config = await getWorldConfig(id, world);
    } catch (e: unknown) {
      if (e instanceof Error) {
        console.error("Unable to retrieve world config: " + e.message);
        error("Unable to retrieve world config: " + e.message);
      }
      return;
    }

    await manager.launchWorld(config.world);
    console.log("World launched!");
    dispatch({
      type: IdeContextActions.CHANGE_DRIVERS,
      drivers: config.drivers,
    });
    await manager.prepareTools(config.tools, config.tools_config);
    console.log("Tools ready!");
  };

  const killWorld = async () => {
    const manager = ideState.manager;

    // Down the RB ladder
    await manager.terminateApplication(false);
    await manager.terminateTools();
    await manager.terminateWorld();
    dispatch({ type: IdeContextActions.WORLD_CHANGE });
    dispatch({ type: IdeContextActions.CHANGE_DRIVERS });
  };

  const download = async (save?: boolean): Promise<void> => {
    const entrypoint = ideState.openFile;

    if (save === undefined) {
      publish("autoSave");
      isCodeUpdatedRef.current = false;
    }

    if (!isCodeUpdatedRef.current) {
      saveTimeoutRef.current = window.setTimeout(download, 100, true);
      return;
    }

    let userZip: JSZip;


    try {
      userZip = await getUserZip(id, entrypoint, ideState.user);
    } catch (e) {
      error("Error running app: failed to retrieve user files");
      if (e instanceof Error) {
        console.error("Error reading: " + e.message);
      }
      return;
    }

    userZip.generateAsync({ type: "blob" }).then(function (content) {
      // Create a download link and trigger download
      const url = window.URL.createObjectURL(content);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `${name}.zip`; // Set the downloaded file's name
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url); // Clean up after the download
    });
  };

  const execute = async (save?: boolean): Promise<void> => {
    const manager = ideState.manager;
    const entrypoint = ideState.openFile;
    const running = ideState.runningFile;
    const state = manager.getState();

    if (state === states.WORLD_READY || state === states.CONNECTED) {
      console.error("Simulation is not ready!");
      warning(
        "Failed to found a running simulation. Please make sure a world is selected.",
      );
      return;
    }

    if (state === states.RUNNING) {
      await pause();
      return;
    }

    if (entrypoint === undefined) {
      error(
        "Failed to run the application. Make sure to select an entrypoint by opening it in the editor.",
      );
      return;
    }

    const language = getLanguage(entrypoint.path.split(".").pop());

    if (
      language === undefined ||
      !supportedLangEntrypoints.includes(language)
    ) {
      error(
        `Failed to run the application. Entrypoint ${entrypoint.path} is not supported.`,
      );
      return;
    }

    if (save === undefined) {
      publish("autoSave");
      isCodeUpdatedRef.current = false;
    }

    if (!isCodeUpdatedRef.current) {
      saveTimeoutRef.current = window.setTimeout(execute, 100, true);
      return;
    }

    let extraZip: JSZip, userZip: JSZip;

    startLoading();

    try {
      userZip = await getUserZip(id, entrypoint, ideState.user);
    } catch (e) {
      error("Error running app: failed to retrieve user files");
      if (e instanceof Error) {
        console.error("Error reading: " + e.message);
      }
      stopLoading();
      return;
    }

    if (state === states.PAUSED) {
      const sameZips = await compareZips(userZip, running.content);
      if (sameZips && running.file === entrypoint) {
        await resume();
        stopLoading();
        return;
      }
    }

    dispatch({ type: IdeContextActions.FILE_EXECUTE, runningContent: userZip });

    try {
      extraZip = await getExtraZip(id, entrypoint, language);
    } catch (e) {
      error("Error running app: failed to retrieve auxiliary files");
      if (e instanceof Error) {
        console.error("Error reading: " + e.message);
      }
      stopLoading();
      return;
    }

    const finalZip = await mergeZips(extraZip, userZip);

    await play(finalZip);
    stopLoading();
  };

  const reset = async () => {
    const manager = ideState.manager;
    const state = manager.getState();

    if (
      state === states.CONNECTED ||
      state === states.IDLE ||
      state === states.WORLD_READY
    ) {
      console.error("Simulation is not ready!");
      warning(
        "Failed to found a running simulation. Please make sure a world is selected.",
      );
      return;
    }

    if (state === states.TOOLS_READY) {
      return;
    }

    executionAnalytics("reset_world");

    startLoading();
    try {
      await manager.terminateApplication();
    } catch {
      error("Failed to reset the application. See the traces in the terminal.");
    }
    stopLoading();

    console.log("App reseted!");
  };

  const kill = async () => {
    const manager = ideState.manager;
    const world = manager.getWorld();

    if (world === undefined || world === "") {
      return;
    }

    const state = manager.getState();

    if (state === states.IDLE || state === states.CONNECTED) {
      console.error("Simulation is not ready!");
      warning(
        "Failed to found a running simulation. Please make sure a world is selected.",
      );
      return;
    }

    executionAnalytics("stop_world");

    startLoading();
    try {
      console.log(state, ideState.ram_state);
      if (state === states.RUNNING || state === states.PAUSED) {
        await killWorld();
      } else if (state === states.TOOLS_READY) {
        await manager.terminateTools();
        await manager.terminateWorld();
        dispatch({ type: IdeContextActions.WORLD_CHANGE });
        dispatch({ type: IdeContextActions.CHANGE_DRIVERS });
      } else {
        await manager.terminateWorld();
        dispatch({ type: IdeContextActions.WORLD_CHANGE });
        dispatch({ type: IdeContextActions.CHANGE_DRIVERS });
      }
    } catch {
      error("Failed to kill the world.");
    }
    stopLoading();
  };

  const startLoading = () => {
    dispatch({ type: IdeContextActions.DO_ACTION });
  };

  const stopLoading = () => {
    setTimeout(() => dispatch({ type: IdeContextActions.END_ACTION }), 500);
    // dispatch({ type: IdeContextActions.END_ACTION });
  };

  const setLayout = (layout: Layout) => {
    dispatch({ type: IdeContextActions.LAYOUT_CHANGE, layout: layout });
  };

  const setUser = (user?: string) => {
    dispatch({ type: IdeContextActions.USER_CHANGE, user: user });
    // userRef.current = user;
    publish("updateExplorer-Code", { project: id });
    publish("resetFileContents");
  };

  const setWorld = async (world: string) => {
    // Launch if new world selected
    if (world !== ideState.world) {
      if (ideState.world) await killWorld();
      dispatch({ type: IdeContextActions.WORLD_CHANGE, world: world });
    }
  };

  const setFile = (file: Entry) => {
    dispatch({ type: IdeContextActions.FILE_CHANGE, openFile: file });
  };

  const setToggleTool = (toolName: string) => {
    dispatch({ type: IdeContextActions.TOGGLE_TOOL, toggleTool: toolName });
    // publish("changeToolGroup", { tool: toolName });
  };

  const setToolState = (id: string) => {
    dispatch({ type: IdeContextActions.TOOL_VISIBILITY, toolId: id });
  };

  const getToolState = (id: string) => {
    for (const driver of ideState.drivers) {
      if (driver.id === id) {
        return driver.active;
      }
    }
    return false;
  };

  return (
    <IdeContext.Provider
      value={{
        id,
        name,
        tools: ideState.drivers,
        ram_state: ideState.ram_state,
        loading: ideState.loading,
        availableWorlds: ideState.availableWorlds,
        manager: ideState.manager,
        connect: connect,
        download: download,
        toolState: {
          set: setToolState,
          get: getToolState,
        },
        file: { set: setFile, resource: ideState.openFile },
        world: { set: setWorld, resource: ideState.world },
        layout: { set: setLayout, resource: ideState.layout },
        user: { set: setUser, resource: ideState.user },
        toggleTools: {
          set: setToggleTool,
          resource: ideState.toggleTool ?? toggleTools[0],
          list: () => toggleTools,
        },
        execution: { execute, reset, kill },
      }}
    >
      {children}
    </IdeContext.Provider>
  );
};
