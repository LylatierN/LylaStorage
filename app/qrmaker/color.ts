// Pure colour helpers: hex parsing and WCAG contrast.

function hexToRgb(hex: string) {
  const h = hex.replace('#', '').replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3');
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function relativeLuminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const c = [r / 255, g / 255, b / 255].map((v) =>
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/** Normalises `abc`, `#abc` or `#aabbcc` to `#aabbcc`; null if invalid. */
export function parseHex(str: string): string | null {
  let s = str.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(s)) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  if (/^[0-9a-fA-F]{6}$/.test(s)) return '#' + s.toLowerCase();
  return null;
}

/** Message shown under the preview about how well the colours will scan. */
export function scanWarning(fg: string, bg: string, transparent: boolean): string {
  if (transparent) {
    return 'ℹ️ Transparent background — scanners need sufficient contrast from the actual background.';
  }
  const fgLum = relativeLuminance(fg);
  const bgLum = relativeLuminance(bg);
  const ratio = (Math.max(fgLum, bgLum) + 0.05) / (Math.min(fgLum, bgLum) + 0.05);
  const r = ratio.toFixed(2);
  const message =
    ratio < 3
      ? `⚠️ Contrast ${r}:1 — May not scan reliably.`
      : ratio < 4.5
      ? `⚠️ Contrast ${r}:1 — Borderline. Works in good lighting.`
      : `✓ Contrast ${r}:1 — Good.`;
  return fgLum > bgLum ? message + ' Light-on-dark code — some scanners may struggle.' : message;
}
