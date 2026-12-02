export const MOTIONS = [
  { id: 'float', name: 'Float' },
  { id: 'pulse', name: 'Pulse' },
  { id: 'sparkle', name: 'Sparkle' },
  { id: 'pop', name: 'Pop' }
] as const;

export type MotionId = (typeof MOTIONS)[number]['id'];

export type StageEvent = 'chat' | 'sub' | 'raid' | 'voice';

export const STAGE_EVENTS: StageEvent[] = ['chat', 'sub', 'raid', 'voice'];
