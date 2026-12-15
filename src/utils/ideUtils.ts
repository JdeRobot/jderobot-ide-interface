import JSZip from "jszip";
import type { ViewersEntry } from "Types";

export const getToolsUtils = (tools: ViewersEntry[]): string[] => {
    let toggleGroup: string | undefined = undefined;
    const groups: string[] = [];

    for (let index = 0; index < tools.length; index++) {
        const element = tools[index];
        if (element.group !== undefined) {
            if (groups.includes(element.group)) {
                toggleGroup = element.group;
            } else {
                groups.push(element.group);
            }
        }
    }

    const toggles = [];

    if (toggleGroup !== undefined) {
        for (let index = 0; index < tools.length; index++) {
            const element = tools[index];
            if (element.group === toggleGroup) {
                toggles.push(element.name);
            }
        }
    }
    return toggles;
};

export const getLanguage = (extension?: string) => {
    const fileTypes = {
        py: "python",
        cpp: "cpp",
    };

    if (extension === undefined) {
        return undefined;
    }

    for (const key in fileTypes) {
        if (key === extension) {
            return fileTypes[key as keyof typeof fileTypes];
        }
    }

    return undefined;
};

export const compareZips = async (zip1: JSZip, zip2: JSZip) => {
    const keys1 = Object.keys(zip1.files);
    const keys2 = Object.keys(zip2.files);
    if (keys1.length !== keys2.length) return false;

    for (const key of keys1) {
        if (!Object.hasOwn(zip2.files, key)) {
            return false;
        }

        if (zip1.files[key].dir && zip2.files[key].dir) continue;
        if (zip1.files[key].dir !== zip2.files[key].dir) return false;

        const value = await zip1.files[key].async("base64");
        const old = await zip2.files[key].async("base64");
        if (value !== old) {
            return false;
        }
    }
    return true;
};

export const mergeZips = async (zip1: JSZip, zip2: JSZip) => {
    let mergeZip = new JSZip();
    for (const zipObject of [zip1, zip2]) {
        mergeZip = await mergeZip.loadAsync(await zipObject.generateAsync({ type: "blob" }), { createFolders: true });
    }
    return mergeZip;
};
