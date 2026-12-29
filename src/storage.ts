import type { Design, Draft, Saved } from "./model";
export type CacheData = {
  archive: Saved[];
  draft: Draft;
  invite: Design;
  prefs: {
    quality?: string;
    lowMotion?: boolean;
    cursor?: boolean;
    remember?: boolean;
  };
};
export function openStorage() {
  const store = {
    get<K extends keyof CacheData>(
      k: K,
      def: CacheData[K] | null,
    ): CacheData[K] | null {
      try {
        return JSON.parse(localStorage.getItem("bs2:" + k) ?? "null") ?? def;
      } catch {
        return def;
      }
    },
    set<K extends keyof CacheData>(k: K, x: CacheData[K] | null) {
      try {
        if (x === null) localStorage.removeItem("bs2:" + k);
        else localStorage.setItem("bs2:" + k, JSON.stringify(x));
        return true;
      } catch {
        return false;
      }
    },
  };
  let db: IDBDatabase | null = null,
    dbReady = new Promise<void>((resolve) => {
      try {
        let q = indexedDB.open("BASMA.art", 1);
        q.onupgradeneeded = () => q.result.createObjectStore("items");
        q.onsuccess = () => {
          db = q.result;
          resolve();
        };
        q.onerror = q.onblocked = () => resolve();
      } catch {
        resolve();
      }
    });
  async function cache<K extends keyof CacheData>(
    key: K,
    value?: CacheData[K] | null,
  ): Promise<CacheData[K] | true | undefined> {
    await dbReady;
    if (!db) return undefined;
    return new Promise((resolve) => {
      try {
        let t = db!.transaction(
            "items",
            value === undefined ? "readonly" : "readwrite",
          ),
          s = t.objectStore("items"),
          op =
            value === undefined
              ? s.get(key)
              : value === null
                ? s.delete(key)
                : s.put(value, key);
        t.oncomplete = () => resolve(value === undefined ? op.result : true);
        t.onerror = t.onabort = () => resolve(undefined);
      } catch {
        resolve(undefined);
      }
    });
  }
  return {
    store,
    cache,
    close: () => {
      void dbReady.then(() => db?.close());
    },
  };
}
