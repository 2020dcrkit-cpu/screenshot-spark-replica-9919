// The only place the app reads and writes saved records. Today it keeps them in
// this browser; moving to a database later means changing this file only.
import { useSyncExternalStore } from "react";
import { seedDb, type Db } from "./crm-data";

const KEY = "sv-infotech-crm-v1";
let state: Db | undefined;
const listeners = new Set<() => void>();

function read(): Db {
  if (state) return state;
  let loaded = seedDb;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) loaded = { ...seedDb, ...(JSON.parse(raw) as Partial<Db>) };
  } catch {
    loaded = seedDb;
  }
  state = loaded;
  return state;
}

function commit(next: Db) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: keep working with the in-memory copy.
  }
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useDb(): Db {
  return useSyncExternalStore(subscribe, read, () => seedDb);
}

export function updateDb(fn: (db: Db) => Db) {
  commit(fn(read()));
}

export function resetDb() {
  commit(seedDb);
}
