import type { MotionId, StageEvent } from '../alchemy/motion';

/** Gateway contract. Health is GET {base}/sky. Events are POST {base}/stix. */
export const SKY_PATH = '/sky';
export const STIX_PATH = '/stix';

export type BridgeMode = 'local' | 'connected' | 'unreachable';

export type StixBridgeEvent = {
  v: 1;
  event: StageEvent;
  intensity: number;
  style: string;
  motion: MotionId;
  ts: number;
};

export type SkyProbe = {
  mode: BridgeMode;
  endpoint: string;
};

export function defaultBaseUrl(): string {
  return normalizeBase(process.env.NEXT_PUBLIC_CONSTELLATIONS_BASE_URL ?? '');
}

export function normalizeBase(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    const path = url.pathname.replace(/\/+$/, '');
    return `${url.origin}${path === '/' ? '' : path}`;
  } catch {
    return '';
  }
}

export async function probeSky(base: string, fetchImpl: typeof fetch = fetch, timeoutMs = 4000): Promise<SkyProbe> {
  const normalized = normalizeBase(base);
  if (!normalized) return { mode: 'local', endpoint: '' };
  const endpoint = `${normalized}${SKY_PATH}`;
  try {
    const response = await fetchImpl(endpoint, {
      method: 'GET',
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs)
    });
    return { mode: response.ok ? 'connected' : 'unreachable', endpoint };
  } catch {
    return { mode: 'unreachable', endpoint };
  }
}

export async function publishStix(
  base: string,
  event: StixBridgeEvent,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 4000
): Promise<'local' | 'sent' | 'failed'> {
  const normalized = normalizeBase(base);
  if (!normalized) return 'local';
  try {
    const response = await fetchImpl(`${normalized}${STIX_PATH}`, {
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/json' },
      body: JSON.stringify(event),
      signal: AbortSignal.timeout(timeoutMs)
    });
    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}
