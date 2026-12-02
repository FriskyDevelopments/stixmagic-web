export type Lang = 'en' | 'es';

export type Copy = {
  skip: string;
  navStudio: string;
  navHow: string;
  navReacts: string;
  navPlatforms: string;
  navLibrary: string;
  navMenu: string;
  langLabel: string;
  apply: string;
  download: string;
  exportPack: string;
  copyObsUrl: string;
  copyObsShort: string;
  downloadZip: string;
  viewEmbed: string;
  heroNote: string;
  brandLine: string;
  eyebrow: string;
  heroA: string;
  heroB: string;
  heroEm: string;
  lede: string;
  family: string;
  groupReactions: string;
  howTitle: string;
  stepImage: string;
  stepImageBody: string;
  stepEdge: string;
  stepEdgeBody: string;
  stepMotion: string;
  stepMotionBody: string;
  stepReady: string;
  stepReadyBody: string;
  stylesTitle: string;
  stylesLede: string;
  reactsTitle: string;
  reactsLede: string;
  platformsTitle: string;
  platformsLede: string;
  studioTitle: string;
  dropTitle: string;
  dropHint: string;
  chooseImage: string;
  consent: string;
  samples: string;
  styles: string;
  outline: string;
  chunk: string;
  glow: string;
  tint: string;
  tintAmount: string;
  caption: string;
  captionPlaceholder: string;
  stamp: string;
  stampHint: string;
  motion: string;
  everywhere: string;
  stream: string;
  emotes: string;
  discord: string;
  whatsapp: string;
  telegram: string;
  imessage: string;
  emoteNote: string;
  readable: string;
  hardToRead: string;
  chat: string;
  sub: string;
  raid: string;
  voice: string;
  stageQuiet: string;
  chatLine: string;
  subLine: string;
  raidLine: string;
  voiceLine: string;
  png: string;
  webp: string;
  copyObs: string;
  copied: string;
  gettingReady: string;
  alive: string;
  noSubject: string;
  badFile: string;
  bridgeTitle: string;
  bridgeHint: string;
  bridgeLocal: string;
  bridgeConnected: string;
  bridgeUnreachable: string;
  bridgeCheck: string;
  bridgePlaceholder: string;
  bridgeSent: string;
  bridgeMissed: string;
  bridgeImage: string;
  styleDie: string;
  styleNeon: string;
  styleHolo: string;
  styleGlitch: string;
  styleMatte: string;
  stylePixel: string;
  surfaceStream: string;
  surfaceEmote: string;
  surfaceDiscord: string;
  surfaceWhatsapp: string;
  surfaceTelegram: string;
  surfaceImessage: string;
};

