import assert from "node:assert/strict";
import test from "node:test";
import {
  buildFileCacheKey,
  getCachedFile,
  removeCachedFile,
  setCachedFile,
} from "./fileCache.ts";

function installMockWindowStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    },
  };
  (globalThis as Record<string, unknown>).window = { localStorage: mockStorage };
  return store;
}

test("setCachedFile, getCachedFile, and removeCachedFile round-trip", () => {
  const store = installMockWindowStorage();
  setCachedFile("follow_line", "academy.py", "print('hello')", false);

  const key = buildFileCacheKey("follow_line", "academy.py");
  assert.equal(store.has(key), true);

  const entry = getCachedFile("follow_line", "academy.py");
  assert.ok(entry);
  assert.equal(entry.content, "print('hello')");
  assert.equal(entry.synced, false);

  setCachedFile("follow_line", "academy.py", "print('saved')", true);
  const syncedEntry = getCachedFile("follow_line", "academy.py");
  assert.ok(syncedEntry);
  assert.equal(syncedEntry.content, "print('saved')");
  assert.equal(syncedEntry.synced, true);

  removeCachedFile("follow_line", "academy.py");
  assert.equal(getCachedFile("follow_line", "academy.py"), null);
});
