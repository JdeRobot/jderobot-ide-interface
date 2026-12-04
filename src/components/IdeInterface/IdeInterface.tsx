/* eslint-disable react/react-in-jsx-scope */
import { CommsManager } from "jderobot-commsmanager";
import { JSX, useEffect, useState } from "react";

import { Explorer, FileEditor, StatusBar } from "Components";
import { EditorsEntry, Entry, ExplorerEntry, ExtraSnippets, Layout, Options, ViewersEntry } from "Types";
import { OptionsProvider, publish, useTheme } from "Utils";

import { ExtraApi, StatusBarComponents } from "Types";
import { Group, useDefaultLayout } from "react-resizable-panels";
import {
  StyledHeadlessPanel,
  StyledIdeGrid,
  StyledMonocolorSplashIcon,
  StyledPanel,
  StyledSeparator,
} from "./IdeInterface.styles";
import ViewersContainer from "./ViewersContainer";

export interface IdeInterfaceStyles {
  bgColor?: string;
}

interface IdeInterfaceProps {
  commsManager: CommsManager | null;
  project: string;
  explorers: ExplorerEntry[];
  api: ExtraApi;
  extraEditors: EditorsEntry[];
  statusBarComponents: StatusBarComponents;
  viewers: ViewersEntry[];
  layout: Layout;
  options?: Options;
  splashIcon?: JSX.Element;
  baseFile?: Entry;
  baseWorld?: string;
  extraSnippets?: ExtraSnippets;
  onCodeChange?: () => void;
}

const IdeInterface = ({
  commsManager,
  project,
  explorers,
  api,
  extraEditors,
  statusBarComponents,
  viewers,
  layout,
  options,
  splashIcon,
  baseFile,
  baseWorld,
  extraSnippets,
  onCodeChange,
}: IdeInterfaceProps) => {
  const theme = useTheme();
  const [currentFile, setCurrentFile] = useState<Entry | undefined>(baseFile);

  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: "main-layout-id",

    panelIds:
      layout === "both"
        ? ["explorers", "editor", "viewers"]
        : layout === "only-editor"
          ? ["explorers", "editor"]
          : ["explorers", "viewers"],

    storage: localStorage,
  });

  useEffect(() => {
    publish("currentFile", { file: currentFile });
  }, [currentFile]);

  if (splashIcon === undefined) {
    splashIcon = <StyledMonocolorSplashIcon color={theme.palette.primary} viewBox="0 0 200 200" />;
  }

  const Separator = <StyledSeparator bg={theme.palette?.primary} hover={theme.palette?.secondary} />;

  return (
    <OptionsProvider options={options}>
      <StyledIdeGrid id="styled-ide-container" bgColor={theme.palette?.primary}>
        <Group
          orientation="horizontal"
          style={{ gridArea: "content" }}
          defaultLayout={defaultLayout}
          onLayoutChanged={onLayoutChanged}
        >
          <StyledHeadlessPanel collapsible minSize="10%" defaultSize="20%" id="explorers">
            {explorers.map(explorer => (
              <Explorer
                key={explorer.name}
                setCurrentFile={setCurrentFile}
                currentFile={currentFile}
                project={project}
                api={explorer}
              />
            ))}
          </StyledHeadlessPanel>
          {Separator}
          {layout === "only-viewers" || (
            <>
              <StyledPanel minSize="25%" id="editor">
                <FileEditor
                  currentFile={currentFile}
                  changeCurrentFile={setCurrentFile}
                  currentProjectname={project}
                  autosave={true}
                  manager={commsManager}
                  api={api}
                  extraEditors={extraEditors}
                  splashIcon={splashIcon}
                  options={options}
                  extraSnippets={extraSnippets}
                  layout={layout}
                  onCodeChange={onCodeChange}
                />
              </StyledPanel>
            </>
          )}
          {layout === "both" && <>{Separator}</>}
          <ViewersContainer viewers={viewers} splashIcon={splashIcon} layout={layout} />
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

export default IdeInterface;
