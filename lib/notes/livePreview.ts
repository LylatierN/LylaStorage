import { syntaxTree } from '@codemirror/language';
import type { EditorState, Range } from '@codemirror/state';
import {
  Decoration,
  EditorView,
  ViewPlugin,
  WidgetType,
  type DecorationSet,
  type ViewUpdate,
} from '@codemirror/view';

/**
 * Obsidian-style live preview: markdown syntax is hidden, and shown again
 * when the cursor touches it. The document text itself is never changed.
 */

class BulletWidget extends WidgetType {
  eq() { return true; }
  toDOM() {
    const el = document.createElement('span');
    el.className = 'cm-md-bullet';
    el.textContent = '•';
    return el;
  }
}

class RuleWidget extends WidgetType {
  eq() { return true; }
  toDOM() {
    const el = document.createElement('span');
    el.className = 'cm-md-rule';
    return el;
  }
}

class CheckboxWidget extends WidgetType {
  constructor(readonly checked: boolean) { super(); }
  eq(other: CheckboxWidget) { return other.checked === this.checked; }
  toDOM(view: EditorView) {
    const el = document.createElement('input');
    el.type = 'checkbox';
    el.className = 'cm-md-checkbox';
    el.checked = this.checked;
    el.setAttribute('aria-label', 'Toggle task');
    el.addEventListener('click', (e) => {
      // The document is the source of truth; it redraws the checkbox.
      e.preventDefault();
      const pos = view.posAtDOM(el);
      const line = view.state.doc.lineAt(pos);
      const match = /\[([ xX])\]/.exec(line.text.slice(pos - line.from));
      if (!match) return;
      const at = pos + match.index + 1;
      view.dispatch({
        changes: { from: at, to: at + 1, insert: match[1] === ' ' ? 'x' : ' ' },
        userEvent: 'input.toggle',
      });
    });
    return el;
  }
  ignoreEvent() { return true; }
}

class ImageWidget extends WidgetType {
  constructor(readonly src: string, readonly alt: string) { super(); }
  eq(other: ImageWidget) { return other.src === this.src && other.alt === this.alt; }
  toDOM(view: EditorView) {
    const el = document.createElement('img');
    el.className = 'cm-md-image';
    el.src = this.src;
    el.alt = this.alt;
    el.addEventListener('load', () => view.requestMeasure());
    return el;
  }
  ignoreEvent() { return false; }
}

