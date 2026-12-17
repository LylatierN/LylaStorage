'use client';

import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { TABS, type Inputs, type Tab } from './payload';

const FIELD =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus:outline-none focus:border-[var(--foreground)]';

function TextField({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input className={FIELD} {...props} />
    </div>
  );
}

function TextArea({ label, ...props }: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <textarea className={`${FIELD} resize-none`} rows={3} {...props} />
    </div>
  );
}

interface Props {
  tab: Tab;
  onTabChange: (tab: Tab) => void;
  inputs: Inputs;
  onChange: (patch: Partial<Inputs>) => void;
}

/** Tab bar plus the form for the active tab. */
export default function ContentPanel({ tab, onTabChange, inputs, onChange }: Props) {
  return (
    <>
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onTabChange(t.id)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex-1 ${
              tab === t.id
                ? 'bg-[var(--foreground)] text-[var(--background)]'
                : 'text-[var(--muted)] hover:text-[var(--foreground)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {tab === 'text' && (
          <>
            <TextArea label="Text or URL" rows={4} placeholder="Enter text or paste a URL…" value={inputs.text} onChange={(e) => onChange({ text: e.target.value })} />
            {/^https?:\/\//i.test(inputs.text.trim()) && (
              <p className="text-xs text-[var(--muted)]">🔗 Link detected</p>
            )}
          </>
        )}
        {tab === 'wifi' && (
          <>
            <TextField label="Network Name (SSID)" placeholder="MyNetwork" value={inputs.wifiSsid} onChange={(e) => onChange({ wifiSsid: e.target.value })} />
            <TextField label="Password" type="password" placeholder="(leave blank if open)" value={inputs.wifiPass} onChange={(e) => onChange({ wifiPass: e.target.value })} />
            <div>
              <label className="block text-sm font-medium mb-1">Security</label>
              <select className={FIELD} value={inputs.wifiSec} onChange={(e) => onChange({ wifiSec: e.target.value })}>
                <option value="WPA">WPA/WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">None (open)</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={inputs.wifiHidden} onChange={(e) => onChange({ wifiHidden: e.target.checked })} /> Hidden network
            </label>
          </>
        )}
        {tab === 'email' && (
          <>
            <TextField label="To" type="email" placeholder="someone@example.com" value={inputs.emailTo} onChange={(e) => onChange({ emailTo: e.target.value })} />
            <TextField label="Subject" placeholder="Hello" value={inputs.emailSubj} onChange={(e) => onChange({ emailSubj: e.target.value })} />
            <TextArea label="Body" placeholder="Message…" value={inputs.emailBody} onChange={(e) => onChange({ emailBody: e.target.value })} />
          </>
        )}
        {tab === 'phone' && (
          <TextField label="Phone Number" type="tel" placeholder="+1 555 000 0000" value={inputs.phone} onChange={(e) => onChange({ phone: e.target.value })} />
        )}
        {tab === 'sms' && (
          <>
            <TextField label="Phone Number" type="tel" placeholder="+1 555 000 0000" value={inputs.smsNum} onChange={(e) => onChange({ smsNum: e.target.value })} />
            <TextArea label="Message" placeholder="Your message…" value={inputs.smsBody} onChange={(e) => onChange({ smsBody: e.target.value })} />
          </>
        )}
      </div>
    </>
  );
}
