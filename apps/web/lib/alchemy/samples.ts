import type { SampleId } from './types';

export const SAMPLE_ORDER: SampleId[] = ['lyra', 'signal', 'nova'];

const lyra = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 512 512">
  <path d="M96 470c28-118 78-168 160-168s132 50 160 168c-48 18-96 26-160 26s-112-8-160-26z" fill="#24143d"/>
  <path d="M168 430c22-52 48-74 88-74s66 22 88 74c-28 10-58 16-88 16s-60-6-88-16z" fill="#3a2160"/>
  <path d="M232 292c6 36 16 62 24 74 8-12 18-38 24-74 2-8-8-16-24-16s-26 8-24 16z" fill="#f0c3a6"/>
  <ellipse cx="256" cy="214" rx="86" ry="100" fill="#f4c9ad"/>
  <path d="M176 214c8-96 52-150 112-138 46 8 78 58 74 118-28-48-62-62-104-50-36 10-66 18-82 70z" fill="#1b1033"/>
  <path d="M214 132c28-18 62-16 84 2-22-6-48-4-70 14-6-6-10-12-14-16z" fill="#3c2468" opacity=".9"/>
  <path d="M186 168c-8 46-2 92 18 112" fill="none" stroke="#9d7dff" stroke-width="12" stroke-linecap="round"/>
  <path d="M326 168c8 46 2 92-18 112" fill="none" stroke="#9d7dff" stroke-width="12" stroke-linecap="round"/>
  <rect x="158" y="196" width="30" height="54" rx="12" fill="#9d7dff"/>
  <rect x="324" y="196" width="30" height="54" rx="12" fill="#ff7fdc"/>
  <rect x="166" y="210" width="14" height="26" rx="6" fill="#d8c8ff"/>
  <rect x="332" y="210" width="14" height="26" rx="6" fill="#ffd4f4"/>
  <ellipse cx="226" cy="214" rx="9" ry="11" fill="#1b1230"/>
  <ellipse cx="286" cy="214" rx="9" ry="11" fill="#1b1230"/>
  <ellipse cx="229" cy="211" rx="3" ry="3" fill="#f5f7ff"/>
  <ellipse cx="289" cy="211" rx="3" ry="3" fill="#f5f7ff"/>
  <path d="M238 248c10 12 26 12 36 0" fill="none" stroke="#c47b68" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="204" cy="234" rx="12" ry="7" fill="#f0a0b8" opacity=".75"/>
  <ellipse cx="308" cy="234" rx="12" ry="7" fill="#f0a0b8" opacity=".75"/>
  <circle cx="256" cy="392" r="8" fill="#7cf2ff"/>
</svg>`;

const signal = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 512 512">
  <path d="M206 430h100l14 36H192z" fill="#24143d"/>
  <rect x="228" y="300" width="56" height="140" rx="8" fill="#3a2160"/>
  <rect x="246" y="286" width="20" height="28" rx="4" fill="#9d7dff"/>
  <rect x="168" y="78" width="176" height="214" rx="88" fill="#1b1033"/>
  <rect x="188" y="98" width="136" height="174" rx="68" fill="#120a22"/>
  <path d="M210 132h92M206 156h100M210 180h92M214 204h84M220 228h72" stroke="#7cf2ff" stroke-width="6" stroke-linecap="round"/>
  <path d="M168 168c-36 8-52 40-40 72" fill="none" stroke="#ff7fdc" stroke-width="8" stroke-linecap="round"/>
  <circle cx="122" cy="246" r="10" fill="#ff7fdc"/>
  <path d="M150 392h212" stroke="#9d7dff" stroke-width="10" stroke-linecap="round"/>
  <circle cx="256" cy="168" r="10" fill="#f5f7ff" opacity=".85"/>
</svg>`;

const nova = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 512 512">
  <circle cx="256" cy="256" r="168" fill="#f4c9ad"/>
  <path d="M120 230c18-90 70-140 136-140s118 50 136 140c-40-36-84-48-136-48s-96 12-136 48z" fill="#1b1033"/>
  <circle cx="200" cy="250" r="22" fill="#1b1230"/>
  <circle cx="312" cy="250" r="22" fill="#1b1230"/>
  <circle cx="208" cy="242" r="7" fill="#f5f7ff"/>
  <circle cx="320" cy="242" r="7" fill="#f5f7ff"/>
  <path d="M214 308c24 28 60 28 84 0" fill="none" stroke="#c47b68" stroke-width="10" stroke-linecap="round"/>
  <ellipse cx="168" cy="286" rx="18" ry="10" fill="#f0a0b8"/>
  <ellipse cx="344" cy="286" rx="18" ry="10" fill="#f0a0b8"/>
  <rect x="92" y="214" width="36" height="64" rx="16" fill="#9d7dff"/>
  <rect x="384" y="214" width="36" height="64" rx="16" fill="#ff7fdc"/>
</svg>`;

export const SAMPLES: Record<SampleId, { name: string; svg: string }> = {
  lyra: { name: 'Lyra', svg: lyra },
  signal: { name: 'Signal', svg: signal },
  nova: { name: 'Nova', svg: nova },
};
