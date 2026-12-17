/* eslint-disable react/react-in-jsx-scope */
import { JSX, useEffect, useRef, useState } from "react";
import { Group, useDefaultLayout } from "react-resizable-panels";

import { FileEditor, StatusBar } from "Components";
import {
  Entry,
  ExtraApi,
  ExtraSnippets,
  LiveData,
  Options,
  StatusBarComponents,
  TheoryUnit,
} from "Types";
import {
  OptionsProvider,
  publish,
  subscribe,
  unsubscribe,
  useIDE,
  useTheme,
} from "Utils";
import TheoryDeck from "../TheoryUnit/TheoryDeck";
import TheoryIndex from "../TheoryUnit/TheoryIndex";
import { useSlideWorld } from "../TheoryUnit/execution";
import { useUnitProgress } from "../TheoryUnit/progress";
import { ViewersContainer } from "./IdeInterface";
import {
  StyledHeadlessPanel,
  StyledIdeGrid,
  StyledMonocolorSplashIcon,
  StyledPanel,
  StyledSeparator,
} from "./IdeInterface.styles";

interface TheoryUnitInterfaceProps {
  api: ExtraApi;
  statusBarComponents: StatusBarComponents;
  options?: Options;
  splashIcon?: JSX.Element;
  extraSnippets?: ExtraSnippets;
  unit: TheoryUnit;
  // The file that Run executes, written by the challenges
  codeFile: Entry;
  // Data reported by the robot code
  live: LiveData;
  // Opens the exercise offered at the end of the unit
  openExercise?: (id: string) => void;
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

// Layout of a theory unit: its index, the slides or the code, and the tools.
// It goes inside an IdeProvider like IdeInterface.
const TheoryUnitInterface = ({
  api,
  statusBarComponents,
  options,
  splashIcon,
  extraSnippets,
  unit,
  codeFile,
  live,
  openExercise,
}: TheoryUnitInterfaceProps) => {
  const theme = useTheme();
  const IDE = useIDE();
  const layout = IDE.layout.resource;
  const { progress, update } = useUnitProgress(unit);
  const [codeOpen, setCodeOpen] = useState(false);
  const codeOpenRef = useRef(false);
  codeOpenRef.current = codeOpen;
  // Content of the code file, undefined until it is read
  const [code, setCode] = useState<string | undefined>(undefined);
  const savedRef = useRef<string | undefined>(undefined);
  const pendingRef = useRef<string | undefined>(undefined);
  const timerRef = useRef<number | null>(null);
  const userRef = useRef(IDE.user.resource);
  userRef.current = IDE.user.resource;

  useSlideWorld(unit, progress.slide);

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
      .get(IDE.id, codeFile, userRef.current)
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
    await api.file.save(IDE.id, codeFile, content, userRef.current);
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
    // Run executes the code file whatever is open
    IDE.file.set(codeFile);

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

  // The code belongs to the user, so it is read again when the user changes
  useEffect(() => {
    if (!codeOpenRef.current) {
      read();
    }
  }, [IDE.user.resource]);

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
                  currentProjectname={IDE.id}
                  autosave={true}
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
                  openExercise={openExercise}
                  layout={layout}
                />
              )}
            </StyledPanel>
          )}
          {layout === "both" && <>{Separator}</>}
          <ViewersContainer splashIcon={splashIcon} layout={layout} />
        </Group>
        <StatusBar extraComponents={statusBarComponents} />
      </StyledIdeGrid>
    </OptionsProvider>
  );
};

export default TheoryUnitInterface;
