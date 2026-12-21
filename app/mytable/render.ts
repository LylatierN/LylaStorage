// Draws the timetable to a canvas for "Save image". Mirrors Timetable.tsx: change both.
import { DAYS, FIRST_HOUR, HOURS, layoutDay, SLOTS, type ClassItem } from './schedule';

const SCALE = 3;
const LABEL_WIDTH = 80;
const SLOT_WIDTH = 44;
const HEADER_HEIGHT = 32;
const LANE_HEIGHT = 80;
const LINE_HEIGHT = 16;
const PAD = 8;

const BACKGROUND = '#1e293b';
const LINES = '#334155';

function ellipsize(ctx: CanvasRenderingContext2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text;
  const chars = Array.from(text);
  while (chars.length && ctx.measureText(chars.join('') + '…').width > width) chars.pop();
  return chars.join('').trimEnd() + '…';
}

/** Wraps to at most two lines. Segmenter finds word breaks in Thai too, which has no spaces. */
function wrapTwo(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  if (ctx.measureText(text).width <= width) return [text];
  let first = '';
  for (const { segment } of new Intl.Segmenter('th', { granularity: 'word' }).segment(text)) {
    if (ctx.measureText((first + segment).trimEnd()).width > width) break;
    first += segment;
  }
  if (!first.trim()) return [ellipsize(ctx, text, width)];
  return [first.trimEnd(), ellipsize(ctx, text.slice(first.length).trimStart(), width)];
}

export async function renderPNG(classes: ClassItem[]): Promise<Blob | null> {
  await document.fonts.ready;
  const days = DAYS.map((day) => ({ ...day, ...layoutDay(classes, day.id) }));
  const width = LABEL_WIDTH + SLOTS * SLOT_WIDTH;
  const height = HEADER_HEIGHT + days.reduce((sum, d) => sum + d.lanes * LANE_HEIGHT, 0);

  const canvas = document.createElement('canvas');
  canvas.width = width * SCALE;
  canvas.height = height * SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = 'middle';
  const family = getComputedStyle(document.body).fontFamily;
  const setFont = (weight: number) => { ctx.font = `${weight} 11px ${family}`; };

  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(0, 0, width, height);

  // Header and hour lines
  setFont(700);
  ctx.fillStyle = '#f1f5f9';
  ctx.fillText('Day / Time', PAD, HEADER_HEIGHT / 2);
  for (let i = 0; i < HOURS; i++) {
    const x = LABEL_WIDTH + i * 2 * SLOT_WIDTH;
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText(`${FIRST_HOUR + i}:00`, x + 5, HEADER_HEIGHT / 2);
    ctx.fillStyle = LINES;
    ctx.fillRect(x, 0, 1, height);
  }

  let y = HEADER_HEIGHT;
  for (const { id, color, placed, lanes } of days) {
    const rowHeight = lanes * LANE_HEIGHT;
    ctx.fillStyle = color;
    ctx.fillRect(0, y, LABEL_WIDTH, rowHeight);
    ctx.fillStyle = LINES;
    ctx.fillRect(0, y - 1, width, 1);
    ctx.fillStyle = '#000000';
    setFont(900);
    ctx.textAlign = 'center';
    ctx.fillText(id, LABEL_WIDTH / 2, y + rowHeight / 2);
    ctx.textAlign = 'left';

    for (const { item, start, span, lane } of placed) {
      const x = LABEL_WIDTH + start * SLOT_WIDTH;
      const top = y + lane * LANE_HEIGHT;
      const textWidth = span * SLOT_WIDTH - PAD * 2 - 2;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x + 1, top + 1, span * SLOT_WIDTH - 2, LANE_HEIGHT - 3, 6);
      ctx.fill();

      let line = top + PAD + LINE_HEIGHT / 2;
      const write = (text: string, fill: string) => {
        ctx.fillStyle = fill;
        ctx.fillText(text, x + PAD + 1, line);
        line += LINE_HEIGHT;
      };
      setFont(400);
      write(ellipsize(ctx, `${item.start} – ${item.end}`, textWidth), '#000000');
      setFont(700);
      wrapTwo(ctx, item.name, textWidth).forEach((text) => write(text, '#000000'));
      setFont(400);
      write(ellipsize(ctx, item.place, textWidth), 'rgba(0, 0, 0, 0.7)');
    }
    y += rowHeight;
  }

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}
