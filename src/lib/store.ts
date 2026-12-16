"use client";
import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
type State = { theme: Theme; chapter: string; invert: boolean; menuOpen: boolean; logoDocked: boolean };

let state: State = { theme: "dark", chapter: "intro", invert: false, menuOpen: false, logoDocked: true };
const listeners = new Set<() => void>();

export const store = {
  get: () => state,
  set(patch: Partial<State>) {
    const next = { ...state, ...patch };
    if (Object.keys(patch).every((k) => state[k as keyof State] === next[k as keyof State])) return;
    state = next;
    const root = document.documentElement;
    const applyInvert = state.invert && state.chapter === "philosophy";
    const effective: Theme = applyInvert ? (state.theme === "light" ? "dark" : "light") : state.theme;
    root.dataset.theme = effective;
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

const server = (): State => ({ theme: "dark", chapter: "intro", invert: false, menuOpen: false, logoDocked: true });

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => selector(store.get()), () => selector(server()));
}
