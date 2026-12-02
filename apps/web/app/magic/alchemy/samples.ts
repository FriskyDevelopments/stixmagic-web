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

const NOVA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
  <rect width="640" height="640" fill="#2a3144"/>
  <path d="M150 470c40-90 80-150 170-160 90 10 130 70 170 160v70H150z" fill="#9d7dff"/>
  <path d="M168 500h304v36H168z" fill="#7cf2ff"/>
  <rect x="196" y="128" width="248" height="292" rx="124" fill="#f4efe6"/>
  <path d="M214 168c40-48 168-48 214 8 8 28-18 36-40 20-28-22-112-28-140-4-18 16-42 8-34-24z" fill="#1b2030"/>
  <rect x="214" y="246" width="212" height="78" rx="28" fill="#12141c"/>
  <rect x="232" y="264" width="86" height="42" rx="12" fill="#7cf2ff"/>
  <rect x="332" y="264" width="74" height="42" rx="12" fill="#ff7fdc"/>
  <path d="M286 360h68c8 22-8 36-34 36s-42-14-34-36z" fill="#e7b8a8"/>
</svg>`;

const MIC = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
  <rect width="640" height="640" fill="#243246"/>
  <rect x="246" y="78" width="148" height="268" rx="74" fill="#f5f7ff"/>
  <rect x="270" y="150" width="100" height="26" rx="8" fill="#7cf2ff"/>
  <rect x="270" y="194" width="100" height="16" rx="8" fill="#9d7dff"/>
  <path d="M196 268c0 92 56 150 124 150s124-58 124-150" fill="none" stroke="#f5f7ff" stroke-width="26" stroke-linecap="round"/>
  <rect x="307" y="418" width="26" height="78" rx="8" fill="#f5f7ff"/>
  <rect x="214" y="488" width="212" height="26" rx="13" fill="#ff7fdc"/>
  <rect x="292" y="514" width="56" height="18" rx="6" fill="#f5f7ff"/>
</svg>`;

const ORBIT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
  <rect width="640" height="640" fill="#1b2433"/>
  <ellipse cx="320" cy="330" rx="210" ry="64" fill="none" stroke="#ff7fdc" stroke-width="18" transform="rotate(-22 320 330)"/>
  <circle cx="320" cy="330" r="132" fill="#67e7f6"/>
  <path d="M320 198a132 132 0 0 1 0 264 100 132 0 0 0 0-264z" fill="#9d7dff"/>
  <ellipse cx="274" cy="286" rx="36" ry="22" fill="#f5f7ff" opacity="0.85"/>
  <circle cx="456" cy="196" r="26" fill="#f5f7ff"/>
  <circle cx="168" cy="214" r="10" fill="#7cf2ff"/>
</svg>`;
