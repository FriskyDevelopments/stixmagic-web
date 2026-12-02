export const EXPORTS = [
  { file: 'png/overlay-512.png', size: 512, kind: 'png' as const },
  { file: 'png/emote-112.png', size: 112, kind: 'png' as const },
  { file: 'png/emote-56.png', size: 56, kind: 'png' as const },
  { file: 'png/emote-28.png', size: 28, kind: 'png' as const },
  { file: 'png/discord-emoji-128.png', size: 128, kind: 'png' as const },
  { file: 'png/discord-sticker-320.png', size: 320, kind: 'png' as const },
  { file: 'png/imessage-300.png', size: 300, kind: 'png' as const },
  { file: 'webp/telegram-512.webp', size: 512, kind: 'webp' as const },
  { file: 'webp/whatsapp-512.webp', size: 512, kind: 'webp' as const }
] as const;

export type ExportTarget = (typeof EXPORTS)[number];

export function exportReadme(): string {
  return [
    'Stix Magic export pack',
    'Made on this device. The image was not uploaded.',
    '',
    'png/overlay-512.png        stream overlay sticker',
    'png/emote-112.png          Twitch / Kick large emote',
    'png/emote-56.png           Twitch / Kick medium emote',
    'png/emote-28.png           Twitch / Kick small emote',
    'png/discord-emoji-128.png  Discord emoji',
    'png/discord-sticker-320.png Discord sticker',
    'png/imessage-300.png       iMessage sticker',
    'webp/telegram-512.webp     Telegram sticker',
    'webp/whatsapp-512.webp     WhatsApp sticker',
    'obs/overlay.html           OBS browser source',
    '',
    'OBS: add a Browser Source, check Local file, and choose obs/overlay.html.',
    'Width 1920, height 1080, transparent. The sticker sits inside the safe area.',
    ''
  ].join('\n');
}
