import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { HistoryEntry } from '../types/cin';

interface ValidationHistoryProps {
  entries: HistoryEntry[];
  onSelectEntry: (cin: string) => void;
  onRemoveEntry: (id: string) => void;
  onClearHistory: () => void;
  onTryExample: () => void;
}

type HistoryFilter = 'all' | 'valid' | 'invalid';

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return new Date(isoDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function ValidationHistory({
  entries,
  onSelectEntry,
  onRemoveEntry,
  onClearHistory,
  onTryExample,
}: ValidationHistoryProps) {
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const counts = useMemo(() => {
    const valid = entries.filter((e) => e.isValid).length;
    return {
      all: entries.length,
      valid,
      invalid: entries.length - valid,
    };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter === 'valid' && !entry.isValid) return false;
      if (filter === 'invalid' && entry.isValid) return false;
      if (q) {
        return (
          entry.cin.toLowerCase().includes(q) ||
          entry.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [entries, filter, searchQuery]);

  const handleClearConfirm = () => {
    onClearHistory();
    setConfirmClear(false);
    setSearchQuery('');
    setFilter('all');
  };

  return (
    <section
      id="history"
      className="scroll-mt-20 mx-auto max-w-4xl py-12 border-t border-[#DCE5F2]"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#D94E0A]">
            Saved locally
          </p>
          <h2 className="mt-1 text-2xl sm:text-[1.7rem] font-bold tracking-tight text-[#0B1F3A]">
            Recent validation history
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Stored in your browser so you can compare or revisit earlier CIN checks.
          </p>
        </div>

        {entries.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmClear ? (
              <div className="flex items-center gap-2 animate-fade-in">
                <span className="text-xs font-medium text-[#0B1F3A]">Clear all?</span>
                <button
                  type="button"
                  onClick={handleClearConfirm}
                  className="min-h-[38px] rounded-lg bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800 transition-colors cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0B1F3A] hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D8E2F0] bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:border-red-200 hover:text-red-700 hover:bg-red-50/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear history
              </button>
            )}
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[#C7D6EA] bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4FD] text-[#0F52BA]">
            <Clock className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-[#0B1F3A]">
            No checks recorded yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500 leading-relaxed">
            Every CIN you validate will appear here so you can quickly compare or revisit
            previous breakdowns.
          </p>
          <button
            type="button"
            onClick={onTryExample}
            className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#0F52BA]/30 bg-[#EEF4FD] px-5 py-2 text-xs sm:text-sm font-semibold text-[#0F52BA] hover:bg-[#E1ECFC] transition-colors cursor-pointer"
          >
            Load an example CIN
          </button>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-[#D8E2F0] bg-white overflow-hidden shadow-xs">
          {/* Toolbar: Filter Tabs + Search */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E5ECF6] px-4 py-3 sm:px-5 bg-[#F4F7FB]">
            <div
              role="tablist"
              aria-label="Filter validation history"
              className="inline-flex items-center gap-1 rounded-lg bg-[#E4ECF7] p-1 self-start"
            >
              {(['all', 'valid', 'invalid'] as const).map((tab) => {
                const isActive = filter === tab;
                const label =
                  tab === 'all'
                    ? `All (${counts.all})`
                    : tab === 'valid'
                      ? `Valid (${counts.valid})`
                      : `Invalid (${counts.invalid})`;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setFilter(tab)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all tabular-nums cursor-pointer ${
                      isActive
                        ? 'bg-[#0B1F3A] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search history..."
                aria-label="Search validation history"
                className="w-full rounded-lg border border-[#D8E2F0] bg-white py-1.5 pl-8 pr-3 text-xs text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#0F52BA] focus:outline-none focus:ring-2 focus:ring-[#0F52BA]/12"
              />
            </div>
          </div>

          {/* List rows */}
          {filteredEntries.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-slate-500">
              No matching entries in your validation history.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filteredEntries.map((entry) => (
                <li
                  key={entry.id}
                  className="group flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 hover:bg-[#F4F7FB] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectEntry(entry.cin)}
                    className="flex flex-1 min-w-0 flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        <span className="font-mono text-sm font-semibold tracking-[0.04em] text-[#0B1F3A] group-hover:text-[#0F52BA] transition-colors truncate">
                          {entry.cin}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                            entry.isValid ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {entry.isValid ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Valid
                            </>
                          ) : (
                            <>
                              <AlertCircle className="h-3.5 w-3.5" />
                              {entry.errorCount}{' '}
                              {entry.errorCount === 1 ? 'issue' : 'issues'}
                            </>
                          )}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 truncate">
                        {entry.summary}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 shrink-0 tabular-nums">
                      <span>{formatRelativeTime(entry.validatedAt)}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 text-[#D94E0A] transition-opacity hidden sm:inline" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveEntry(entry.id)}
                    aria-label={`Remove ${entry.cin} from history`}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-700 transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
