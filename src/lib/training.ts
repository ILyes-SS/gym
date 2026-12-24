"use client";

import { useSyncExternalStore } from "react";
import { isLevel, isPlan, type Level, type PlanSlug } from "./plans";

/** Progress lives on this device, so training works with or without an account. */
type Entry = { sets: Record<string, number>; done: boolean };
export type Training = {
  plan: PlanSlug | null;
  level: Level | null;
  weights: Record<string, string>;
  /** Keyed by date|plan|day index. */
  log: Record<string, Entry>;
};

const KEY = "gym:training";
const empty: Training = { plan: null, level: null, weights: {}, log: {} };
let current: Training | null = null;
const listeners = new Set<() => void>();

function read(): Training {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      plan: isPlan(raw.plan) ? raw.plan : null,
      level: isLevel(raw.level) ? raw.level : null,
      weights: raw.weights ?? {},
      log: raw.log ?? {},
    };
  } catch {
    return empty;
  }
}

const snapshot = () => (current ??= read());

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    current = read();
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useTraining = () => useSyncExternalStore(subscribe, snapshot, () => empty);

export function updateTraining(change: (state: Training) => Partial<Training>) {
  current = { ...snapshot(), ...change(snapshot()) };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Storage is full or blocked: keep going in memory.
  }
  listeners.forEach((listener) => listener());
}

const noop = () => () => {};
/** Monday is 0. Null while rendering on the server, which can't know the visitor's day. */
export const useToday = () =>
  useSyncExternalStore<number | null>(noop, () => (new Date().getDay() + 6) % 7, () => null);

const dateKey = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");

export const sessionKey = (plan: PlanSlug, day: number) => `${dateKey(new Date())}|${plan}|${day}`;

/** Day indexes of this plan finished since Monday. */
export function finishedThisWeek(state: Training, plan: PlanSlug) {
  const monday = new Date();
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const since = dateKey(monday);
  return new Set(
    Object.entries(state.log)
      .map(([key, entry]) => ({ parts: key.split("|"), entry }))
      .filter(({ parts, entry }) => entry.done && parts[0] >= since && parts[1] === plan)
      .map(({ parts }) => Number(parts[2])),
  );
}
