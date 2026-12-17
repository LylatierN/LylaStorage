'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { scanWarning } from './color';
import ContentPanel from './ContentPanel';
import { buildPayload, DEFAULT_INPUTS, type Inputs, type Tab } from './payload';
import { buildSVG, downloadBlob, drawCanvas, type QRMatrix } from './render';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from './settings';
import SettingsPanel from './SettingsPanel';

export default function QRMaker() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastQR = useRef<QRMatrix | null>(null);
  const [tab, setTab] = useState<Tab>('text');
  const [inputs, setInputs] = useState<Inputs>(DEFAULT_INPUTS);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [hasQR, setHasQR] = useState(false);
  const [warning, setWarning] = useState('');
  const [qrInfo, setQrInfo] = useState('');
  const [error, setError] = useState('');
  const [copyLabel, setCopyLabel] = useState('Copy Image');

  // Restored after mount, not in useState, so the server and first client render match.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSettings((prev) => ({ ...prev, ...loadSettings() }));
  }, []);

  const updateSettings = (patch: Partial<Settings>) =>
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });

  const data = buildPayload(tab, inputs);

  const generate = useCallback(async (data: string, s: Settings) => {
    if (!data) {
      setHasQR(false);
      setError('');
      setWarning('');
      setQrInfo('');
      lastQR.current = null;
      return;
    }
    try {
      const qrcodeGenerator = (await import('qrcode-generator')).default;
      const qr = qrcodeGenerator(0, s.ecLevel);
      const bytes = new TextEncoder().encode(data);
      // The library takes one character per byte, so pass UTF-8 as a binary string.
      qr.addData(Array.from(bytes, (b) => String.fromCharCode(b)).join(''), 'Byte');
      qr.make();
      lastQR.current = qr;
      if (canvasRef.current) drawCanvas(canvasRef.current, qr, s);
      setHasQR(true);
      setError('');
      setWarning(scanWarning(s.fgColor, s.bgColor, s.transparent));
      const count = qr.getModuleCount();
      setQrInfo(`Version ${(count - 17) / 4} · ${count}×${count} · ${bytes.length} bytes`);
    } catch (e) {
      const msg = String(e);
      setError(msg.includes('overflow')
        ? `Data too long for error correction level ${s.ecLevel}. Try switching to L (Low) correction.`
        : `Error: ${msg}`);
      setHasQR(false);
      lastQR.current = null;
    }
  }, []);

  // Re-generate (debounced) whenever the content or settings change
  useEffect(() => {
    const timer = setTimeout(() => generate(data, settings), 150);
    return () => clearTimeout(timer);
  }, [data, settings, generate]);

  // Redraw at once while dragging the size slider, ahead of the debounce above
  useEffect(() => {
    if (lastQR.current && canvasRef.current) drawCanvas(canvasRef.current, lastQR.current, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.size]);

  function downloadPNG() {
    canvasRef.current?.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'qrcode.png');
    }, 'image/png');
  }

  function downloadSVG() {
    if (!lastQR.current) return;
    downloadBlob(new Blob([buildSVG(lastQR.current, settings)], { type: 'image/svg+xml' }), 'qrcode.svg');
  }

  // For browsers that can't copy images: open it in a new tab instead
  function openInNewTab(canvas: HTMLCanvasElement) {
    const win = window.open('');
    if (win) {
      win.document.write(`<img src="${canvas.toDataURL('image/png')}" style="max-width:100%">`);
      win.document.title = 'QR Code';
    }
  }

  function copyImage() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!window.ClipboardItem || !navigator.clipboard?.write) {
      openInNewTab(canvas);
      return;
    }
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopyLabel('✓ Copied!');
        setTimeout(() => setCopyLabel('Copy Image'), 2000);
      } catch {
        openInNewTab(canvas);
      }
    }, 'image/png');
  }

  const secondaryButton =
    'flex-1 py-2 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-medium disabled:opacity-30 hover:border-[var(--foreground)] transition-colors';

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <main className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="space-y-5">
          <ContentPanel
            tab={tab}
            onTabChange={setTab}
            inputs={inputs}
            onChange={(patch) => setInputs((prev) => ({ ...prev, ...patch }))}
          />
          <SettingsPanel settings={settings} onChange={updateSettings} />
        </section>

        {/* Preview */}
        <section className="flex flex-col gap-4">
          <div className={`flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] min-h-[300px] ${settings.transparent ? 'bg-checkerboard' : ''}`}>
            {!hasQR && !error && (
              <p className="text-sm text-[var(--muted)]">Enter something to generate a QR code</p>
            )}
            {error && <p className="text-sm text-red-500 px-4 text-center">{error}</p>}
            <canvas ref={canvasRef} className={hasQR ? 'max-w-full rounded' : 'hidden'} />
          </div>

          {warning && hasQR && (
            <p className="text-xs text-[var(--muted)] bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2">{warning}</p>
          )}
          {qrInfo && hasQR && (
            <p className="text-xs text-[var(--muted)] text-center">{qrInfo}</p>
          )}

          <div className="flex gap-2">
            <button onClick={downloadPNG} disabled={!hasQR} className="flex-1 py-2 px-3 rounded-lg bg-[var(--foreground)] text-[var(--background)] text-sm font-medium disabled:opacity-30 hover:opacity-80 transition-opacity">↓ PNG</button>
            <button onClick={downloadSVG} disabled={!hasQR} className={secondaryButton}>↓ SVG</button>
            <button onClick={copyImage} disabled={!hasQR} className={secondaryButton}>{copyLabel}</button>
          </div>
        </section>
      </main>

      <style>{`
        .bg-checkerboard {
          background-image:
            linear-gradient(45deg, #aaa 25%, transparent 25%),
            linear-gradient(-45deg, #aaa 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #aaa 75%),
            linear-gradient(-45deg, transparent 75%, #aaa 75%);
          background-size: 16px 16px;
          background-position: 0 0, 0 8px, 8px -8px, -8px 0;
          background-color: #fff;
        }
      `}</style>
    </div>
  );
}