/** Only allow known-safe schemes, since note content may come from others. */
export function safeUrl(raw: string, allowed: string[]): string | null {
  try {
    const url = new URL(raw.replace(/^<|>$/g, ''));
    return allowed.includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

const hidden = Decoration.replace({});
const bullet = Decoration.replace({ widget: new BulletWidget() });
const rule = Decoration.replace({ widget: new RuleWidget() });
const inlineCode = Decoration.mark({ class: 'cm-md-code' });

function touches(state: EditorState, from: number, to: number) {
  return state.selection.ranges.some((r) => r.from <= to && r.to >= from);
}

function buildDecorations(view: EditorView): DecorationSet {
  const { state } = view;
  const { doc } = state;
  const out: Range<Decoration>[] = [];

  const active = (from: number, to: number) => view.hasFocus && touches(state, from, to);
  const activeLine = (pos: number) => {
    const line = doc.lineAt(pos);
    return active(line.from, line.to);
  };
  // View plugins may not replace line breaks, so skip anything multi-line.
  const replace = (from: number, to: number, deco: Decoration = hidden) => {
    if (from < to && to <= doc.lineAt(from).to) out.push(deco.range(from, to));
  };
  const skipSpace = (pos: number) => (doc.sliceString(pos, pos + 1) === ' ' ? pos + 1 : pos);

  for (const visible of view.visibleRanges) {
    const eachLine = (from: number, to: number, cls: (first: boolean, last: boolean) => string) => {
      let line = doc.lineAt(Math.max(from, visible.from));
      const end = Math.min(to, visible.to);
      for (;;) {
        out.push(
          Decoration.line({ class: cls(line.from <= from, line.to >= to) }).range(line.from),
        );
        if (line.to >= end || line.number === doc.lines) break;
        line = doc.line(line.number + 1);
      }
    };

    syntaxTree(state).iterate({
      from: visible.from,
      to: visible.to,
      enter: (ref) => {
        const { name, from, to } = ref;

        const heading = /^(?:ATX|Setext)Heading(\d)$/.exec(name);
        if (heading) {
          eachLine(from, to, () => `cm-md-h cm-md-h${heading[1]}`);
          return;
        }

        switch (name) {
          case 'HeaderMark': {
            if (!ref.node.parent?.name.startsWith('ATX') || activeLine(from)) return;
            const opening = from === ref.node.parent.from;
            replace(from, opening ? skipSpace(to) : to);
            return;
          }
          case 'EmphasisMark':
          case 'StrikethroughMark': {
            const parent = ref.node.parent;
            if (parent && !active(parent.from, parent.to)) replace(from, to);
            return;
          }
          case 'InlineCode': {
            out.push(inlineCode.range(from, to));
            if (active(from, to)) return;
            for (const mark of ref.node.getChildren('CodeMark')) replace(mark.from, mark.to);
            return;
          }
          case 'FencedCode':
            eachLine(from, to, (first, last) =>
              `cm-md-fence${first ? ' cm-md-fence-first' : ''}${last ? ' cm-md-fence-last' : ''}`);
            return;
          case 'Blockquote':
            eachLine(from, to, () => 'cm-md-quote');
            return;
          case 'QuoteMark':
            if (!activeLine(from)) replace(from, skipSpace(to));
            return;
          case 'HorizontalRule':
            if (!activeLine(from)) replace(from, to, rule);
            return;
          case 'ListMark': {
            const task = ref.node.nextSibling;
            const marker = task?.name === 'Task' ? task.getChild('TaskMarker') : null;
            if (marker) {
              if (active(from, marker.to)) return;
              const checked = /x/i.test(doc.sliceString(marker.from, marker.to));
              replace(from, marker.to, Decoration.replace({ widget: new CheckboxWidget(checked) }));
              const textFrom = skipSpace(marker.to);
              if (checked && textFrom < task!.to) {
                out.push(Decoration.mark({ class: 'cm-md-done' }).range(textFrom, task!.to));
              }
            } else if (ref.node.parent?.parent?.name === 'BulletList' && !active(from, to)) {
              replace(from, to, bullet);
            }
            return;
          }
          case 'Link': {
            const url = ref.node.getChild('URL');
            const marks = ref.node.getChildren('LinkMark');
            if (!url || marks.length < 2) return;
            const href = safeUrl(doc.sliceString(url.from, url.to), ['http:', 'https:', 'mailto:']);
            const textFrom = marks[0].to;
            const textTo = marks[1].from;
            if (textFrom >= textTo) return;
            out.push(
              Decoration.mark({
                class: 'cm-md-link',
                attributes: href ? { 'data-href': href, title: `${href}\nCmd/Ctrl-click to open` } : {},
              }).range(textFrom, textTo),
            );
            if (active(from, to)) return;
            replace(from, textFrom);
            replace(textTo, to);
            return;
          }
          case 'URL': {
            const parent = ref.node.parent?.name;
            if (parent === 'Link' || parent === 'Image' || parent === 'LinkReference') return;
            const href = safeUrl(doc.sliceString(from, to), ['http:', 'https:', 'mailto:']);
            if (!href) return;
            out.push(
              Decoration.mark({
                class: 'cm-md-link',
                attributes: { 'data-href': href, title: 'Cmd/Ctrl-click to open' },
              }).range(from, to),
            );
            return;
          }
          case 'Image': {
            const url = ref.node.getChild('URL');
            const marks = ref.node.getChildren('LinkMark');
            if (!url || marks.length < 2 || active(from, to)) return false;
            const src = safeUrl(doc.sliceString(url.from, url.to), ['http:', 'https:']);
            if (!src) return false;
            const alt = doc.sliceString(marks[0].to, marks[1].from);
            replace(from, to, Decoration.replace({ widget: new ImageWidget(src, alt) }));
            return false;
          }
        }
      },
    });
  }
  return Decoration.set(out, true);
}

const plugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = buildDecorations(view);
    }
    update(u: ViewUpdate) {
      if (
        u.docChanged || u.viewportChanged || u.selectionSet || u.focusChanged ||
        syntaxTree(u.startState) !== syntaxTree(u.state)
      ) {
        this.decorations = buildDecorations(u.view);
      }
    }
  },
  { decorations: (p) => p.decorations },
);

const openLinks = EditorView.domEventHandlers({
  mousedown(e) {
    if (e.button !== 0 || !(e.metaKey || e.ctrlKey)) return false;
    const link = (e.target as HTMLElement).closest<HTMLElement>('[data-href]');
    if (!link) return false;
    window.open(link.dataset.href, '_blank', 'noopener,noreferrer');
    return true;
  },
});

export const livePreview = [plugin, openLinks];
