import ace from 'ace-builds/src-noconflict/ace';
import 'ace-builds/src-noconflict/mode-json5';

// Connect configs hold nearly every value as a string. This is the json5 mode,
// but quoted numbers and booleans get the same color as plain ones.
const { Mode } = ace.require('ace/mode/json5');
const mode = new Mode();
mode.$highlightRules = new mode.HighlightRules();
mode.$highlightRules.$rules.start.unshift({
  token: 'constant.language',
  regex: '"(?:-?\\d+(?:\\.\\d+)?|true|false)"(?!\\s*:)',
});

export default mode;
