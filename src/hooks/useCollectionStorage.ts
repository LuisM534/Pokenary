"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { Card } from "@/lib/types";

const FAVORITES_KEY = "pokenary:favorites";
const RECENT_KEY = "pokenary:recent";
const VIEWED_KEY = "pokenary:viewed";
const MAX_RECENT = 12;

type StoredCard = Card & { savedAt: number };

type CollectionSnapshot = {
  favorites: StoredCard[];
  recent: StoredCard[];
  viewedIds: string[];
};

const EMPTY_FAVORITES: StoredCard[] = [];
const EMPTY_RECENT: StoredCard[] = [];
const EMPTY_VIEWED: string[] = [];

const SERVER_SNAPSHOT: CollectionSnapshot = {
  favorites: EMPTY_FAVORITES,
  recent: EMPTY_RECENT,
  viewedIds: EMPTY_VIEWED,
};

const listeners = new Set<() => void>();
let hydrated = false;

let cachedRaw = { favorites: "", recent: "", viewed: "" };
let cachedSnapshot: CollectionSnapshot = SERVER_SNAPSHOT;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

function readRaw(key: string) {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(key) ?? "";
}

function parseStored<T>(raw: string, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getSnapshot(): CollectionSnapshot {
  if (!hydrated) return SERVER_SNAPSHOT;

  const favoritesRaw = readRaw(FAVORITES_KEY);
  const recentRaw = readRaw(RECENT_KEY);
  const viewedRaw = readRaw(VIEWED_KEY);

  if (
    favoritesRaw === cachedRaw.favorites &&
    recentRaw === cachedRaw.recent &&
    viewedRaw === cachedRaw.viewed
  ) {
    return cachedSnapshot;
  }

  cachedRaw = {
    favorites: favoritesRaw,
    recent: recentRaw,
    viewed: viewedRaw,
  };

  cachedSnapshot = {
    favorites: parseStored(favoritesRaw, EMPTY_FAVORITES),
    recent: parseStored(recentRaw, EMPTY_RECENT),
    viewedIds: parseStored(viewedRaw, EMPTY_VIEWED),
  };

  return cachedSnapshot;
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

function writeJson(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
  notify();
}

export function useCollectionStorage() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    hydrated = true;
    notify();
  }, []);

  const { favorites, recent, viewedIds } = snapshot;

  const isFavorite = useCallback(
    (id: string) => favorites.some((c) => c.id === id),
    [favorites],
  );

  const toggleFavorite = useCallback((card: Card) => {
    const prev = getSnapshot().favorites;
    const exists = prev.some((c) => c.id === card.id);
    const next = exists
      ? prev.filter((c) => c.id !== card.id)
      : [{ ...card, savedAt: Date.now() }, ...prev];
    writeJson(FAVORITES_KEY, next);
  }, []);

  const markViewed = useCallback((card: Card) => {
    const current = getSnapshot();
    const viewed = [
      card.id,
      ...current.viewedIds.filter((id) => id !== card.id),
    ];
    writeJson(VIEWED_KEY, viewed);

    const nextRecent = [
      { ...card, savedAt: Date.now() },
      ...current.recent.filter((c) => c.id !== card.id),
    ].slice(0, MAX_RECENT);
    writeJson(RECENT_KEY, nextRecent);
  }, []);

  const removeRecent = useCallback((cardId: string) => {
    const next = getSnapshot().recent.filter((c) => c.id !== cardId);
    writeJson(RECENT_KEY, next);
  }, []);

  const clearRecent = useCallback(() => {
    writeJson(RECENT_KEY, EMPTY_RECENT);
  }, []);

  return {
    ready: hydrated,
    favorites,
    recent,
    viewedIds,
    isFavorite,
    toggleFavorite,
    markViewed,
    removeRecent,
    clearRecent,
    favoriteCount: favorites.length,
    viewedCount: viewedIds.length,
  };
}
