import { create } from 'zustand';

/** Discrete UI state only — per-frame values live in refs / motion values. */
export const useMuseum = create((set) => ({
  sparks: [],
  collect: (id) => set((s) => (s.sparks.includes(id) ? s : { sparks: [...s.sparks, id] })),
  secretOpen: false,
  setSecretOpen: (v) => set({ secretOpen: v }),
}));

/** Shared mutable journey position read by the 3D camera every frame. */
export const journey = { progress: 0, pointerX: 0, pointerY: 0 };
