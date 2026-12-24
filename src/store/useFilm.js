import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const SCENES = [
  'Prologue', 'The First Message', 'The Bench', 'Seen From Afar',
  'The Jealousy Test', '14 February', 'The City Is Ours', 'Fights',
  'The Sulk Call', 'Tomorrow', 'Personal Cameraman', 'Finale',
];

export const useFilm = create()(
  persist(
    (set, get) => ({
      scene: 0,
      direction: 1,
      unlocked: Array(12).fill(false),
      hearts: Array(12).fill(false),
      finished: false,
      muted: false,
      go: (scene) =>
        set((s) => ({
          scene: Math.max(0, Math.min(11, scene)),
          direction: scene >= s.scene ? 1 : -1,
          finished: s.finished || scene === 11,
        })),
      next: () => get().go(get().scene + 1),
      prev: () => get().go(get().scene - 1),
      unlock: (scene) =>
        set((s) => {
          const unlocked = [...s.unlocked];
          unlocked[scene] = true;
          return { unlocked };
        }),
      findHeart: (scene) =>
        set((s) => {
          if (s.hearts[scene]) return s;
          const hearts = [...s.hearts];
          hearts[scene] = true;
          return { hearts };
        }),
      setMuted: (muted) => set({ muted }),
      reset: () =>
        set({ scene: 0, direction: 1, unlocked: Array(12).fill(false), hearts: Array(12).fill(false), finished: false }),
    }),
    { name: '14-february-film-v2', partialize: (s) => ({ hearts: s.hearts, finished: s.finished, muted: s.muted }) },
  ),
);

export const heartsFound = (hearts) => hearts.filter(Boolean).length;
