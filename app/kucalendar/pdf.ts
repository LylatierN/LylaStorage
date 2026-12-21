import type { Box, PageContent } from './parse';

// Reads what is drawn on each page: text with its position, and thin lines.
// This uses the drawing operations rather than pdf.js's getTextContent, which
// also returns text that is clipped out of sight. Excel leaves such text on
// every page after the first: a hidden copy of the first row's dates.

type Matrix = [number, number, number, number, number, number];

const multiply = (m: Matrix, n: ArrayLike<number>): Matrix => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];

const point = (m: Matrix, x: number, y: number) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

function transformBox(m: Matrix, b: ArrayLike<number>): Box {
  const [ax, ay] = point(m, b[0], b[1]);
  const [bx, by] = point(m, b[2], b[3]);
  return { x0: Math.min(ax, bx), y0: Math.min(ay, by), x1: Math.max(ax, bx), y1: Math.max(ay, by) };
}

const intersect = (a: Box, b: Box): Box => ({
  x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1),
});

const LINE_WIDTH = 3;

type Ops = Record<string, number>;

export function readOperations(OPS: Ops, fnArray: ArrayLike<number>, argsArray: ArrayLike<unknown>): PageContent {
  const page: PageContent = { text: [], lines: [] };
  const stack: { ctm: Matrix; clip: Box }[] = [];
  let ctm: Matrix = [1, 0, 0, 1, 0, 0];
  let clip: Box = { x0: -Infinity, y0: -Infinity, x1: Infinity, y1: Infinity };
  let clipNext = false;
  let text: Matrix = ctm;

  for (let i = 0; i < fnArray.length; i++) {
    const args = argsArray[i] as unknown[];
    switch (fnArray[i]) {
      case OPS.save:
        stack.push({ ctm, clip });
        break;
      case OPS.restore: {
        const saved = stack.pop();
        if (saved) ({ ctm, clip } = saved);
        break;
      }
      case OPS.transform:
        ctm = multiply(ctm, args as number[]);
        break;
      case OPS.clip:
      case OPS.eoClip:
        clipNext = true; // the path that follows is the clip area
        break;
      case OPS.constructPath: {
        const bounds = args[2] as ArrayLike<number> | null;
        if (bounds) {
          const box = transformBox(ctm, bounds);
          if (clipNext) clip = intersect(clip, box);
          else if (box.x1 - box.x0 < LINE_WIDTH || box.y1 - box.y0 < LINE_WIDTH) page.lines.push(box);
        }
        clipNext = false;
        break;
      }
      case OPS.beginText:
        text = [1, 0, 0, 1, 0, 0];
        break;
      case OPS.setTextMatrix:
        text = Array.from(args[0] as ArrayLike<number>) as Matrix;
        break;
      case OPS.moveText:
      case OPS.setLeadingMoveText:
        text = multiply(text, [1, 0, 0, 1, args[0] as number, args[1] as number]);
        break;
      case OPS.showText: {
        const str = (args[0] as ({ unicode?: string } | number)[])
          .map((g) => (typeof g === 'object' ? g.unicode ?? '' : ''))
          .join('');
        const [x, y] = point(ctm, text[4], text[5]);
        // Just above the baseline, so text that only grazes the clip area counts as hidden.
        const visible = x >= clip.x0 - 3 && x <= clip.x1 + 3 && y + 2 >= clip.y0 && y + 2 <= clip.y1;
        if (str && visible) page.text.push({ x, y, str });
        break;
      }
    }
  }
  return page;
}
