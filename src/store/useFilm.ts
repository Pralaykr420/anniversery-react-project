import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const SCENES = [
  'Prologue', 'The First Message', 'The Bench', 'Seen From Afar',
  'The Jealousy Test', '14 February', 'The City Is Ours', 'Fights',
  'The Sulk Call', 'Tomorrow', 'Personal Cameraman', 'Finale',
] as const;

interface FilmState {
  scene: number;
  direction: 1 | -1;
  unlocked: boolean[];      // scene interaction completed
  hearts: boolean[];        // hidden heart found per scene
  finished: boolean;        // reached finale once -> chapter select
  muted: boolean;
  go: (scene: number) => void;
  next: () => void;
  prev: () => void;
  unlock: (scene: number) => void;
  findHeart: (scene: number) => void;
  setMuted: (m: boolean) => void;
  reset: () => void;
}

export const useFilm = create<FilmState>()(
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
    { name: '14-february-film', partialize: (s) => ({ hearts: s.hearts, finished: s.finished, muted: s.muted }) },
  ),
);

export const heartsFound = (hearts: boolean[]) => hearts.filter(Boolean).length;
