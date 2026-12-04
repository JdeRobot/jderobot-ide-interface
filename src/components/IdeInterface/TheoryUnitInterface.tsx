/* eslint-disable react/react-in-jsx-scope */
import { CommsManager } from "jderobot-commsmanager";
import { JSX, useEffect, useRef, useState } from "react";
import { Group, useDefaultLayout } from "react-resizable-panels";

import { FileEditor, StatusBar } from "Components";
import {
  Entry,
  ExtraApi,
  ExtraSnippets,
  Layout,
  LiveData,
  Options,
  Runner,
  StatusBarComponents,
  TheoryUnit,
  ViewersEntry,
} from "Types";
import {
  OptionsProvider,
  publish,
  subscribe,
  unsubscribe,
  useTheme,
} from "Utils";
import TheoryDeck from "../TheoryUnit/TheoryDeck";
import TheoryIndex from "../TheoryUnit/TheoryIndex";
import { useUnitProgress } from "../TheoryUnit/progress";
import {
  StyledHeadlessPanel,
  StyledIdeGrid,
  StyledMonocolorSplashIcon,
  StyledPanel,
  StyledSeparator,
} from "./IdeInterface.styles";
import ViewersContainer from "./ViewersContainer";

interface TheoryUnitInterfaceProps {
  commsManager: CommsManager | null;
  project: string;
  api: ExtraApi;
  viewers: ViewersEntry[];
  layout: Layout;
  statusBarComponents: StatusBarComponents;
  options?: Options;
  splashIcon?: JSX.Element;
  baseWorld?: string;
  extraSnippets?: ExtraSnippets;
  unit: TheoryUnit;
  // The file that Run executes, written by the challenges
  codeFile: Entry;
  // Data reported by the robot code and the controls to run it
  live: LiveData;
  runner: Runner;
  openExercise?: (id: string) => void;
  onSlideChange?: (index: number) => void;
}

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

// Layout of a theory unit: its index, the slides or the code, and the tools
const TheoryUnitInterface = ({
  commsManager,
  project,
  api,
  viewers,
  layout,
  statusBarComponents,
  options,
  splashIcon,
  baseWorld,
  extraSnippets,
  unit,
  codeFile,
  live,
  runner,
  openExercise,
  onSlideChange,
}: TheoryUnitInterfaceProps) => {
  const theme = useTheme();
  const { progress, update } = useUnitProgress(unit);
  const [codeOpen, setCodeOpen] = useState(false);
  const codeOpenRef = useRef(false);
  codeOpenRef.current = codeOpen;
  // Content of the code file, undefined until it is read
  const [code, setCode] = useState<string | undefined>(undefined);
  const savedRef = useRef<string | undefined>(undefined);
  const pendingRef = useRef<string | undefined>(undefined);
  const timerRef = useRef<number | null>(null);

  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: "theory-layout-id",
    panelIds:
      layout === "both"
        ? ["index", "content", "viewers"]
        : layout === "only-editor"
          ? ["index", "content"]
          : ["index", "viewers"],
    storage: localStorage,
  });

  const read = async () => {
    const content: string = await api.file
      .get(project, codeFile)
      .catch(() => "");
    savedRef.current = content;
    setCode(content);
  };

  // Writes the code changed in the slides, only when it changed
  const flush = async () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const content = pendingRef.current;
    pendingRef.current = undefined;
    if (content === undefined || content === savedRef.current) {
      return;
    }
    savedRef.current = content;
    await api.file.save(project, codeFile, content);
  };

  const changeCode = (content: string) => {
    setCode(content);
    pendingRef.current = content;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(flush, 1000);
  };

  useEffect(() => {
    read();
    // Run executes the code file whatever is open
    publish("currentFile", { file: codeFile });

    // While the slides are open they answer the save request of Run,
    // the standard editor does it when it is open
    const onAutoSave = async () => {
      if (!codeOpenRef.current) {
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

  useEffect(() => {
    onSlideChange?.(progress.slide);
  }, [progress.slide]);

  const openCode = async () => {
    if (!codeOpen) {
      await flush();
      setCodeOpen(true);
    }
  };

  const openSlide = async (index: number) => {
    if (codeOpen) {
      // The slides pick up what was written in the editor
      await saveOpenEditor();
      setCode(undefined);
      setCodeOpen(false);
      await read();
    }
    if (index !== progress.slide) {
      update({ slide: index, step: 0 });
    }
  };

  if (splashIcon === undefined) {
    splashIcon = (
      <StyledMonocolorSplashIcon
        color={theme.palette.primary}
        viewBox="0 0 200 200"
      />
    );
  }

  const Separator = (
    <StyledSeparator
      bg={theme.palette?.primary}
      hover={theme.palette?.secondary}
    />
  );

  return (
    <OptionsProvider options={options}>
      <StyledIdeGrid id="styled-ide-container" bgColor={theme.palette?.primary}>
        <Group
          orientation="horizontal"
          style={{ gridArea: "content" }}
          defaultLayout={defaultLayout}
          onLayoutChanged={onLayoutChanged}
        >
          <StyledHeadlessPanel
            collapsible
            minSize="10%"
            defaultSize="18%"
            id="index"
          >
            <TheoryIndex
              unit={unit}
              slide={progress.slide}
              done={progress.done}
              codeName={codeFile.name}
              codeOpen={codeOpen}
              onSlide={openSlide}
              onCode={openCode}
            />
          </StyledHeadlessPanel>
          {Separator}
          {layout === "only-viewers" || (
            <StyledPanel minSize="25%" id="content">
              {codeOpen ? (
                <FileEditor
                  currentFile={codeFile}
                  changeCurrentFile={() => {}}
                  currentProjectname={project}
                  autosave={true}
                  manager={commsManager}
                  api={api}
                  extraEditors={[]}
                  splashIcon={splashIcon}
                  options={options}
                  extraSnippets={extraSnippets}
                  layout={layout}
                />
              ) : code === undefined ? (
                <></>
              ) : (
                <TheoryDeck
                  unit={unit}
                  progress={progress}
                  updateProgress={update}
                  code={code}
                  onCodeChange={changeCode}
                  onOpenCode={openCode}
                  live={live}
                  runner={runner}
                  openExercise={openExercise}
                  layout={layout}
                />
              )}
            </StyledPanel>
          )}
          {layout === "both" && <>{Separator}</>}
          <ViewersContainer
            viewers={viewers}
            splashIcon={splashIcon}
            layout={layout}
          />
        </Group>
        <StatusBar
          project={project}
          viewers={viewers}
          commsManager={commsManager}
          extraComponents={statusBarComponents}
          api={api}
          baseWorld={baseWorld}
        />
      </StyledIdeGrid>
    </OptionsProvider>
  );
};

export default TheoryUnitInterface;
