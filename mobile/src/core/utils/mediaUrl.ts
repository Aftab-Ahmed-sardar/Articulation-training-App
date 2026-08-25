import { config } from '../config';

/**
 * Turns API-relative media paths (/media/...) into absolute URLs the player can load.
 */
export function resolveMediaUrl(pathOrUrl: string | null | undefined): string | null {
  if (!pathOrUrl) return null;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${config.mediaBaseUrl}${path}`;
}
