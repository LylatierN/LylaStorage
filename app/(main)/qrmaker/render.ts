// Turns a generated QR matrix into canvas pixels or SVG, plus file download.
import type { Settings } from './settings';

/** The part of qrcode-generator's result we use. */
export interface QRMatrix {
  getModuleCount(): number;
  isDark(row: number, col: number): boolean;
}

/** True for the three 7×7 finder patterns in the corners. */
function isEyeModule(r: number, c: number, count: number) {
  return (r < 7 && c < 7) || (r < 7 && c >= count - 7) || (r >= count - 7 && c < 7);
}

export function drawCanvas(canvas: HTMLCanvasElement, qr: QRMatrix, s: Settings) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const count = qr.getModuleCount();
  const moduleSize = Math.max(1, Math.floor(s.size / (count + s.margin * 2)));
  const total = moduleSize * (count + s.margin * 2);
  canvas.width = total;
  canvas.height = total;
  const eye = s.eyeColorEnabled ? s.eyeColor : s.fgColor;
  if (s.transparent) {
    ctx.clearRect(0, 0, total, total);
  } else {
    ctx.fillStyle = s.bgColor;
    ctx.fillRect(0, 0, total, total);
  }
  const offset = s.margin * moduleSize;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!qr.isDark(r, c)) continue;
      ctx.fillStyle = isEyeModule(r, c, count) ? eye : s.fgColor;
      ctx.fillRect(offset + c * moduleSize, offset + r * moduleSize, moduleSize, moduleSize);
    }
  }
}

export function buildSVG(qr: QRMatrix, s: Settings): string {
  const count = qr.getModuleCount();
  const total = count + s.margin * 2;
  const eye = s.eyeColorEnabled ? s.eyeColor : s.fgColor;
  let fgPath = '';
  let eyePath = '';
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!qr.isDark(r, c)) continue;
      const rect = `M${c + s.margin} ${r + s.margin}h1v1h-1z`;
      if (isEyeModule(r, c, count)) eyePath += rect;
      else fgPath += rect;
    }
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges">`,
    ...(!s.transparent ? [`<rect width="${total}" height="${total}" fill="${s.bgColor}"/>`] : []),
    ...(fgPath ? [`<path fill="${s.fgColor}" d="${fgPath}"/>`] : []),
    ...(eyePath ? [`<path fill="${eye}" d="${eyePath}"/>`] : []),
    '</svg>',
  ].join('\n');
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
