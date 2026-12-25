/**
 * Account-scoped, in-memory cache for short-lived profile avatar signed URLs.
 *
 * The cache is intentionally browser-memory only (no storage system): keys are
 * scoped by account email + avatar path, and entries expire before the signed
 * URL returned by /api/account/avatar (5 minutes) stops working.
 */
export type WorkspaceAvatarEntry = {
  email: string;
  path: string;
  url: string;
  expiresAt: number;
};

const AVATAR_SIGNED_URL_TTL_MS = 5 * 60 * 1000;
const SIGNED_URL_SAFETY_MARGIN_MS = 30 * 1000;

const cache = new Map<string, WorkspaceAvatarEntry>();
const dirtyAccounts = new Set<string>();

const SESSION_AVATAR_KEY = "dnaos:account-avatar:v1";

type SessionAvatar = {
  email: string;
  path: string;
  data: string;
};

function readSessionAvatar(): SessionAvatar | null {
  try {
    const raw = sessionStorage.getItem(SESSION_AVATAR_KEY);
    if (!raw) return null;
    const entry = JSON.parse(raw) as SessionAvatar;
    if (
      typeof entry.email !== "string" ||
      typeof entry.path !== "string" ||
      typeof entry.data !== "string" ||
      !entry.data.startsWith("data:image/")
    ) return null;
    return entry;
  } catch {
    return null;
  }
}

function clearSessionAvatar(): void {
  try {
    sessionStorage.removeItem(SESSION_AVATAR_KEY);
  } catch {}
}

function saveSessionAvatar(entry: SessionAvatar): void {
  try {
    sessionStorage.setItem(
      SESSION_AVATAR_KEY,
      JSON.stringify(entry),
    );
  } catch {}
}

async function normalizeAvatarImage(blob: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(blob);

  try {
    const scale = Math.min(1, 256 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");

    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Avatar canvas unavailable");

    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.85, 0.7, 0.5, 0.3]) {
      const output = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/webp", quality);
      });

      if (output && output.type === "image/webp" && output.size <= 102400) {
        return output;
      }
    }

    throw new Error("Avatar exceeds runtime size limit");
  } finally {
    bitmap.close();
  }
}

function encodeAvatar(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}


function releaseAvatar(key: string): void {
  const entry = cache.get(key);
  if (entry?.url.startsWith("blob:")) {
    URL.revokeObjectURL(entry.url);
  }
  cache.delete(key);
}

function releaseAllAvatars(): void {
  for (const key of cache.keys()) releaseAvatar(key);
}


function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function cacheKey(email: string, path: string): string {
  return JSON.stringify([normalizeEmail(email), path]);
}

/** Prefer the signed URL's own `exp` claim; fall back to the route's 5-minute TTL. */
function signedUrlExpiresAt(url: string, now: number): number {
  let expiresAt = now + AVATAR_SIGNED_URL_TTL_MS;
  try {
    const token = new URL(url).searchParams.get("token");
    const payload = token?.split(".")[1];
    if (payload) {
      const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
      const decoded = JSON.parse(atob(padded)) as { exp?: unknown };
      if (typeof decoded.exp === "number" && decoded.exp * 1000 > now) {
        expiresAt = decoded.exp * 1000;
      }
    }
  } catch {
    // Fall back to the route's signed URL window.
  }
  return Math.max(now, expiresAt - SIGNED_URL_SAFETY_MARGIN_MS);
}

export function readWorkspaceAvatar(
  email: string,
  path: string,
  now = Date.now(),
): WorkspaceAvatarEntry | null {
  const key = cacheKey(email, path);
  const entry = cache.get(key);
  if (!entry) {
    const saved = readSessionAvatar();

    if (
      !saved ||
      normalizeEmail(saved.email) !== normalizeEmail(email) ||
      saved.path !== path
    ) return null;

    const restored: WorkspaceAvatarEntry = {
      email,
      path,
      url: saved.data,
      expiresAt: Number.POSITIVE_INFINITY,
    };

    cache.set(key, restored);
    return restored;
  }
  if (entry.expiresAt <= now) {
    releaseAvatar(key);
    return null;
  }
  return entry;
}

