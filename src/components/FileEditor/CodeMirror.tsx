/* eslint-disable react/react-in-jsx-scope */
import { cpp } from "@codemirror/lang-cpp";
import { python } from "@codemirror/lang-python";
import { languageServerExtensions, LSPClient, Transport } from "@codemirror/lsp-client";
import { search, searchKeymap } from "@codemirror/search";
import { Compartment, EditorState } from "@codemirror/state";
import { vscodeDark, vscodeLight } from "@uiw/codemirror-theme-vscode";
import CodeMirror, { EditorView, keymap } from "@uiw/react-codemirror";
import { basicSetup } from "codemirror";
import { useEffect, useRef, useState } from "react";
import { useIDE, useTheme } from "Utils";
import { StyledCodeContainer } from "./CodeMirror.styles";
import SearchPanel from "./CustomSearch";

function simpleWebSocketTransport(uri: string): Promise<Transport> {
    let handlers: ((value: string) => void)[] = [];
    const sock = new WebSocket(uri);
    sock.onmessage = e => {
        for (const h of handlers) h(e.data.toString());
    };
    return new Promise(resolve => {
        sock.onopen = () =>
            resolve({
                send(message: string) {
                    sock.send(message);
                },
                subscribe(handler: (value: string) => void) {
                    handlers.push(handler);
                },
                unsubscribe(handler: (value: string) => void) {
                    handlers = handlers.filter(h => h != handler);
                },
            });
    });
}

const FileEditor = ({
    fileContent,
    setFileContent,
    saveFile,
    lang,
    zoomLevel,
}: {
    fileContent: string;
    setFileContent: Function;
    saveFile: Function;
    lang: string;
    zoomLevel: number;
}) => {
    const IDE = useIDE();
    const theme = useTheme();

    const [load, setA] = useState(false);
    const clientRef = useRef(null);
    const language = new Compartment();
    const tabSize = new Compartment();
    const fontSize = new Compartment();

    useEffect(() => {
        if (lang === "python" || lang === "cpp") {
          simpleWebSocketTransport(`ws://localhost:7163/lsp/${lang}`).then(transport => {
              clientRef.current = new LSPClient({ extensions: languageServerExtensions() }).connect(transport);
              setA(true);
          });
        }
    }, [lang]);

    const extensions = [
        basicSetup,
        tabSize.of(EditorState.tabSize.of(8)),
        fontSize.of(EditorView.theme({ "&": { fontSize: `${Math.max(10, 14 + zoomLevel * 2)}px` } })),
        search({ createPanel: view => new SearchPanel(view) }),
        keymap.of([
            ...searchKeymap,
            {key: "Shift-Ctrl-l", run: () => {console.log("Lint"); return true}},
            {key: "Shift-Ctrl-l", run: () => {console.log("Lint"); return true}},
            {key: "Ctrl-s", run: () => {saveFile(); return true}},
        ]),
        keymap.of(searchKeymap),
    ];

    switch (lang) {
      case "python":
        extensions.push(language.of(python()));
        break;
      case "cpp":
        extensions.push(language.of(cpp()));
        break;
      default:
        break;
    }

    
    if (!(!load || clientRef === null)) {
        extensions.push(clientRef.current.plugin(`file://${IDE.file}`, lang));
    }
    // useEffect(() => {
    // }, [IDE.file, load]);

    return (
        <StyledCodeContainer
            bg={theme.palette.bg}
            border={theme.palette.primary}
            roundness={8}
            hover={theme.palette.secondary}
            active={theme.palette.success}
            warn={theme.palette.warning}
            err={theme.palette.error}
        >
            <CodeMirror
                value={fileContent}
                theme={theme.monacoTheme === "dark" ? vscodeDark : vscodeLight}
                onChange={(newContent: any) => {
                    setFileContent(newContent);
                    // TODO: analytics
                    // if (onCodeChange) {
                    //   onCodeChange();
                    // }
                }}
                extensions={extensions}
            />
        </StyledCodeContainer>
    );
};
export default FileEditor;
