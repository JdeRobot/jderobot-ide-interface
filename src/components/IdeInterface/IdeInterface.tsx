/* eslint-disable react/react-in-jsx-scope */
import { JSX, useEffect, useState } from "react";

import { Button, Explorer, FileEditor, StatusBar, StyledButtonsContainer } from "Components";
import { EditorsEntry, Entry, ExplorerEntry, ExtraSnippets, Layout, Options, type ViewersEntry } from "Types";
import { OptionsProvider, publish, useIDE, useTheme } from "Utils";

import { ExtraApi, StatusBarComponents } from "Types";
import { Group, useDefaultLayout } from "react-resizable-panels";
import {
  RoundedPanel,
  StyledHeadlessPanel,
  StyledIdeGrid,
  StyledMonocolorSplashIcon,
  StyledPanel,
  StyledSeparator,
  StyledSplashViewers,
  StyledViewerMenu,
  ToggleGroup,
} from "./IdeInterface.styles";

export interface IdeInterfaceStyles {
    bgColor?: string;
}

interface IdeInterfaceProps {
    explorers: ExplorerEntry[];
    api: ExtraApi;
    extraEditors: EditorsEntry[];
    statusBarComponents: StatusBarComponents;
    options?: Options;
    splashIcon?: JSX.Element;
    baseFile?: Entry;
    extraSnippets?: ExtraSnippets;
    onCodeChange?: () => void;
}

const IdeInterface = ({
    explorers,
    api,
    extraEditors,
    statusBarComponents,
    options,
    splashIcon,
    baseFile,
    extraSnippets,
    onCodeChange,
}: IdeInterfaceProps) => {
    const theme = useTheme();
    const IDE = useIDE();
    const [currentFile, setCurrentFile] = useState<Entry | undefined>(baseFile);

    const { defaultLayout, onLayoutChanged } = useDefaultLayout({
        id: "main-layout-id",

        panelIds:
            IDE.layout.resource === "both"
                ? ["explorers", "editor", "viewers"]
                : IDE.layout.resource === "only-editor"
                  ? ["explorers", "editor"]
                  : ["explorers", "viewers"],

        storage: localStorage,
    });

    useEffect(() => {
        publish("currentFile", { file: currentFile });
        IDE.file.set(currentFile);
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
                                api={explorer}
                            />
                        ))}
                    </StyledHeadlessPanel>
                    {Separator}
                    {IDE.layout.resource === "only-viewers" || (
                        <>
                            <StyledPanel minSize="25%" id="editor">
                                <FileEditor
                                    currentFile={currentFile}
                                    changeCurrentFile={setCurrentFile}
                                    currentProjectname={IDE.id}
                                    autosave={true}
                                    api={api}
                                    extraEditors={extraEditors}
                                    splashIcon={splashIcon}
                                    options={options}
                                    extraSnippets={extraSnippets}
                                    layout={IDE.layout.resource}
                                    onCodeChange={onCodeChange}
                                />
                            </StyledPanel>
                        </>
                    )}
                    {IDE.layout.resource === "both" && <>{Separator}</>}
                    <ViewersContainer splashIcon={splashIcon} layout={IDE.layout.resource} />
                </Group>
                <StatusBar extraComponents={statusBarComponents} />
            </StyledIdeGrid>
        </OptionsProvider>
    );
};

export default IdeInterface;

export const ViewersContainer = ({ splashIcon, layout }: { splashIcon: JSX.Element; layout: Layout }) => {
    const theme = useTheme();
    const IDE = useIDE();

    let toggleGroup: string | undefined = undefined;
    const groups: string[] = [];

    for (let index = 0; index < IDE.tools.length; index++) {
        const element = IDE.tools[index];
        if (element.group !== undefined) {
            if (groups.includes(element.group)) {
                toggleGroup = element.group;
            } else {
                groups.push(element.group);
            }
        }
    }

    const Separator = (
        <StyledSeparator bg={theme.palette?.primary} hover={theme.palette?.secondary} orientation="horizontal" />
    );

    if (layout === "only-editor") {
        return <></>;
    }

    const visibles = IDE.tools.filter(obj => obj.active).length;
    let actives = 0;

    const valid = (viewer: ViewersEntry) => {
        return toggleGroup === undefined || !(viewer.group === toggleGroup && viewer.name !== IDE.toggleTools.resource);
    };

    return (
        <StyledPanel minSize="25%" id="viewers">
            <StyledViewerMenu bgColor={theme.palette?.primary} style={{ gridArea: "header" }}>
                <StyledButtonsContainer>
                    {IDE.tools.map(viewer => {
                        if (valid(viewer)) {
                            return (
                                <Button
                                    key={viewer.id}
                                    active={viewer.active}
                                    variant="tab"
                                    isLabel={false}
                                    title={`Toggle ${viewer.name}`}
                                    id={`${viewer.name}-toggle`}
                                    onClick={() => IDE.toolState.set(viewer.id)}
                                >
                                    {viewer.icon}
                                </Button>
                            );
                        }
                    })}
                </StyledButtonsContainer>
            </StyledViewerMenu>
            <ToggleGroup orientation="vertical" style={{ gridArea: "content" }}>
                {IDE.tools.map(viewer => {
                    if (valid(viewer)) {
                        if (viewer.active) {
                            actives += 1;
                        }
                        return (
                            <>
                                <RoundedPanel
                                    defaultSize={`${viewer.active ? 100 / visibles :0 }%`}
                                    collapsible
                                    minSize="10%"
                                    id={viewer.active ? viewer.name : `h-${viewer.name}`}
                                >
                                    {viewer.component}
                                </RoundedPanel>
                                {viewer.active && actives < visibles && <>{Separator}</>}
                            </>
                        );
                    }
                })}
                {visibles === 0 && (
                    <StyledSplashViewers bgColor={theme.palette.bg} roundness={theme.viewRoundness}>
                        {splashIcon}
                    </StyledSplashViewers>
                )}
            </ToggleGroup>
        </StyledPanel>
    );
};
