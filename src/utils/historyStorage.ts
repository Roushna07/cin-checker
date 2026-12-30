import type { CinValidationResult, HistoryEntry } from '../types/cin';

const STORAGE_KEY = 'cin_checker_history_v1';
const MAX_HISTORY_ITEMS = 20;

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is HistoryEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.cin === 'string' &&
        typeof item.isValid === 'boolean' &&
        typeof item.errorCount === 'number' &&
        typeof item.summary === 'string' &&
        typeof item.validatedAt === 'string'
    );
  } catch {
    return [];
  }
}

export function saveHistory(entries: HistoryEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_HISTORY_ITEMS)));
  } catch {
    // Ignore storage quota or privacy mode errors gracefully
  }
}

export function buildHistoryEntry(result: CinValidationResult): HistoryEntry {
  const cin = result.normalizedInput || result.rawInput.trim() || '(empty)';
  let summary = '';

  if (result.isValid && result.decoded) {
    summary = `${result.decoded.listingStatusLabel} · ${result.decoded.stateName ?? result.decoded.stateCode} · ${result.decoded.incorporationYear} · ${result.decoded.companyTypeCode}`;
  } else if (result.errors.length > 0) {
    summary = result.errors[0].title;
  } else {
    summary = 'Format invalid';
  }

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    cin,
    isValid: result.isValid,
    errorCount: result.errors.length,
    summary,
    validatedAt: result.validatedAt,
  };
}

export function addHistoryEntry(existing: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  // Move duplicate CIN to top with updated timestamp instead of repeating rows
  const filtered = existing.filter((item) => item.cin.toUpperCase() !== entry.cin.toUpperCase());
  const next = [entry, ...filtered].slice(0, MAX_HISTORY_ITEMS);
  saveHistory(next);
  return next;
}

export function removeHistoryEntry(existing: HistoryEntry[], id: string): HistoryEntry[] {
  const next = existing.filter((item) => item.id !== id);
  saveHistory(next);
  return next;
}

export function clearHistoryStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}