export function writeWorkspaceAvatar(
  email: string,
  path: string,
  url: string,
  now = Date.now(),
): WorkspaceAvatarEntry {
  const entry: WorkspaceAvatarEntry = {
    email,
    path,
    url,
    expiresAt: signedUrlExpiresAt(url, now),
  };
  cache.set(cacheKey(email, path), entry);
  return entry;
}

export function removeWorkspaceAvatar(email: string, path: string): void {
  const saved = readSessionAvatar();
  if (
    saved &&
    normalizeEmail(saved.email) === normalizeEmail(email) &&
    saved.path === path
  ) clearSessionAvatar();
  releaseAvatar(cacheKey(email, path));
}

export function invalidateWorkspaceAvatar(path?: string | null): void {
  const saved = readSessionAvatar();
  if (!path || saved?.path === path) clearSessionAvatar();
  for (const key of pendingAvatarRequests.keys()) {
    if (!path || JSON.parse(key)[1] === path) {
      pendingAvatarRequests.delete(key);
    }
  }
  if (!path) {
    releaseAllAvatars();
    return;
  }
  for (const [key, entry] of cache) {
    if (entry.path === path) releaseAvatar(key);
  }
}

/** Keep only the active account's entries so account switching never reuses another account's URL. */
export function retainWorkspaceAvatarAccount(email: string): void {
  const saved = readSessionAvatar();
  if (saved && normalizeEmail(saved.email) !== normalizeEmail(email)) {
    clearSessionAvatar();
  }
  const target = normalizeEmail(email);
  for (const key of pendingAvatarRequests.keys()) {
    if (JSON.parse(key)[0] !== target) {
      pendingAvatarRequests.delete(key);
    }
  }

  for (const [key, entry] of cache) {
    if (normalizeEmail(entry.email) !== target) releaseAvatar(key);
  }
}

export function clearWorkspaceAvatarCache(): void {
  clearSessionAvatar();
  pendingAvatarRequests.clear();
  releaseAllAvatars();
  dirtyAccounts.clear();
}

/** Mark an account's avatar as changed so the mounted Workspace refreshes its profile props once. */
export function markWorkspaceAvatarDirty(email?: string | null): void {
  dirtyAccounts.add(email ? normalizeEmail(email) : "*");
}

export function consumeWorkspaceAvatarDirty(email: string): boolean {
  const target = normalizeEmail(email);
  if (dirtyAccounts.delete(target)) return true;
  return dirtyAccounts.delete("*");
}


const pendingAvatarRequests = new Map<
  string, Promise<WorkspaceAvatarEntry | null>
>();

export function resolveWorkspaceAvatar(
  email: string,
  path: string,
): Promise<WorkspaceAvatarEntry | null> {
  const cached = readWorkspaceAvatar(email, path);
  if (cached) return Promise.resolve(cached);

  const key = cacheKey(email, path);
  const pending = pendingAvatarRequests.get(key);
  if (pending) return pending;

  const request = Promise.resolve().then(async () => {
    try {
      const res = await fetch(
        `/api/account/avatar?path=${encodeURIComponent(path)}`,
        { credentials: "same-origin", cache: "no-store" },
      );
      if (!res.ok) return null;
      const json = await res.json();
      if (typeof json.url !== "string") return null;
      if (pendingAvatarRequests.get(key) !== request) return null;
      let blob: Blob;
        let data: string;

        try {
          const image = await fetch(json.url, {
            credentials: "omit",
          });

          if (!image.ok) {
            throw new Error("Avatar download failed");
          }

          blob = await normalizeAvatarImage(await image.blob());
          data = await encodeAvatar(blob);
        } catch {
          if (pendingAvatarRequests.get(key) !== request) return null;
          return writeWorkspaceAvatar(email, path, json.url);
        }

        if (pendingAvatarRequests.get(key) !== request) return null;

        saveSessionAvatar({ email, path, data });

        if (pendingAvatarRequests.get(key) !== request) return null;

        const url = data;

        const entry: WorkspaceAvatarEntry = {
          email,
          path,
          url,
          expiresAt: Number.POSITIVE_INFINITY,
        };

        cache.set(key, entry);
        return entry;
    } catch {
      return null;
    }
  }).finally(() => {
    if (pendingAvatarRequests.get(key) === request) {
      pendingAvatarRequests.delete(key);
    }
  });

  pendingAvatarRequests.set(key, request);
  return request;
}
