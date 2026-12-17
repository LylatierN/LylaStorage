// What gets encoded: the form inputs and the string each tab turns them into.

export type Tab = 'text' | 'wifi' | 'email' | 'phone' | 'sms';

export const TABS: { id: Tab; label: string }[] = [
  { id: 'text', label: 'Text / Link' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'email', label: 'Email' },
  { id: 'phone', label: 'Phone' },
  { id: 'sms', label: 'SMS' },
];

export const DEFAULT_INPUTS = {
  text: '',
  wifiSsid: '',
  wifiPass: '',
  wifiSec: 'WPA',
  wifiHidden: false,
  emailTo: '',
  emailSubj: '',
  emailBody: '',
  phone: '',
  smsNum: '',
  smsBody: '',
};

export type Inputs = typeof DEFAULT_INPUTS;

function escapeWifi(s: string) {
  return s.replace(/([\\;,:"])/g, '\\$1');
}

/** Returns '' when the tab's required field is empty. */
export function buildPayload(tab: Tab, i: Inputs): string {
  switch (tab) {
    case 'text':
      return i.text;
    case 'wifi': {
      if (!i.wifiSsid) return '';
      let s = `WIFI:T:${i.wifiSec};S:${escapeWifi(i.wifiSsid)};`;
      if (i.wifiPass) s += `P:${escapeWifi(i.wifiPass)};`;
      if (i.wifiHidden) s += 'H:true;';
      return s + ';';
    }
    case 'email': {
      if (!i.emailTo) return '';
      const params: string[] = [];
      if (i.emailSubj) params.push('subject=' + encodeURIComponent(i.emailSubj));
      if (i.emailBody) params.push('body=' + encodeURIComponent(i.emailBody));
      return 'mailto:' + encodeURIComponent(i.emailTo) + (params.length ? '?' + params.join('&') : '');
    }
    case 'phone':
      return i.phone ? 'tel:' + i.phone.replace(/\s/g, '') : '';
    case 'sms':
      return i.smsNum ? 'SMSTO:' + i.smsNum.replace(/\s/g, '') + (i.smsBody ? ':' + i.smsBody : '') : '';
  }
}
