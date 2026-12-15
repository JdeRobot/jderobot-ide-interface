// import Editor, { Monaco } from "@monaco-editor/react";
// import { CommsManager } from "jderobot-commsmanager";
// import type { editor } from "monaco-editor";
// import { useEffect, useRef, useState } from "react";
// import { ExtraSnippets } from "Types";
// import { useTheme } from "Utils";
// import { monacoEditorSnippet } from "./extras";
// import { initWebSocketAndStartClient } from "./lsp-client";
// // import { toSocket, WebSocketMessageReader, WebSocketMessageWriter } from 'vscode-ws-jsonrpc';
// import { initialize } from '@codingame/monaco-vscode-api';
// import getLanguagesServiceOverride from "@codingame/monaco-vscode-languages-service-override";
// import "vscode/localExtensionHost";

// const pylint_error: string[] = ["E0401", "E1101"];
// const pylint_warning: string[] = ["W0611"];
// const pylint_convention: string[] = [
//   "C0114",
//   "C0303",
//   "C0304",
//   "C0305",
//   "C0411",
// ];
// const pylint_refactor: string[] = [];
// const pylint_fatal: string[] = [];

// const getMarkerSeverity = (type: string, monaco: Monaco) => {
//   switch (type) {
//     case "refactor":
//     case "convention":
//       return monaco.MarkerSeverity.Info;
//     case "error":
//       return monaco.MarkerSeverity.Error;
//     case "warning":
//     case "fatal":
//       return monaco.MarkerSeverity.Warning;
//     default:
//       return monaco.MarkerSeverity.Error;
//   }
// };


// const FileEditor = ({
//   commsManager,
//   fileContent,
//   setFileContent,
//   saveFile,
//   language,
//   zoomLevel,
//   extraSnippets,
//   onCodeChange,
// }: {
//   commsManager: CommsManager | null;
//   fileContent: string;
//   setFileContent: Function;
//   saveFile: Function;
//   language: string;
//   zoomLevel: number;
//   extraSnippets?: ExtraSnippets;
//   onCodeChange?: () => void;
// }) => {
//   const theme = useTheme();

//   const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
//   const monacoRef = useRef<Monaco | null>(null);

//   const [fontSize, setFontSize] = useState(14);

//   const code_analysis = (message: any) => {
//     if (!editorRef.current || !monacoRef.current) return;

//     const controller = new AbortController();

//     const drawMarker = async () => {
//       if (monacoRef.current === null) return;
//       if (editorRef.current === null) return;
//       const data = message.data;

//       if (!data) return;

//       const model = editorRef.current.getModel();
//       if (model === null) return;

//       const pylint_data = data.pylint_output.map((pylint: any) => {
//         if (monacoRef.current === null) return;
//         return {
//           startLineNumber: pylint.line,
//           startColumn: pylint.column + 1,
//           endLineNumber:
//             pylint.endLine === null ? pylint.column : pylint.endLine,
//           endColumn:
//             pylint.endColumn === null
//               ? model.getLineMaxColumn(pylint.line)
//               : pylint.endColumn,
//           message: pylint.message,
//           severity: getMarkerSeverity(pylint.type, monacoRef.current),
//         };
//       });
//       monacoRef.current.editor.setModelMarkers(model, "owner", pylint_data);
//     };

//     drawMarker();

//     return () => controller.abort();
//   };

//   const code_format = (message: any) => {
//     if (!editorRef.current) return;

//     const data = message.data;

//     if (!data) return;

//     setFileContent(data.formatted_code);
//   };

//   const handleKeyDown = async (event: any) => {
//     if (event.ctrlKey && event.key === "s") {
//       event.preventDefault();
//       saveFile();
//     }
//   };

//   // useEffect(() => {
//   //   const url = "ws://localhost:7163/py_server";
//   //   const webSocket = new WebSocket(url);

//   //   webSocket.onopen = async () => {
//   //     const socket = toSocket(webSocket);
//   //     const reader = new WebSocketMessageReader(socket);
//   //     const writer = new WebSocketMessageWriter(socket);

//   //     const { MonacoLanguageClient } = await import("monaco-languageclient");
//   //     const { ErrorAction, CloseAction } = await import(
//   //       "vscode-languageclient"
//   //     );

//   //     // Initialize language client
//   //     const languageClient = new MonacoLanguageClient({
//   //       name: "Python Language Client",
//   //       clientOptions: {
//   //         documentSelector: ["python"],
//   //         errorHandler: {
//   //           error: () => ({ action: ErrorAction.Continue }),
//   //           closed: () => ({ action: CloseAction.DoNotRestart }),
//   //         },
//   //       },
//   //       connectionProvider: {
//   //         get: () => Promise.resolve({ reader, writer }),
//   //       },
//   //     });

//   //     languageClient.start();
//   //     reader.onClose(() => languageClient.stop());
//   //   };

//   //   webSocket.onerror = (event) => {
//   //     console.error("WebSocket error observed:", event);
//   //   };

//   //   webSocket.onclose = (event) => {
//   //     console.log("WebSocket closed:", event);
//   //   };

//   //   return () => {
//   //     webSocket.close();
//   //   };
//   // }, []);

//   useEffect(() => {
//     if (commsManager === null) {
//       return;
//     }
//     return () => {
//     };
//   }, [commsManager]);

//   useEffect(() => {
//     if (monacoRef.current !== null && theme.monacoTheme) {
//       monacoRef.current.editor.defineTheme("dark-theme", {
//         base: "vs-dark",
//         inherit: true,
//         rules: [],
//         colors: {
//           "editor.bg": theme.palette.bg,
//         },
//       });
//       monacoRef.current.editor.defineTheme("light-theme", {
//         base: "vs",
//         inherit: true,
//         rules: [],
//         colors: {
//           "editor.bg": theme.palette.bg,
//         },
//       });
//     }
//   }, [theme.monacoTheme]);

