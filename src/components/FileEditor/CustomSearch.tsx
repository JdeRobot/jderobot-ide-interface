/* eslint-disable react/react-in-jsx-scope */
import {
  SearchQuery,
  closeSearchPanel,
  findNext,
  findPrevious,
  getSearchQuery,
  replaceAll,
  replaceNext,
  setSearchQuery,
} from '@codemirror/search';
import {
  EditorView,
  Panel,
  ViewUpdate,
  runScopeHandlers
} from '@codemirror/view';

class SearchPanel implements Panel {
  searchField: HTMLInputElement;
  replaceField: HTMLInputElement;
  dom: HTMLElement;
  query: SearchQuery;
  matchWord: boolean = false;
  matchCase: boolean = false;
  useRegex: boolean = false;

  constructor(readonly view: EditorView) {
    const query = (this.query = getSearchQuery(view.state));
    this.commit = this.commit.bind(this);

    // Search field
    this.searchField = document.createElement('input');
    this.searchField.value = query.search;
    this.searchField.placeholder = 'Find';
    this.searchField.setAttribute('aria-label', 'Find');
    this.searchField.className = 'cm-textfield';
    this.searchField.name = 'find';
    this.searchField.setAttribute('form', '');
    this.searchField.setAttribute('main-field', 'true');
    this.searchField.onchange = this.commit;
    this.searchField.onkeyup = this.commit;

    // Replace field
    this.replaceField = document.createElement('input');
    this.replaceField.value = query.search;
    this.replaceField.placeholder = 'Replace';
    this.replaceField.setAttribute('aria-label', 'Replace');
    this.replaceField.className = 'cm-textfield';
    this.replaceField.name = 'replace';
    this.replaceField.setAttribute('form', '');
    this.replaceField.setAttribute('main-field', 'true');
    this.replaceField.onchange = this.commit;
    this.replaceField.onkeyup = this.commit;

    function button(name: string,id:string, onclick: () => void, icon) {
      const button = document.createElement('button');
      button.className = 'cm-button';
      button.id = id;
      button.name = name;
      button.title = name;
      button.onclick = onclick;
      button.type = 'button';
      button.innerHTML = icon;
      button.setAttribute('aria-label', name);

      return button;
    }

    this.dom = document.createElement('div');
    this.dom.className = 'cm-search-custom';
    this.dom.onkeydown = (e) => this.keydown(e);

    this.dom.appendChild(this.searchField);

    const caseButton = button('matchCase',"case-sensitive-toggle", () => this.toggleCase(), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" height="20px" width="20px" fill="currentColor"><path d="M2.96,14.4l3.38-9H7.96l3.37,9H9.78L8.98,12.1H5.33L4.51,14.4H2.96Zm2.83-3.58H8.5L7.19,7.08H7.1L5.79,10.81Zm8.02,3.79q-1.06,0-1.66-0.55t-0.59-1.53q0-0.92 0.69-1.47t1.81-0.55q0.42,0 0.85,0.08t0.83,0.23V10.63q0-0.62-0.42-1.01T14.22,9.23q-0.47,0-0.84,0.19T12.69,10L11.75,9.27q0.42-0.56 1.07-0.86t1.45-0.3q1.33,0 2.05,0.66t0.72,1.84V14.4H15.75V13.65H15.69q-0.35,0.5-0.81,0.73T13.81,14.6Zm0.22-1.1q0.72,0 1.22-0.49t0.5-1.17q-0.29-0.17-0.66-0.25T14.32,11.5q-0.69,0-1.05,0.26t-0.35,0.76q0,0.44 0.31,0.71t0.8,0.27Z"/></svg>');
    this.dom.appendChild(caseButton);

    const wordButton = button('wholeWord',"whole-word-toggle", () => this.toggleWord(), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" height="20px" width="20px" fill="currentColor"><path d="M1.5,15V11H3v2.5H17V11h1.5v4H1.5Zm6.31-3V11.35H7.75Q7.42,11.79 7.01,12T6.05,12.21q-0.97,0-1.53-0.51t-0.56-1.4q0-0.85 0.64-1.38T6.27,8.4q0.44,0 0.88,0.08T7.81,8.69V8.4q0-0.5-0.4-0.83t-1-0.33q-0.44,0-0.78,0.18T5,7.94L4.15,7.27Q4.5,6.75 5.11,6.47T6.47,6.19q1.2,0 1.87,0.59T9,8.48V12H7.81ZM6.5,9.29q-0.6,0-0.96,0.27T5.19,10.27q0,0.42 0.3,0.66t0.77,0.24q0.67,0 1.1-0.45t0.44-1.1Q7.5,9.46 7.18,9.38T6.5,9.29Zm4,2.71V3.94h1.23V6.21L11.67,7.02h0.06q0.06-0.1 0.49-0.52t1.35-0.42q1.31,0 2.04,0.93t0.73,2.11T15.6,11.25t-2.03,0.94q-0.82,0-1.27-0.38t-0.57-0.56H11.67V12H10.5Zm2.88-4.77q-0.79,0-1.25,0.59t-0.46,1.3q0,0.74 0.46,1.33t1.25,0.59t1.26-0.59T15.1,9.13T14.64,7.81T13.38,7.23Z"/></svg>');
    this.dom.appendChild(wordButton);

    const regexButton = button('regex',"regex-toggle", () => this.toggleRegex(), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" height="20px" width="20px" fill="currentColor"><path d="M4.33,15.65Q3.21,14.52 2.6,13.06T2,10T2.6,6.94t1.73-2.6L5.42,5.4Q4.48,6.31 3.99,7.5T3.5,10q0,1.29 0.49,2.47T5.4,14.58L4.33,15.65Zm2.53-1.01Q6.5,14.27 6.5,13.75t0.36-0.89T7.75,12.5t0.89,0.36T9,13.75T8.64,14.64T7.75,15T6.86,14.64ZM10.5,11V9.29L9.02,10.15L8.27,8.85L9.75,8L8.27,7.15L9.02,5.85L10.5,6.71V5H12V6.71l1.48-0.85l0.75,1.29L12.75,8l1.48,0.85l-0.75,1.29L12,9.29V11H10.5Zm5.17,4.65L14.6,14.58q0.92-0.92 1.41-2.09T16.5,10T16.02,7.5T14.6,5.4l1.06-1.06q1.12,1.15 1.73,2.6T18,10t-0.6,3.06t-1.73,2.58Z"/></svg>');
    this.dom.appendChild(regexButton);
    this.dom.appendChild(document.createElement('div'));

    const nextButton = button('next',"next-search-toggle", () => findNext(view), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" height="20px" width="20px" fill="currentColor"><path d="M9.25,16V6.88L5.06,11.06L4,10l6-6l6,6l-1.06,1.06L10.75,6.88V16H9.25Z"/></svg>');
    this.dom.appendChild(nextButton);

    const prevButton = button('prev',"prev-search-toggle", () => findPrevious(view), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" height="20px" width="20px" fill="currentColor"><path d="M9.25,4v9.13L5.06,8.94L4,10l6,6l6-6L14.94,8.94l-4.19,4.19V4H9.25Z"/></svg>');
    this.dom.appendChild(prevButton);

    const closeButton = button('close',"close-search", () => closeSearchPanel(view), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" height="20px" width="20px" fill="currentColor"><path d="M6.06,15L5,13.94L8.94,10L5,6.06L6.06,5L10,8.94L13.94,5L15,6.06L11.06,10L15,13.94L13.94,15L10,11.06L6.06,15Z"/></svg>');
    this.dom.appendChild(closeButton);

    this.dom.appendChild(this.replaceField);
    const replaceButton = button('replace',"replace-search", () => replaceNext(view), '<svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M10 2.813C10.295 2.619 10.634 2.5 11 2.5C12.103 2.5 13 3.509 13 4.75C13 5.991 12.103 7 11 7C10.62 7 10.269 6.873 9.966 6.666C9.897 6.86 9.717 7 9.5 7C9.224 7 9 6.776 9 6.5V1.5C9 1.224 9.224 1 9.5 1C9.776 1 10 1.224 10 1.5V2.813ZM10 4.75C10 5.439 10.448 6 11 6C11.552 6 12 5.439 12 4.75C12 4.061 11.552 3.5 11 3.5C10.448 3.5 10 4.061 10 4.75Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M2 9H7C7.552 9 8 9.448 8 10V15C8 15.552 7.552 16 7 16H2C1.448 16 1 15.552 1 15V10C1 9.448 1.448 9 2 9ZM5.039 13.645C4.81 13.849 4.199 13.968 3.83 13.506C3.617 13.24 3.5 12.88 3.5 12.492C3.5 12.104 3.618 11.744 3.83 11.478C4.201 11.014 4.811 11.133 5.04 11.339C5.244 11.525 5.56 11.507 5.746 11.303C5.931 11.098 5.915 10.782 5.709 10.597C4.922 9.887 3.733 10.001 3.049 10.853C2.695 11.297 2.5 11.878 2.5 12.492C2.5 13.106 2.695 13.688 3.049 14.131C3.43 14.605 3.945 14.867 4.5 14.867C4.941 14.867 5.359 14.701 5.708 14.387C5.913 14.202 5.93 13.886 5.745 13.681C5.559 13.476 5.243 13.458 5.039 13.645Z"/><path d="M3.99998 4.5C3.99998 3.673 4.67298 3 5.49998 3H7.50198C7.77798 3 8.00198 3.224 8.00198 3.5C8.00198 3.776 7.77798 4 7.50198 4H5.50198C5.22598 4 5.00198 4.225 5.00198 4.5V6.293L6.14798 5.147C6.34298 4.952 6.65998 4.952 6.85498 5.147C7.04998 5.342 7.04998 5.659 6.85498 5.854L4.85498 7.854C4.75698 7.951 4.62898 8 4.50098 8C4.37298 8 4.24498 7.952 4.14698 7.854L2.14698 5.854C1.95198 5.659 1.95198 5.342 2.14698 5.147C2.34198 4.952 2.65898 4.952 2.85398 5.147L3.99998 6.293V4.5Z"/></svg>');
    this.dom.appendChild(replaceButton);

    const replaceAllButton = button('replaceAll',"replaceAll-search", () => replaceAll(view), '<svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill="currentColor"><path d="M14 13V10C14 8.35 12.65 7 11 7H5.12L4.12 8H11C12.1 8 13 8.9 13 10V14C13.55 14 14 13.55 14 13Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M10.999 5.5V2.75C10.999 1.765 10.12 1.25 9.25 1.25C8.362 1.25 7.989 1.553 7.896 1.646C7.701 1.841 7.687 2.17 7.882 2.365C8.076 2.561 8.379 2.573 8.575 2.378C8.57462 2.37825 8.57506 2.37797 8.575 2.378C8.58734 2.36997 8.77165 2.25 9.249 2.25C9.279 2.25 9.999 2.256 9.999 2.75V3.056C9.795 3.023 9.551 3 9.249 3C7.936 3 7.249 3.754 7.249 4.5C7.249 5.246 7.936 6 9.249 6C9.621 6 9.91 5.937 10.144 5.851C10.235 5.943 10.36 6 10.499 6C10.775 6 10.999 5.776 10.999 5.5ZM9.25 4C9.622 4 9.856 4.038 10 4.074V4.811C9.907 4.885 9.697 5 9.25 5C8.601 5 8.25 4.742 8.25 4.5C8.25 4.258 8.601 4 9.25 4Z"/><path d="M5.001 13.074C4.857 13.038 4.623 13 4.251 13C3.602 13 3.251 13.258 3.251 13.5C3.251 13.742 3.602 14 4.251 14C4.698 14 4.908 13.885 5.001 13.811V13.074Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M12 15V10C12 9.448 11.552 9 11 9H2C1.448 9 1 9.448 1 10V15C1 15.552 1.448 16 2 16H11C11.552 16 12 15.552 12 15ZM4.251 10.25C5.121 10.25 6 10.765 6 11.75V14.5C6 14.776 5.776 15 5.5 15C5.361 15 5.236 14.943 5.145 14.851C4.911 14.937 4.622 15 4.25 15C2.937 15 2.25 14.246 2.25 13.5C2.25 12.754 2.937 12 4.25 12C4.552 12 4.796 12.023 5 12.056V11.75C5 11.256 4.28 11.25 4.25 11.25C3.78749 11.25 3.6007 11.3631 3.57831 11.3767C3.57688 11.3775 3.57612 11.378 3.576 11.378C3.38 11.573 3.077 11.561 2.883 11.365C2.688 11.17 2.702 10.841 2.897 10.646C2.99 10.553 3.363 10.25 4.251 10.25ZM8.33 11.611C8.117 11.877 8 12.237 8 12.625C8 13.013 8.117 13.373 8.33 13.639C8.699 14.101 9.31 13.982 9.539 13.778C9.743 13.591 10.059 13.609 10.245 13.814C10.43 14.019 10.414 14.335 10.208 14.52C9.86 14.834 9.442 15 9 15C8.445 15 7.929 14.739 7.549 14.264C7.195 13.82 7 13.239 7 12.625C7 12.011 7.195 11.429 7.549 10.986C8.233 10.134 9.422 10.02 10.209 10.73C10.414 10.915 10.431 11.231 10.246 11.436C10.06 11.64 9.744 11.658 9.54 11.472C9.311 11.266 8.701 11.147 8.33 11.611Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M14 6C15.103 6 16 4.991 16 3.75C16 2.509 15.103 1.5 14 1.5C13.634 1.5 13.295 1.619 13 1.813V0.5C13 0.224 12.776 0 12.5 0C12.224 0 12 0.224 12 0.5V5.5C12 5.776 12.224 6 12.5 6C12.717 6 12.897 5.86 12.966 5.666C13.269 5.873 13.62 6 14 6ZM14 2.5C14.552 2.5 15 3.061 15 3.75C15 4.439 14.552 5 14 5C13.448 5 13 4.439 13 3.75C13 3.061 13.448 2.5 14 2.5Z"/><path d="M1.99998 4.5C1.99998 3.673 2.67298 3 3.49998 3H5.50198C5.77798 3 6.00198 3.224 6.00198 3.5C6.00198 3.776 5.77798 4 5.50198 4H3.50198C3.22598 4 3.00198 4.225 3.00198 4.5V6.293L4.14798 5.147C4.34298 4.952 4.65998 4.952 4.85498 5.147C5.04998 5.342 5.04998 5.659 4.85498 5.854L2.85498 7.854C2.75698 7.951 2.62898 8 2.50098 8C2.37298 8 2.24498 7.952 2.14698 7.854L0.146982 5.854C-0.0480176 5.659 -0.0480176 5.342 0.146982 5.147C0.341982 4.952 0.658982 4.952 0.853982 5.147L1.99998 6.293V4.5Z"/></svg>');
    this.dom.appendChild(replaceAllButton);
  }

  commit() {
    const query = new SearchQuery({
      search: this.searchField.value,
      replace: this.replaceField.value,
      caseSensitive: this.matchCase,
      regexp: this.useRegex,
      wholeWord: this.matchWord
    });
    if (!query.eq(this.query)) {
      this.query = query;
      this.view.dispatch({ effects: setSearchQuery.of(query) });
    }
  }

  keydown(e: KeyboardEvent) {
    if (runScopeHandlers(this.view, e, 'search-panel')) {
      // Perform preventDefault when key bindings for searchKeymap are executed within the scope
      e.preventDefault();
    } else if (e.code == 'Enter' && e.target == this.searchField) {
      e.preventDefault();
      (e.shiftKey ? findPrevious : findNext)(this.view);
    }
  }

  update(update: ViewUpdate) {
    for (const tr of update.transactions)
      for (const effect of tr.effects) {
        if (effect.is(setSearchQuery) && !effect.value.eq(this.query))
          this.setQuery(effect.value);
      }
  }

  setQuery(query: SearchQuery) {
    this.query = query;
    this.searchField.value = query.search;
  }

  mount() {
    this.searchField.select();
  }

  toggleCase() {
    this.matchCase = !this.matchCase;
    const toggleIcon = this.dom.querySelector("#case-sensitive-toggle");
    console.log(toggleIcon)
    if (toggleIcon) {
      toggleIcon.classList.toggle("active");
    }
    this.commit();
  }

  toggleWord() {
    this.matchWord = !this.matchWord;
    const toggleIcon = this.dom.querySelector("#whole-word-toggle");
    if (toggleIcon) {
      toggleIcon.classList.toggle("active");
    }
    this.commit();
  }

  toggleRegex() {
    this.useRegex = !this.useRegex;
    const toggleIcon = this.dom.querySelector("#regex-toggle");
    if (toggleIcon) {
      toggleIcon.classList.toggle("active");
    }
    this.commit();
  }

  get top() {
    return true; // Display at the position of .cm-panels-top
  }
}
export default SearchPanel;
