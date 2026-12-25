import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

const PATHS = ['', '/kucalendar', '/rtnotes', '/qrmaker', '/mytable', '/openhouse', '/lmtcheckin', '/resume', '/contact'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));
}
