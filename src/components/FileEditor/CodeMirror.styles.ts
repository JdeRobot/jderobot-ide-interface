import styled from "styled-components";
const primaryColor = "#666";

interface StyledContainerProps {
  bg?: string;
  border?: string;
  hover?: string;
  active?: string;
  warn?: string;
  err?: string;
  roundness?: number;
}

export const StyledCodeContainer = styled.div<StyledContainerProps>`

    height: 100%;
    width: 100%;
    overflow: auto;

    .cm-theme {
      height: 100%;
    }

    .cm-editor {
      height: 100%;
    }

    .cm-panels:has(.cm-search-custom) {
        position: absolute;
        top: 0;
        right: 0 !important;
        left: unset !important;
        border-radius: 0 0 0 ${(p) => p.roundness ?? 8}px !important;
        width: fit-content;
        background: ${(p) => p.border ?? primaryColor};
        color: black;

        .cm-search-custom {
            padding: ${(p) => p.roundness ?? 8}px;
            display: grid;
            gap: 8px;
            grid-template-columns: 15rem 24px 24px 24px 24px 24px 24px 24px;
        }

        button {
            color: black;
        }

        .cm-textfield {
            border-radius: ${(p) => p.roundness ?? 8}px;
            background: rgba(255, 255, 255, 0.15);
            outline: none;
            &:focus {
                border-color: ${(p) => p.hover ?? primaryColor};
            }
        }

        .active {
            background: ${(p) => p.active ?? primaryColor} !important;
            opacity: 1 !important;
        }

        .cm-button {
            background: unset;
            border-radius: ${(p) => p.roundness ?? 8}px;
            border: none;
            width: 24px;
            height: 24px;
            padding: 2px;
            opacity: 0.5;
            color: black;
            &:hover {
                opacity: 1;
                background: ${(p) => p.hover ?? primaryColor};
            }
        }
    }

    .cm-tooltip-autocomplete {
        padding: 8px;
        border: 2px solid ${(p) => p.border ?? primaryColor};
        border-radius: 8px !important;
        width: fit-content;
        background: ${(p) => p.bg ?? primaryColor} !important;

        & > ul {
            border-radius: ${(p) => p.roundness ?? 8}px !important;
            & > li {
                margin: ${(p) => p.roundness ?? 8}px 0;
                border-radius: ${(p) => p.roundness ?? 8}px !important;
                height: 24px;
                display: flex;
                flex-direction: row;
                align-content: center;
                align-items: center;
                padding: 0 ${(p) => p.roundness ?? 8}px;
            }

            & > li[aria-selected] {
                background: rgba(255, 167, 38, 0.45) !important;
            }

            & > li:first-child {
                margin-top: 0 !important;
            }

            & > li:last-child {
                margin-bottom: 0 !important;
            }
        }
    }

    .cm-tooltip-hover:has(.cm-tooltip-lint) {
        padding: 0 !important;
        border-radius:  ${(p) => p.roundness ?? 8}px !important;
        border: 2px solid ${(p) => p.border ?? primaryColor};
        width: fit-content;
        background: ${(p) => p.bg ?? primaryColor} !important;
        font-family:
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            Roboto,
            Oxygen,
            Ubuntu,
            Cantarell,
            "Open Sans",
            "Helvetica Neue",
            sans-serif;
        margin: 0 !important;

        & .cm-tooltip-lint {
            margin: 0 !important;
            & .cm-diagnostic-error {
                border-left: ${(p) => p.roundness ?? 8}px solid ${(p) => p.err ?? primaryColor};
                border-right: ${(p) => p.roundness ?? 8}px solid ${(p) => p.err ?? primaryColor};
                background: ${(p) => p.err ?? primaryColor};
            }

            & .cm-diagnostic-warning {
                border-left: ${(p) => p.roundness ?? 8}px solid ${(p) => p.warn ?? primaryColor};
                border-right: ${(p) => p.roundness ?? 8}px solid ${(p) => p.warn ?? primaryColor};
                background: ${(p) => p.warn ?? primaryColor};
            }

            border-radius: ${(p) => p.roundness ?? 8}px !important;
            overflow: hidden;
            & > li {
                height: 24px;
                display: flex;
                flex-direction: row;
                align-content: center;
                align-items: center;
            }
        }
    }

    .cm-tooltip-hover:has(div) {
        /* padding: 8px; */
        border-radius: ${(p) => p.roundness ?? 8}px !important;
        border: 2px solid ${(p) => p.border ?? primaryColor};
        width: fit-content;
        max-width: 60rem;
        max-height: 40rem;
        background: ${(p) => p.bg ?? primaryColor} !important;
        overflow: auto;
        font-family:
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            Roboto,
            Oxygen,
            Ubuntu,
            Cantarell,
            "Open Sans",
            "Helvetica Neue",
            sans-serif;
        padding: 1rem 0;

        & div {
            padding: 0 ${(p) => p.roundness ?? 8}px !important;
            & .cm-tooltip-lint {
              border-radius:  0 !important;
            }
        }
        & a {
            color: ${(p) => p.border ?? primaryColor} !important;
        }

    }
`;
