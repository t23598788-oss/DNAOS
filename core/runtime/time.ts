/**
 * DNA OS Shared Runtime Time
 *
 * Single authoritative time source for the central runtime.
 * Provides UTC timestamps, business timezone display, monotonic
 * duration measurement, and expiration evaluation.
 *
 * Time is available independently of AI, business engines,
 * communication channels, and business identity.
 *
 * Default business timezone: Asia/Bangkok (when no authorized
 * business timezone is configured).
 */

// ── Constants ──

export const DEFAULT_BUSINESS_TIMEZONE = "Asia/Bangkok";

// ── Trusted Time (system clock) ──

/**
 * Returns the current trusted system time as an ISO 8601 UTC string.
 * This is the single entry point for all runtime timestamps.
 */
export function getTrustedTime(): string {
  return new Date().toISOString();
}

/**
 * Returns the current trusted system time as epoch milliseconds.
 */
export function getTrustedTimeMs(): number {
  return Date.now();
}

/**
 * Returns the current trusted system time as a Date object.
 */
export function getTrustedDate(): Date {
  return new Date();
}

// ── UTC Timestamps ──

/**
 * Returns the current UTC timestamp (same as getTrustedTime).
 * Explicit alias for clarity in code that needs UTC semantics.
 */
export function getUtcTimestamp(): string {
  return new Date().toISOString();
}

/**
 * Returns the current UTC timestamp as epoch milliseconds.
 */
export function getUtcTimestampMs(): number {
  return Date.now();
}

// ── Business Timezone ──

/**
 * Returns the configured business timezone.
 * Reads from DNA_OS_BUSINESS_TIMEZONE env var.
 * Falls back to Asia/Bangkok when not configured.
 * Independent of business identity / company.
 */
export function getBusinessTimezone(): string {
  const tz = process.env.DNA_OS_BUSINESS_TIMEZONE?.trim();
  return tz || DEFAULT_BUSINESS_TIMEZONE;
}

/**
 * Converts a UTC ISO string to a display string in the business timezone.
 */
export function toBusinessTime(utcIso: string): string {
  try {
    const date = new Date(utcIso);
    return date.toLocaleString("en-GB", { timeZone: getBusinessTimezone() });
  } catch {
    return utcIso;
  }
}

/**
 * Converts a UTC ISO string to a display string in the business timezone
 * with full date/time formatting.
 */
export function toBusinessTimeFormatted(utcIso: string): string {
  try {
    const date = new Date(utcIso);
    return date.toLocaleString("th-TH", {
      timeZone: getBusinessTimezone(),
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return utcIso;
  }
}

// ── Monotonic Duration Measurement ──

/**
 * Returns a monotonic timestamp for elapsed duration measurement.
 * Uses performance.now() which is monotonic in both Node and browser.
 * NOT a wall-clock time — use getTrustedTime() for timestamps.
 */
export function getMonotonicNow(): number {
  if (typeof performance !== "undefined" && typeof performance.now === "function") {
    return performance.now();
  }
  // Fallback for environments without performance (should not happen in Node 16+)
  return Date.now();
}

/**
 * Measures elapsed duration between two monotonic timestamps.
 * Returns duration in milliseconds.
 */
export function measureDuration(startMs: number, endMs?: number): number {
  const end = endMs ?? getMonotonicNow();
  return Math.max(0, end - startMs);
}

/**
 * Creates a timer for measuring processing duration.
 * Returns an object with start() and elapsed() methods.
 */
export function createDurationTimer(): { start: () => void; elapsed: () => number; reset: () => void } {
  let startTime = getMonotonicNow();
  return {
    start: () => { startTime = getMonotonicNow(); },
    elapsed: () => measureDuration(startTime),
    reset: () => { startTime = getMonotonicNow(); },
  };
}

// ── Timestamp Preservation ──

/**
 * Preserves an original occurrence timestamp.
 * Returns the original if valid, otherwise returns current trusted time.
 * Used to maintain original event time across retries/recovery.
 */
export function preserveOccurrenceTime(original: string | null | undefined): string | null {
  if (original && typeof original === "string" && original.trim() !== "") {
    try {
      const d = new Date(original);
      if (!isNaN(d.getTime())) return original.trim();
    } catch {
      // fall through
    }
  }
  return null; // Unknown — distinguishable from actual occurrence time
}

// ── Expiration / Deadline Evaluation ──

/**
 * Evaluates whether a deadline has expired.
 * Returns true if the deadline is in the past (expired).
 */
export function isExpired(deadlineIso: string | null | undefined): boolean {
  if (!deadlineIso) return false;
  try {
    const deadline = new Date(deadlineIso).getTime();
    if (isNaN(deadline)) return false;
    return getTrustedTimeMs() >= deadline;
  } catch {
    return false;
  }
}

/**
 * Evaluates whether a deadline is still active (not expired).
 * Returns true if the deadline is in the future or null.
 */
export function isActive(deadlineIso: string | null | undefined): boolean {
  return !isExpired(deadlineIso);
}

/**
 * Evaluates a lease: returns true if the lease is still active.
 */
export function isLeaseActive(leaseUntilIso: string | null | undefined): boolean {
  if (!leaseUntilIso) return false;
  return !isExpired(leaseUntilIso);
}

/**
 * Evaluates a lease: returns true if the lease has expired.
 */
export function isLeaseExpired(leaseUntilIso: string | null | undefined): boolean {
  if (!leaseUntilIso) return true; // no lease = expired
  return isExpired(leaseUntilIso);
}

/**
 * Checks if a timestamp is within a given TTL (in milliseconds).
 * Returns true if (now - timestamp) < ttlMs.
 */
export function isWithinTtl(timestampIso: string | null | undefined, ttlMs: number): boolean {
  if (!timestampIso) return false;
  try {
    const ts = new Date(timestampIso).getTime();
    if (isNaN(ts)) return false;
    return (getTrustedTimeMs() - ts) < ttlMs;
  } catch {
    return false;
  }
}

// ── Boundary Condition Helpers ──

/**
 * Returns true if now is exactly at or past the deadline.
 * Boundary: deadline === now → expired (inclusive).
 */
export function isAtOrPastDeadline(deadlineIso: string | null | undefined): boolean {
  if (!deadlineIso) return false;
  try {
    const deadline = new Date(deadlineIso).getTime();
    if (isNaN(deadline)) return false;
    return getTrustedTimeMs() >= deadline;
  } catch {
    return false;
  }
}

/**
 * Returns the remaining time until a deadline (in ms).
 * Returns 0 if expired, negative if expired.
 */
export function remainingUntil(deadlineIso: string | null | undefined): number {
  if (!deadlineIso) return Infinity;
  try {
    const deadline = new Date(deadlineIso).getTime();
    if (isNaN(deadline)) return Infinity;
    return deadline - getTrustedTimeMs();
  } catch {
    return Infinity;
  }
}