//   const handleEditorDidMount = (monaco: Monaco) => {
//     monaco.editor.defineTheme("dark-theme", {
//       base: "vs-dark",
//       inherit: true,
//       rules: [],
//       colors: {
//         "editor.bg": theme.palette.bg,
//       },
//     });
//     monaco.editor.defineTheme("light-theme", {
//       base: "vs",
//       inherit: true,
//       rules: [],
//       colors: {
//         "editor.bg": theme.palette.bg,
//       },
//     });
//   };

//   const handleEditorMount = async (
//     editor: editor.IStandaloneCodeEditor,
//     monaco: Monaco,
//   ) => {
//     monacoRef.current = monaco;
//     editorRef.current = editor;

//     editorRef.current.getDomNode()!.addEventListener("keydown", handleKeyDown);

//     monacoEditorSnippet(monaco, commsManager, extraSnippets);

//     // editor.addCommand(
//     //   monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyI,
//     //   function () {
//     //     if (language !== "python")
//     //       //TODO: only format for python. We could add more later
//     //       return;

//     //     if (commsManager && fileContent) {
//     //       commsManager.code_format(fileContent);
//     //     }
//     //   }
//     // );

//     // editor.addCommand(
//     //   monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyL,
//     //   function () {
//     //     if (language !== "python")
//     //       //TODO: only format for python. We could add more later
//     //       return;

//     //     if (commsManager && fileContent) {
//     //       commsManager.code_analysis(fileContent, [
//     //         ...pylint_error,
//     //         ...pylint_warning,
//     //         ...pylint_convention,
//     //         ...pylint_refactor,
//     //         ...pylint_fatal,
//     //       ]);
//     //     }
//     //   }
//     // );

//     await initialize({...getLanguagesServiceOverride(),});

//     initWebSocketAndStartClient("ws://localhost:7163/py_server/")
//     return () => {
//       if (editorRef.current !== null) {
//         editorRef.current
//           .getDomNode()!
//           .removeEventListener("keydown", handleKeyDown);
//       }
//     };
//   };

//   const lineNumbers: editor.LineNumbersType = "on";
//   const scrollbar: editor.IEditorScrollbarOptions = {
//     vertical: "auto",
//     horizontal: "auto",
//     verticalScrollbarSize: 8,
//     horizontalScrollbarSize: 8,
//   };
//   const hover: editor.IEditorHoverOptions = {
//     enabled: true,
//   };
//   const wordWrap: "on" | "off" | "wordWrapColumn" | "bounded" | undefined =
//     "wordWrapColumn";
//   const wrappingIndent: "indent" | "none" | "same" | "deepIndent" | undefined =
//     "indent";
//   const wordBasedSuggestions:
//     | "off"
//     | "currentDocument"
//     | "matchingDocuments"
//     | "allDocuments" = "currentDocument";

//   const editorOptions = {
//     //
//     fontSize: fontSize,
//     lineNumbers: lineNumbers,
//     roundedSelection: false,
//     scrollBeyondLastLine: true,
//     // word warp
//     wordWrap: wordWrap,
//     wordWrapColumn: 80,
//     wrappingIndent: wrappingIndent,
//     //
//     minimap: { enabled: false },
//     automaticLayout: true,
//     tabSize: 4,
//     rulers: [80],
//     suggestOnTriggerCharacters: true,
//     quickSuggestions: true,
//     wordBasedSuggestions: wordBasedSuggestions,
//     //
//     hover: hover,
//     glyphMargin: true,
//     lineNumbersMinChars: 3,
//     // scroll
//     smoothScrolling: true,
//     scrollbar: scrollbar,
//     padding: { top: 10 },
//   };

//   useEffect(() => {
//     setFontSize(Math.max(10, 14 + zoomLevel * 2));
//   }, [zoomLevel]);

//   // Code Analysis (with pylint)
//   useEffect(() => {
//     if (
//       !editorRef.current ||
//       !monacoRef.current ||
//       !fileContent ||
//       !commsManager
//     )
//       return;

//     editorRef.current.addCommand(
//       monacoRef.current.KeyMod.CtrlCmd |
//         monacoRef.current.KeyMod.Shift |
//         monacoRef.current.KeyCode.KeyI,
//       function () {
//         //TODO: only format for python. We could add more later
//         if (language !== "python") return;

//         if (commsManager && fileContent) {
//           commsManager.code_format(fileContent);
//         }
//       },
//     );

//     editorRef.current.addCommand(
//       monacoRef.current.KeyMod.CtrlCmd |
//         monacoRef.current.KeyMod.Shift |
//         monacoRef.current.KeyCode.KeyL,
//       function () {
//         if (language !== "python")
//           //TODO: only format for python. We could add more later
//           return;

//         if (commsManager && fileContent) {
//           commsManager.code_analysis(fileContent, [
//             ...pylint_error,
//             ...pylint_warning,
//             ...pylint_convention,
//             ...pylint_refactor,
//             ...pylint_fatal,
//           ]);
//         }
//       },
//     );
//   }, [fileContent]);

//   return (
//     <>
//       {language && (
//         <Editor
//           width="100%"
//           height="100%"
//           defaultValue=""
//           language={language}
//           value={fileContent}
//           theme={`${theme.monacoTheme}-theme`}
//           onChange={(newContent: any) => {
//             setFileContent(newContent);
//             if (onCodeChange) {
//               onCodeChange();
//             }
//           }}
//           options={editorOptions}
//           beforeMount={handleEditorDidMount}
//           onMount={handleEditorMount}
//         />
//       )}
//     </>
//   );
// };

// export default FileEditor;
