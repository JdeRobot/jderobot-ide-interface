const CACHE_PREFIX = "jderobot-ide:file-cache:";

export interface CachedFileEntry {
  content: string;
  synced: boolean;
  updatedAt: number;
}

const getStorage = (): Storage | null => {
  if (typeof window === "undefined" || !window.localStorage) {
    return null;
  }
  return window.localStorage;
};

export const buildFileCacheKey = (project: string, filePath: string): string => {
  return `${CACHE_PREFIX}${project}:${filePath}`;
};

export const getCachedFile = (
  project: string,
  filePath: string,
): CachedFileEntry | null => {
  const storage = getStorage();
  if (!storage) {
    return null;
  }
  try {
    const raw = storage.getItem(buildFileCacheKey(project, filePath));
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<CachedFileEntry>;
    if (typeof parsed.content !== "string") {
      return null;
    }
    return {
      content: parsed.content,
      synced: Boolean(parsed.synced),
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0,
    };
  } catch {
    return null;
  }
};

export const setCachedFile = (
  project: string,
  filePath: string,
  content: string,
  synced: boolean,
): void => {
  const storage = getStorage();
  if (!storage) {
    return;
  }
  try {
    const entry: CachedFileEntry = {
      content,
      synced,
      updatedAt: Date.now(),
    };
    storage.setItem(buildFileCacheKey(project, filePath), JSON.stringify(entry));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
};

export const removeCachedFile = (project: string, filePath: string): void => {
  const storage = getStorage();
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(buildFileCacheKey(project, filePath));
  } catch {
    // Ignore storage errors
  }
};
