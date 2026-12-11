import styled from "styled-components";

export const StyledCodeContainer = styled.div`

    // height: 100%;
    // width: 100%;

    // .cm-theme {
    //   height: 100%;
    // }

    // .cm-editor {
    //   height: 100%;
    // }

    .cm-panels:has(.cm-search-custom) {
        position: absolute;
        top: 8px;
        right: 8px !important;
        left: unset !important;
        border-radius: 8px !important;
        width: fit-content;
        background: rgba(0, 0, 0, 0.45);
        box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
        backdrop-filter: blur(2px);
        -webkit-backdrop-filter: blur(2px);

        .cm-search-custom {
            padding: 8px;
            display: grid;
            gap: 8px;
            grid-template-columns: 15rem 24px 24px 24px 24px 24px 24px 24px;
        }

        button {
            color: white;
        }

        .cm-textfield {
            border-radius: 8px;
            background: rgba(255, 255, 255, 0.15);
            outline: none;
            &:focus {
                border-color: #ffa726;
            }
        }

        .active {
            background: rgba(255, 167, 38, 0.45) !important;
            opacity: 1 !important;
        }

        .cm-button {
            background: unset;
            border-radius: 8px;
            border: none;
            width: 24px;
            height: 24px;
            padding: 2px;
            opacity: 0.5;
            &:hover {
                opacity: 1;
                background: rgba(255, 255, 255, 0.15);
            }
        }
    }

    .cm-tooltip-autocomplete {
        padding: 8px;
        border-radius: 8px !important;
        width: fit-content;
        background: rgba(0, 0, 0, 0.45) !important;
        box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
        backdrop-filter: blur(2px);
        -webkit-backdrop-filter: blur(2px);

        & > ul {
            border-radius: 8px !important;
            & > li {
                margin: 8px 0;
                border-radius: 8px !important;
                height: 24px;
                display: flex;
                flex-direction: row;
                align-content: center;
                align-items: center;
                padding: 0 8px;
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
        border-radius: 8px !important;
        width: fit-content;
        background: rgba(0, 0, 0, 0.45) !important;
        box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
        backdrop-filter: blur(2px);
        -webkit-backdrop-filter: blur(2px);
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
                border-left: 8px solid rgb(221, 17, 17);
            }

            & .cm-diagnostic-warning {
                border-left: 8px solid rgb(242, 255, 0);
            }

            border-radius: 8px !important;
            overflow: hidden;
            & > li {
                margin-right: 8px;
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
        border-radius: 8px !important;
        width: fit-content;
        max-width: 60rem;
        max-height: 40rem;
        background: rgba(0, 0, 0, 0.85) !important;
        box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
        backdrop-filter: blur(2px);
        -webkit-backdrop-filter: blur(2px);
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
            padding: 0 8px !important;
        }
        & a {
            color: #ffa726;
        }
    }
`;
