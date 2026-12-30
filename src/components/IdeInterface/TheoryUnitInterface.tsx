/* eslint-disable react/react-in-jsx-scope */
import { JSX } from "react";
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
import { OptionsProvider, useIDE, useTheme } from "Utils";
import TheoryDeck from "../TheoryUnit/TheoryDeck";
import TheoryIndex from "../TheoryUnit/TheoryIndex";
import { useSlideWorld } from "../TheoryUnit/execution";
import { useUnitProgress } from "../TheoryUnit/progress";
import { useUnitCode } from "../TheoryUnit/unitCode";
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
  const {
    code,
    change: changeCode,
    open: codeOpen,
    openEditor,
    closeEditor,
  } = useUnitCode(api, codeFile);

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

  const openSlide = async (index: number) => {
    await closeEditor();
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
              onCode={openEditor}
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
                  onOpenCode={openEditor}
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
