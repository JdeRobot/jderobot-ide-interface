import React, { type ReactNode } from "react";

export interface ExplorerEntry {
  name: string;
  list(project: string, user?: string): Promise<string>;
  file: {
    create(
      project: string,
      location: string,
      name: string,
      user?: string,
    ): Promise<void>;
    get(project: string, path: string, user?: string): Promise<string>;
    rename(
      project: string,
      oldPath: string,
      newPath: string,
      user?: string,
    ): Promise<void>;
    delete(project: string, path: string, user?: string): Promise<void>;
    upload(
      project: string,
      path: string,
      name: string,
      content: string,
      user?: string,
    ): Promise<void>;
  };
  folder: {
    create(
      project: string,
      location: string,
      name: string,
      user?: string,
    ): Promise<void>;
    rename(
      project: string,
      oldPath: string,
      newPath: string,
      user?: string,
    ): Promise<void>;
    delete(project: string, path: string, user?: string): Promise<void>;
  };
  modals?: {
    createFile?: {
      component: any;
      onCreate(
        project: string,
        location: string,
        user?: string,
        ...args: any[]
      ): Promise<void>;
    };
  };
}

export interface ExtraApi {
  file: {
    save(
      project: string,
      file: Entry,
      content: string,
      user?: string,
    ): Promise<void>;
    get(project: string, file: Entry, user?: string): Promise<string>;
  };
}

export interface ViewersEntry {
  component: ReactNode;
  icon: ReactNode;
  id: string;
  name: string;
  active: boolean;
  order: number;
  group?: string;
}

export interface Entry {
  name: string;
  is_dir: boolean;
  path: string;
  group: string;
  access: boolean;
  binary?: boolean;
  files: Entry[];
}

export interface ExtraEditorProps {
  commsManager: any | null;
  project: string;
  file: Entry;
  changeFile: Function;
  fileContent: string;
  setFileContent: Function;
  contentRef: React.MutableRefObject<string>;
  saveFile: Function;
  language: string;
  zoomLevel: number;
}

export interface EditorsEntry {
  component: any;
  buttons: any[];
  name: string;
  language: string;
  trigger: { group: string; extension: string }[];
}

export type Layout = "only-editor" | "only-viewers" | "both";

export interface StatusBarComponents {
  worldSelector?: any;
  extras: ReactNode[];
}
