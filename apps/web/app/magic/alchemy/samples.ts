export const SAMPLES = [
  { id: 'nova', name: 'Nova' },
  { id: 'mic', name: 'Mic' },
  { id: 'orbit', name: 'Orbit' }
] as const;

export type SampleId = (typeof SAMPLES)[number]['id'];

export function sampleSvg(id: SampleId): string {
  if (id === 'mic') return MIC;
  if (id === 'orbit') return ORBIT;
  return NOVA;
}

export function sampleUrl(id: SampleId): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sampleSvg(id))}`;
}

const NOVA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#16161f"/>
  <defs>
    <linearGradient id="n-skin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe7d2"/>
      <stop offset="1" stop-color="#e7b190"/>
    </linearGradient>
    <linearGradient id="n-hood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d2c2ff"/>
      <stop offset="0.45" stop-color="#8b6cff"/>
      <stop offset="1" stop-color="#4a2ea8"/>
    </linearGradient>
    <radialGradient id="n-cup" cx="40%" cy="35%" r="70%">
      <stop offset="0" stop-color="#4b5168"/>
      <stop offset="1" stop-color="#141824"/>
    </radialGradient>
    <linearGradient id="n-hair" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2a2148"/>
      <stop offset="1" stop-color="#100c1c"/>
    </linearGradient>
  </defs>
  <path d="M64 392c36-78 92-118 192-118s156 40 192 118v78H64z" fill="url(#n-hood)"/>
  <path d="M108 372c28-36 74-56 148-56s120 20 148 56" fill="none" stroke="#efe8ff" stroke-width="8" stroke-linecap="round" opacity=".35"/>
  <path d="M196 300h120l18 70H178z" fill="#c99584"/>
  <ellipse cx="256" cy="214" rx="112" ry="124" fill="url(#n-skin)"/>
  <path d="M150 196c8-96 62-150 128-142 62 8 96 62 90 140-28-46-70-68-112-58-36-14-74 8-106 60z" fill="url(#n-hair)"/>
  <path d="M196 96c28-18 62-14 86 10" fill="none" stroke="#8d7cff" stroke-width="8" stroke-linecap="round"/>
  <path d="M162 188c2-64 40-104 94-104s92 40 94 104" fill="none" stroke="#241c36" stroke-width="14" stroke-linecap="round"/>
  <ellipse cx="148" cy="214" rx="30" ry="42" fill="url(#n-cup)"/>
  <ellipse cx="364" cy="214" rx="30" ry="42" fill="url(#n-cup)"/>
  <ellipse cx="148" cy="214" rx="16" ry="24" fill="#67e7f6"/>
  <ellipse cx="364" cy="214" rx="16" ry="24" fill="#ff7fdc"/>
  <ellipse cx="142" cy="204" rx="6" ry="8" fill="#fff" opacity=".7"/>
  <rect x="176" y="198" width="164" height="54" rx="27" fill="#12141c"/>
  <rect x="188" y="208" width="66" height="34" rx="17" fill="#7cf2ff"/>
  <rect x="262" y="208" width="66" height="34" rx="17" fill="#ff7fdc"/>
  <path d="M198 214h36" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>
  <path d="M224 286c18 20 46 20 64 0" fill="none" stroke="#c46d68" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="214" cy="262" rx="10" ry="6" fill="#f3b2a4" opacity=".85"/>
  <ellipse cx="298" cy="262" rx="10" ry="6" fill="#f3b2a4" opacity=".85"/>
</svg>`;

const MIC = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#16161f"/>
  <defs>
    <linearGradient id="m-body" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f7f4ff"/>
      <stop offset="0.45" stop-color="#c9c2dc"/>
      <stop offset="1" stop-color="#6d6784"/>
    </linearGradient>
    <linearGradient id="m-mesh" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a3148"/>
      <stop offset="1" stop-color="#0e121c"/>
    </linearGradient>
    <radialGradient id="m-glow" cx="50%" cy="40%" r="60%">
      <stop offset="0" stop-color="#9d7dff"/>
      <stop offset="1" stop-color="#4d2ec4"/>
    </radialGradient>
  </defs>
  <path d="M96 360c40 70 90 96 160 96s120-26 160-96" fill="none" stroke="#241c3a" stroke-width="28" stroke-linecap="round"/>
  <path d="M128 348c28 48 66 70 128 70s100-22 128-70" fill="none" stroke="#7cf2ff" stroke-width="8" stroke-linecap="round"/>
  <rect x="236" y="300" width="40" height="92" rx="12" fill="url(#m-body)"/>
  <rect x="168" y="378" width="176" height="28" rx="14" fill="#1b2030"/>
  <rect x="188" y="384" width="136" height="10" rx="5" fill="#ff7fdc"/>
  <rect x="196" y="78" width="120" height="210" rx="60" fill="url(#m-body)"/>
  <rect x="208" y="96" width="96" height="150" rx="48" fill="url(#m-mesh)"/>
  <path d="M220 120h72M220 140h72M220 160h72M220 180h72M220 200h72M220 220h72" stroke="#7cf2ff" stroke-width="3" opacity=".55"/>
  <ellipse cx="256" cy="118" rx="28" ry="10" fill="#fff" opacity=".35"/>
  <circle cx="256" cy="250" r="22" fill="url(#m-glow)"/>
  <circle cx="256" cy="250" r="8" fill="#f5f7ff"/>
  <path d="M150 150c18-70 50-100 106-100s88 30 106 100" fill="none" stroke="#f5f7ff" stroke-width="14" stroke-linecap="round"/>
  <circle cx="150" cy="168" r="16" fill="#7cf2ff"/>
  <circle cx="362" cy="168" r="16" fill="#ff7fdc"/>
</svg>`;

const ORBIT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#16161f"/>
  <defs>
    <radialGradient id="o-planet" cx="38%" cy="34%" r="70%">
      <stop offset="0" stop-color="#d7fff8"/>
      <stop offset="0.35" stop-color="#67e7f6"/>
      <stop offset="1" stop-color="#3550d4"/>
    </radialGradient>
    <linearGradient id="o-ring" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7cf2ff"/>
      <stop offset="0.5" stop-color="#c7b6ff"/>
      <stop offset="1" stop-color="#ff7fdc"/>
    </linearGradient>
  </defs>
  <ellipse cx="256" cy="286" rx="210" ry="58" fill="none" stroke="url(#o-ring)" stroke-width="16" transform="rotate(-18 256 286)"/>
  <circle cx="256" cy="250" r="132" fill="url(#o-planet)"/>
  <path d="M256 118a132 132 0 0 1 0 264c-40 0-86-48-104-132 18-84 64-132 104-132z" fill="#6d4dff" opacity=".55"/>
  <ellipse cx="200" cy="196" rx="46" ry="26" fill="#fff" opacity=".72"/>
  <circle cx="214" cy="236" r="10" fill="#12141c"/>
  <circle cx="292" cy="236" r="10" fill="#12141c"/>
  <circle cx="217" cy="233" r="3" fill="#fff"/>
  <circle cx="295" cy="233" r="3" fill="#fff"/>
  <path d="M232 274c14 16 36 16 50 0" fill="none" stroke="#123" stroke-width="6" stroke-linecap="round"/>
  <circle cx="392" cy="132" r="22" fill="#f5f7ff"/>
  <circle cx="384" cy="124" r="8" fill="#7cf2ff"/>
  <circle cx="118" cy="168" r="8" fill="#ff7fdc"/>
  <circle cx="132" cy="210" r="4" fill="#7cf2ff"/>
</svg>`;
