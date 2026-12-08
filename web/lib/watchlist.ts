"use client";

import { useEffect, useState } from "react";

// Cross-service watchlist — a single list of niche/product queries shared by
// Trending, Demand Research and Reports. Persisted in localStorage; writes fire
// a window event so every mounted view stays in sync in real time.
export const WATCH_KEY = "dl_watchlist";
const EVENT = "dl-watchlist-change";

export function getWatch(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WATCH_KEY);
    const arr = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeWatch(list: string[]) {
  try {
    window.localStorage.setItem(WATCH_KEY, JSON.stringify(list));
  } catch {
    /* ignore quota / private mode */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: list }));
}

export function toggleWatch(q: string): string[] {
  const cur = getWatch();
  const next = cur.includes(q) ? cur.filter((x) => x !== q) : [...cur, q];
  writeWatch(next);
  return next;
}

export function removeWatch(q: string): string[] {
  const next = getWatch().filter((x) => x !== q);
  writeWatch(next);
  return next;
}

// React hook: live watchlist that updates across views, tabs and services.
export function useWatchlist(): [string[], (q: string) => void, (q: string) => void] {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => {
    setList(getWatch());
    const onChange = () => setList(getWatch());
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange); // other browser tabs
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);
  return [list, (q) => setList(toggleWatch(q)), (q) => setList(removeWatch(q))];
}
