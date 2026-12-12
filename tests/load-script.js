'use strict';

// Loads ../app.js the way the browser does (as a classic script) inside a
// node:vm sandbox with a small fake DOM. app.js itself is not modified and
// has no exports, so the page keeps loading it with a plain <script> tag.

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SCRIPT_PATH = path.join(__dirname, '..', 'app.js');
const SOURCE = fs.readFileSync(SCRIPT_PATH, 'utf8');

// At load, app.js only looks up the three screens and registers two document
// listeners. Everything else touches the DOM after DOMContentLoaded, which
// never fires here.
function loadScript() {
    const listeners = []; // every document.addEventListener call

    const context = vm.createContext({
        document: {
            querySelector: (selector) => ({ selector }),
            querySelectorAll: () => [],
            addEventListener: (type, fn) => listeners.push({ type, fn }),
        },
    });

    vm.runInContext(SOURCE, context, { filename: SCRIPT_PATH });

    // Top-level `const` is not a property of the global object, so a second
    // script in the same context reads them out.
    const api = vm.runInContext(
        '({ SONGS, TOTAL_ROUNDS, MAX_STRIKES, shuffle, normalizeAnswer, checkAnswer, getDisplayName })',
        context,
    );

    return { ...api, listeners };
}

module.exports = { loadScript };
