import { create } from 'zustand';

/** Timeline order (position 0..11). INTERNAL maps position -> HTML scene class index. */
export const INTERNAL = [0, 1, 2, 7, 4, 5, 6, 8, 3, 9, 10, 11];
export const TITLES = [
  'Before It Began', 'The First Message', 'The Park Bench', 'Seen From Afar',
  'The Jealousy Test', '14 February 2022', 'Every Lane Became Ours',
  'Fights and Making Up', 'The Sulky Phone Call', 'Building a Life',
  'Personal Cameraman', 'Five Years',
];
export const HINTS = [
  'Press and hold the phone to rewind time',
  'His Hi just arrived — send your reply',
  'Drag the slider to close the distance',
  'Drag the light and find me in the crowd',
  'Choose your answer',
  'Rub the date open, then answer',
  'He is late again — scold him first, then ride',
  'Tap three times and let him make up',
  'You are angry — call Aru anyway',
  'Press and hold to move time forward',
  'Press the shutter and photograph the model',
  'Tap the memory orbs, open the letter',
];

export const useFilm = create((set, get) => ({
  scene: 0,
  direction: 1,
  unlocked: Array(12).fill(false),
  progress: Array(12).fill(0),
  hearts: Array(12).fill(false),
  finished: false,
  maxPos: 0,
  muted: false,
  hint: null,
  ghost: false,
  go: (scene) =>
    set((s) => ({
      scene: Math.max(0, Math.min(11, scene)),
      direction: scene >= s.scene ? 1 : -1,
      maxPos: Math.max(s.maxPos, scene),
      finished: s.finished || scene === 11,
      hint: null,
    })),
  next: () => get().go(get().scene + 1),
  prev: () => get().go(get().scene - 1),
  setProgress: (scene, p) =>
    set((s) => {
      if (p <= s.progress[scene]) return s;
      const progress = [...s.progress];
      progress[scene] = Math.min(1, p);
      return { progress };
    }),
  unlock: (scene) =>
    set((s) => {
      const unlocked = [...s.unlocked];
      const progress = [...s.progress];
      unlocked[scene] = true;
      progress[scene] = 1;
      return { unlocked, progress, maxPos: Math.max(s.maxPos, Math.min(11, scene + 1)) };
    }),
  findHeart: (scene) =>
    set((s) => {
      if (s.hearts[scene]) return s;
      const hearts = [...s.hearts];
      hearts[scene] = true;
      return { hearts };
    }),
  setMuted: (muted) => set({ muted }),
  setHint: (hint) => set({ hint }),
  setGhost: (ghost) => set({ ghost }),
  restore: (patch) => set(patch),
}));

export const heartsFound = (hearts) => hearts.filter(Boolean).length;