export const copy: Record<Lang, Copy> = {
  en: {
    skip: 'Skip to content',
    navStudio: 'Studio',
    navHow: 'How it works',
    navReacts: 'It reacts',
    navPlatforms: 'Platforms',
    navLibrary: 'Library',
    navMenu: 'Menu',
    langLabel: 'Language',
    apply: 'Apply to my image ✦',
    download: 'Download ✦',
    exportPack: 'Export pack ✦',
    copyObsUrl: 'Copy OBS Browser Source URL',
    copyObsShort: 'Copy OBS URL',
    downloadZip: 'Download pack (.zip)',
    viewEmbed: 'View embed code',
    heroNote: 'Pick a style and the magic happens.',
    brandLine: 'Pick a style and the magic happens ✦',
    eyebrow: 'Living graphics for streamers',
    heroA: 'Make it here.',
    heroB: 'Have it',
    heroEm: 'everywhere.',
    lede: 'Overlays, stickers, emotes and tickers that react on their own to your chat, your voice and your subs. Make it once. It shows up on stream and in every chat you’re in.',
    family: 'Stix Magic · a Frisky Dev product',
    groupReactions: 'Group reactions',
    howTitle: 'Image, edge, motion, ready',
    stepImage: 'Image ○',
    stepImageBody: 'Bring a photo, a logo, or a sample. It stays on this device.',
    stepEdge: 'Edge △',
    stepEdgeBody: 'The cut, the outline, and the glow take the shape of your image.',
    stepMotion: 'Motion ✧',
    stepMotionBody: 'Float, pulse, sparkle, or pop. It moves because the moment calls for it.',
    stepReady: 'Ready ✦',
    stepReadyBody: 'The same sticker, sized for the stream and for every chat.',
    stylesTitle: 'Six styles, one image',
    stylesLede: 'Each look is rendered here, from the same sample. Open one in the studio.',
    reactsTitle: 'It reacts',
    reactsLede: 'Chat, a new sub, a raid, or a voice spike. The sticker answers on stage.',
    platformsTitle: 'Have it everywhere',
    platformsLede: 'One cut. A stream overlay, emotes, and the chats you already use.',
    studioTitle: 'Your image ○',
    dropTitle: 'Drop your image here',
    dropHint: 'PNG, WebP, or JPG. It stays on this device.',
    chooseImage: 'Choose an image',
    consent: 'Ask before you make a sticker of someone else’s face.',
    samples: 'Samples',
    styles: 'Style',
    outline: 'Outline',
    chunk: 'Chunk',
    glow: 'Glow',
    tint: 'Tint',
    tintAmount: 'Tint amount',
    caption: 'Caption',
    captionPlaceholder: 'A short name',
    stamp: 'Made-with mark',
    stampHint: 'Free exports carry it. Turn it off to preview the PRO look.',
    motion: 'Motion',
    everywhere: 'Everywhere',
    stream: 'Live stream',
    emotes: 'Emotes',
    discord: 'Discord',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    imessage: 'iMessage',
    emoteNote: '112, 56, and 28 px. The small one is the hard check.',
    readable: 'Readable at 28 px',
    hardToRead: 'Hard to read at 28 px. Thicken the outline.',
    chat: 'Chat',
    sub: 'New sub',
    raid: 'Hype raid',
    voice: 'Voice spike',
    stageQuiet: 'The stage is quiet.',
    chatLine: 'Chat · the sticker heard you',
    subLine: 'New sub · the mark wakes up',
    raidLine: 'Raid · hype on stage',
    voiceLine: 'Voice spike · glow follows the mic',
    png: 'PNG 512',
    webp: 'WebP 512',
    copyObs: 'Copy OBS snippet',
    copied: 'Snippet copied',
    gettingReady: 'Getting ready…',
    alive: 'Done. It’s alive ✦',
    noSubject: 'We couldn’t find a subject. Try a brighter photo, face to camera.',
    badFile: 'We couldn’t read that image. Try a PNG, WebP, or JPG.',
    bridgeTitle: 'Constellations bridge',
    bridgeHint: 'Leave this empty to stay on this device. A gateway speaks /sky and /stix.',
    bridgeLocal: 'Local alchemy',
    bridgeConnected: 'Bridge connected',
    bridgeUnreachable: 'Bridge unreachable',
    bridgeCheck: 'Check bridge',
    bridgePlaceholder: 'https://gateway.example',
    bridgeSent: 'The bridge took that event.',
    bridgeMissed: 'The bridge missed that one. The stage still reacted.',
    bridgeImage: 'Events can cross the bridge. Your image never does.',
    styleDie: 'A clean cut-out with a light border.',
    styleNeon: 'A cyan-to-magenta contour and a soft glow.',
    styleHolo: 'An iridescent foil across your image.',
    styleGlitch: 'Channel shift, scan lines, and a hard slice.',
    styleMatte: 'Flat color and a thick border for small sizes.',
    stylePixel: 'Chunked pixels with a hard edge.',
    surfaceStream: 'OBS, Twitch, and Kick. Transparent, inside the safe area.',
    surfaceEmote: 'Twitch and Kick emote sizes, including the 28 px check.',
    surfaceDiscord: 'Emoji at 128 px and a sticker at 320 px.',
    surfaceWhatsapp: '512×512 WebP sticker.',
    surfaceTelegram: '512×512 WebP sticker.',
    surfaceImessage: '300 px sticker for an iMessage pack.'
  },
  es: {
    skip: 'Saltar al contenido',
    navStudio: 'Estudio',
    navHow: 'Cómo funciona',
    navReacts: 'Reacciona',
    navPlatforms: 'Plataformas',
    navLibrary: 'Biblioteca',
    navMenu: 'Menú',
    langLabel: 'Idioma',
    apply: 'Aplicar a mi imagen ✦',
    download: 'Descargar ✦',
    exportPack: 'Exportar pack ✦',
    copyObsUrl: 'Copiar URL de OBS Browser Source',
    copyObsShort: 'Copiar URL de OBS',
    downloadZip: 'Descargar pack (.zip)',
    viewEmbed: 'Ver código',
    heroNote: 'Elige un estilo y la magia sucede.',
    brandLine: 'Elige un estilo y la magia sucede ✦',
    eyebrow: 'Gráficos vivos para quien transmite',
    heroA: 'Hazlo aquí.',
    heroB: 'Tenlo',
    heroEm: 'en todas partes.',
    lede: 'Overlays, stickers, emotes y tickers que reaccionan a tu chat, a tu voz y a tus subs. Lo haces una vez. Aparece en el stream y en cada chat donde estás.',
    family: 'Stix Magic · un producto de Frisky Dev',
    groupReactions: 'Reacciones de grupo',
    howTitle: 'Imagen, borde, motion, listo',
    stepImage: 'Imagen ○',
    stepImageBody: 'Trae una foto, un logo o una muestra. Se queda en este dispositivo.',
    stepEdge: 'Borde △',
    stepEdgeBody: 'El recorte, el contorno y el brillo toman la forma de tu imagen.',
    stepMotion: 'Motion ✧',
    stepMotionBody: 'Flota, late, brilla o salta. Se mueve cuando el momento lo pide.',
    stepReady: 'Listo ✦',
    stepReadyBody: 'El mismo sticker, a la medida del stream y de cada chat.',
    stylesTitle: 'Seis estilos, una imagen',
    stylesLede: 'Cada look se renderiza aquí, con la misma muestra. Ábrelo en el estudio.',
    reactsTitle: 'Reacciona',
    reactsLede: 'El chat, un sub nuevo, una raid o un pico de voz. El sticker contesta en el escenario.',
    platformsTitle: 'Tenlo en todas partes',
    platformsLede: 'Un solo recorte. Overlay de stream, emotes y los chats que ya usas.',
    studioTitle: 'Tu imagen ○',
    dropTitle: 'Suelta tu imagen aquí',
    dropHint: 'PNG, WebP o JPG. Se queda en este dispositivo.',
    chooseImage: 'Elegir una imagen',
    consent: 'Pide permiso antes de hacer un sticker con la cara de otra persona.',
    samples: 'Muestras',
    styles: 'Estilo',
    outline: 'Contorno',
    chunk: 'Bloque',
    glow: 'Brillo',
    tint: 'Tinte',
    tintAmount: 'Cantidad de tinte',
    caption: 'Texto',
    captionPlaceholder: 'Un nombre corto',
    stamp: 'Sello de autoría',
    stampHint: 'Las exportaciones gratis lo llevan. Apágalo para ver el look PRO.',
    motion: 'Motion',
    everywhere: 'En todas partes',
    stream: 'Stream en vivo',
    emotes: 'Emotes',
    discord: 'Discord',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    imessage: 'iMessage',
    emoteNote: '112, 56 y 28 px. El chico es la prueba difícil.',
    readable: 'Se lee a 28 px',
    hardToRead: 'Cuesta leerlo a 28 px. Engrosa el contorno.',
    chat: 'Chat',
    sub: 'Sub nuevo',
    raid: 'Raid de hype',
    voice: 'Pico de voz',
    stageQuiet: 'El escenario está en calma.',
    chatLine: 'Chat · el sticker te escuchó',
    subLine: 'Sub nuevo · la marca despierta',
    raidLine: 'Raid · hype en el escenario',
    voiceLine: 'Pico de voz · el brillo sigue el mic',
    png: 'PNG 512',
    webp: 'WebP 512',
    copyObs: 'Copiar snippet de OBS',
    copied: 'Snippet copiado',
    gettingReady: 'Preparando todo…',
    alive: 'Listo. Ya cobró vida ✦',
    noSubject: 'No encontramos un sujeto. Prueba con una foto más iluminada y de frente.',
    badFile: 'No pudimos leer esa imagen. Prueba con un PNG, WebP o JPG.',
    bridgeTitle: 'Puente Constellations',
    bridgeHint: 'Déjalo vacío para quedarte en este dispositivo. Un gateway habla /sky y /stix.',
    bridgeLocal: 'Alquimia local',
    bridgeConnected: 'Puente conectado',
    bridgeUnreachable: 'Puente inaccesible',
    bridgeCheck: 'Revisar puente',
    bridgePlaceholder: 'https://gateway.example',
    bridgeSent: 'El puente recibió el evento.',
    bridgeMissed: 'El puente no alcanzó ese. El escenario sí reaccionó.',
    bridgeImage: 'El evento puede cruzar el puente. Tu imagen no.',
    styleDie: 'Un recorte limpio con borde claro.',
    styleNeon: 'Un contorno de cian a magenta y un brillo suave.',
    styleHolo: 'Un foil iridiscente sobre tu imagen.',
    styleGlitch: 'Canales corridos, scanlines y un corte duro.',
    styleMatte: 'Color plano y un borde grueso para tamaños chicos.',
    stylePixel: 'Pixeles en bloque con borde duro.',
    surfaceStream: 'OBS, Twitch y Kick. Transparente, dentro del área segura.',
    surfaceEmote: 'Tamaños de emote de Twitch y Kick, con la prueba de 28 px.',
    surfaceDiscord: 'Emoji a 128 px y sticker a 320 px.',
    surfaceWhatsapp: 'Sticker WebP de 512×512.',
    surfaceTelegram: 'Sticker WebP de 512×512.',
    surfaceImessage: 'Sticker de 300 px para un pack de iMessage.'
  }
};

export const STYLE_COPY: Record<Lang, Record<string, string>> = {
  en: {
    'die-cut': copy.en.styleDie,
    neon: copy.en.styleNeon,
    holo: copy.en.styleHolo,
    glitch: copy.en.styleGlitch,
    matte: copy.en.styleMatte,
    pixel: copy.en.stylePixel
  },
  es: {
    'die-cut': copy.es.styleDie,
    neon: copy.es.styleNeon,
    holo: copy.es.styleHolo,
    glitch: copy.es.styleGlitch,
    matte: copy.es.styleMatte,
    pixel: copy.es.stylePixel
  }
};
