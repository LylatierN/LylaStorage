import { defaultKeymap, indentWithTab } from '@codemirror/commands';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { languages } from '@codemirror/language-data';
import { EditorSelection, Transaction, type Extension } from '@codemirror/state';
import { EditorView, ViewPlugin, keymap, placeholder, type ViewUpdate } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import { yCollab, yUndoManagerKeymap } from 'y-codemirror.next';
import * as Y from 'yjs';
import { livePreview } from './livePreview';

/** Wrap the selection in `*` or `**`, or unwrap it if it already is. */
function toggleStars(size: 1 | 2) {
  return (view: EditorView) => {
    const { state } = view;
    const stars = '*'.repeat(size);
    view.dispatch(
      state.changeByRange((range) => {
        const { from, to } = range;
        const before = /\**$/.exec(state.sliceDoc(Math.max(0, from - 3), from))![0].length;
        const after = /^\**/.exec(state.sliceDoc(to, to + 3))![0].length;
        const count = Math.min(before, after);
        const wrapped = size === 2 ? count >= 2 : count % 2 === 1;
        if (wrapped) {
          return {
            changes: [{ from: from - size, to: from }, { from: to, to: to + size }],
            range: EditorSelection.range(from - size, to - size),
          };
        }
        return {
          changes: [{ from, insert: stars }, { from: to, insert: stars }],
          range: EditorSelection.range(from + size, to + size),
        };
      }),
      { userEvent: 'input', scrollIntoView: true },
    );
    return true;
  };
}

/**
 * Yjs merges all edits made within 500ms into one undo step. Also start a new
 * step on each new line, and when the kind of edit changes (typing, deleting,
 * formatting). Must come before yCollab, which records the edit.
 */
function undoSteps(undoManager: Y.UndoManager) {
  let lastKind = '';
  return ViewPlugin.define(() => ({
    update(u: ViewUpdate) {
      if (!u.docChanged) return;
      const kind = u.transactions
        .map((tr) => tr.annotation(Transaction.userEvent) ?? '')
        .join();
      const typing = kind.startsWith('input.type') || kind.startsWith('delete');
      let newLine = false;
      u.changes.iterChanges((_fromA, _toA, _fromB, _toB, inserted) => {
        if (inserted.lines > 1) newLine = true;
      });
      if (!typing || newLine || kind !== lastKind) undoManager.stopCapturing();
      lastKind = kind;
    },
  }));
}

const highlight = HighlightStyle.define([
  { tag: t.heading, fontWeight: '650' },
  { tag: t.strong, fontWeight: '700' },
  { tag: t.emphasis, fontStyle: 'italic' },
  { tag: t.strikethrough, textDecoration: 'line-through' },
  { tag: t.monospace, fontFamily: 'var(--note-mono)' },
  { tag: [t.processingInstruction, t.url, t.labelName, t.contentSeparator], color: 'var(--muted)' },
  { tag: [t.comment, t.meta], color: 'var(--muted)' },
  { tag: [t.keyword, t.operatorKeyword, t.modifier], color: 'var(--note-keyword)' },
  { tag: [t.string, t.special(t.string), t.regexp], color: 'var(--note-string)' },
  { tag: [t.number, t.bool, t.null, t.atom], color: 'var(--note-number)' },
  { tag: [t.function(t.variableName), t.typeName, t.className, t.tagName], color: 'var(--note-name)' },
]);

export function editorExtensions(text: Y.Text): Extension {
  const undoManager = new Y.UndoManager(text);
  return [
    keymap.of([
      { key: 'Mod-b', run: toggleStars(2) },
      { key: 'Mod-i', run: toggleStars(1) },
      // Yjs handles undo, so shared editing later won't undo other people's work.
      ...yUndoManagerKeymap,
      indentWithTab,
    ]),
    markdown({ base: markdownLanguage, codeLanguages: languages }),
    keymap.of(defaultKeymap),
    syntaxHighlighting(highlight),
    EditorView.lineWrapping,
    EditorView.contentAttributes.of({ 'aria-label': 'Note', spellcheck: 'true' }),
    placeholder('Start writing…'),
    livePreview,
    undoSteps(undoManager),
    yCollab(text, null, { undoManager }),
  ];
}
