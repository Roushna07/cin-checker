import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Info,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CinSegmentId, CinSegmentResult, CinValidationResult } from '../types/cin';
import { formatResultsForCopy } from '../utils/cinValidator';

interface ValidationResultsProps {
  result: CinValidationResult;
}

function getStatusStyles(status: CinSegmentResult['status']) {
  switch (status) {
    case 'valid':
      return {
        border: 'border-emerald-200',
        bg: 'bg-emerald-50/70',
        text: 'text-emerald-800',
        label: 'Valid',
        icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />,
      };
    case 'warning':
      return {
        border: 'border-orange-200',
        bg: 'bg-[#FFF4ED]',
        text: 'text-[#9A3412]',
        label: 'Check note',
        icon: <AlertTriangle className="h-3.5 w-3.5 text-[#D94E0A] shrink-0" />,
      };
    case 'invalid':
      return {
        border: 'border-red-200',
        bg: 'bg-red-50/70',
        text: 'text-red-800',
        label: 'Invalid',
        icon: <AlertCircle className="h-3.5 w-3.5 text-red-700 shrink-0" />,
      };
    default:
      return {
        border: 'border-slate-200',
        bg: 'bg-[#F4F7FB]',
        text: 'text-slate-600',
        label: 'Missing',
        icon: <Info className="h-3.5 w-3.5 text-slate-400 shrink-0" />,
      };
  }
}

export function ValidationResults({ result }: ValidationResultsProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const [selectedSegment, setSelectedSegment] = useState<CinSegmentId | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const scheduleResetCopyState = () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyState('idle');
      copyTimerRef.current = null;
    }, 2000);
  };

  const handleCopy = async () => {
    const report = formatResultsForCopy(result);
    try {
      await navigator.clipboard.writeText(report);
      setCopyState('copied');
      scheduleResetCopyState();
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = report;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        const ok = document.execCommand('copy');
        setCopyState(ok ? 'copied' : 'error');
        scheduleResetCopyState();
      } catch {
        setCopyState('error');
        scheduleResetCopyState();
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const validSegmentCount = result.segments.filter(
    (seg) => seg.status === 'valid' || seg.status === 'warning'
  ).length;

  return (
    <section
      aria-label="Validation results"
      className="mx-auto max-w-4xl pb-12 animate-fade-in-up"
    >
      <div className="rounded-2xl border border-[#D8E2F0] bg-white overflow-hidden shadow-sm">
        {/* Verdict Header */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-5 py-5 sm:px-8 border-b ${
            result.isValid
              ? 'border-emerald-200/80 bg-emerald-50/60'
              : 'border-red-200/80 bg-red-50/60'
          }`}
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className={`mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg shrink-0 ${
                result.isValid ? 'bg-emerald-700 text-white' : 'bg-red-700 text-white'
              }`}
            >
              {result.isValid ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <AlertCircle className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h2
                  className={`text-lg font-bold ${
                    result.isValid ? 'text-emerald-950' : 'text-red-950'
                  }`}
                >
                  {result.isValid ? 'Valid CIN format' : 'Invalid CIN format'}
                </h2>
                <span
                  className={`text-xs font-medium ${
                    result.isValid ? 'text-emerald-800' : 'text-red-800'
                  }`}
                >
                  {result.isValid
                    ? 'All 6 segments passed structural rules'
                    : `${result.errors.length} ${result.errors.length === 1 ? 'issue' : 'issues'} detected · ${validSegmentCount} of 6 segments valid`}
                </span>
              </div>
              {result.normalizedInput && (
                <p className="mt-1 font-mono text-sm font-semibold tracking-[0.07em] text-[#0B1F3A] break-all">
                  {result.normalizedInput}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#0B1F3A]/15 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#0B1F3A] shadow-2xs hover:border-[#0F52BA] hover:text-[#0F52BA] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F52BA]"
          >
            {copyState === 'copied' ? (
              <>
                <Check className="h-4 w-4 text-emerald-700" />
                Copied results
              </>
            ) : copyState === 'error' ? (
              <>
                <AlertCircle className="h-4 w-4 text-red-700" />
                Copy failed
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy results
              </>
            )}
          </button>
        </div>

        {/* Interactive Segmented Character Breakdown Bar */}
        <div className="px-5 pt-6 sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-[#0B1F3A]">
              Segment-by-segment map
            </h3>
            <span className="text-xs text-slate-500">
              Select a segment to highlight its details below
            </span>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="flex min-w-[560px] items-stretch gap-2">
              {result.segments.map((segment) => {
                const styles = getStatusStyles(segment.status);
                const isSelected = selectedSegment === segment.id;
                const flexWeight =
                  segment.id === 'listingStatus'
                    ? 'flex-[1]'
                    : segment.id === 'industryCode'
                      ? 'flex-[2.4]'
                      : segment.id === 'stateCode'
                        ? 'flex-[1.2]'
                        : segment.id === 'incorporationYear'
                          ? 'flex-[1.8]'
                          : segment.id === 'companyType'
                            ? 'flex-[1.6]'
                            : 'flex-[2.5]';

                return (
                  <button
                    key={segment.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedSegment((prev) =>
                        prev === segment.id ? null : segment.id
                      )
                    }
                    className={`${flexWeight} rounded-xl border p-3 text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F52BA] ${
                      styles.border
                    } ${styles.bg} ${
                      isSelected
                        ? 'ring-2 ring-[#0F52BA] ring-offset-1'
                        : 'hover:-translate-y-0.5 hover:border-[#0F52BA]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-slate-500">
                      <span className="truncate">{segment.shortLabel}</span>
                      <span className="tabular-nums shrink-0">{segment.positionLabel}</span>
                    </div>
                    <div className="mt-1 font-mono text-base font-semibold tracking-[0.06em] text-[#0B1F3A] tabular-nums truncate">
                      {segment.value || '—'}
                    </div>
                    <div className={`mt-1 flex items-center gap-1 text-[11px] font-semibold ${styles.text}`}>
                      {styles.icon}
                      <span>{styles.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Detailed Diagnostics (when invalid) */}
        {result.errors.length > 0 && (
          <div className="px-5 pt-6 sm:px-8">
            <h3 className="text-sm font-semibold text-[#0B1F3A] mb-3">
              What needs to be fixed
            </h3>
            <ul className="divide-y divide-slate-200 border-t border-b border-slate-200">
              {result.errors.map((err, index) => (
                <li
                  key={`${err.segmentId}-${index}`}
                  className="py-4 flex flex-col gap-1.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-red-900">
                      <AlertCircle className="h-4 w-4 text-red-700 shrink-0" />
                      {err.title}
                    </span>
                    {err.position && (
                      <span className="font-mono text-xs text-[#0F52BA] font-medium tabular-nums">
                        {err.position}
                      </span>
                    )}
                  </div>
                  <p className="pl-6 text-sm text-slate-700 leading-relaxed">
                    {err.message}
                  </p>
                  {(err.expected || err.received) && (
                    <div className="pl-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      {err.expected && (
                        <span>
                          <span className="font-semibold text-[#0B1F3A]">Expected:</span>{' '}
                          {err.expected}
                        </span>
                      )}
                      {err.received && (
                        <span>
                          <span className="font-semibold text-[#0B1F3A]">Received:</span>{' '}
                          <span className="font-mono font-medium text-red-800">{err.received}</span>
                        </span>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Helpful Notes / Warnings */}
        {result.warnings.length > 0 && (
          <div className="px-5 pt-5 sm:px-8">
            <div className="rounded-xl border border-orange-200 bg-[#FFF4ED] px-4 py-3.5">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 text-[#D94E0A] shrink-0" />
                <div className="space-y-1 text-xs sm:text-sm text-[#7C2D12]">
                  {result.warnings.map((warning, idx) => (
                    <p key={idx}>{warning}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Decoded Component Details Grid */}
        <div className="px-5 py-6 sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h3 className="text-sm font-semibold text-[#0B1F3A]">
              Decoded components
            </h3>
            <span className="text-xs text-slate-500">
              Exact breakdown across all 21 characters
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 border-t border-slate-200 pt-5">
            {result.segments.map((segment) => {
              const styles = getStatusStyles(segment.status);
              const isSelected = selectedSegment === segment.id;

              return (
                <button
                  key={segment.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedSegment((prev) =>
                      prev === segment.id ? null : segment.id
                    )
                  }
                  className={`flex flex-col justify-start rounded-xl border p-4 text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F52BA] ${
                    isSelected
                      ? 'border-[#0F52BA]/40 bg-[#EEF4FD]'
                      : 'border-slate-200/70 bg-white hover:border-[#0F52BA]/30 hover:bg-[#F4F7FB]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 w-full">
                    <span>
                      {segment.label} <span aria-hidden="true">·</span> {segment.positionLabel}
                    </span>
                    <span className={`inline-flex items-center gap-1 font-semibold shrink-0 ${styles.text}`}>
                      {styles.icon}
                      {styles.label}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <span className="font-mono text-xl font-semibold tracking-[0.04em] text-[#0B1F3A] tabular-nums">
                      {segment.value || '—'}
                    </span>
                    <span className="text-sm font-semibold text-[#0F52BA] leading-snug">
                      {segment.decodedValue}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    {segment.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scope Disclaimer Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-t border-[#D8E2F0] bg-[#F4F7FB] px-5 py-3.5 sm:px-8 text-xs text-slate-600">
          <div className="flex items-start sm:items-center gap-2">
            <Info className="mt-0.5 sm:mt-0 h-3.5 w-3.5 text-[#0F52BA] shrink-0" />
            <span>
              Format validation only. This tool does not verify live company names,
              registration status, or filings with the Ministry of Corporate Affairs (MCA).
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0 pl-5.5 sm:pl-0">
            Checked {new Date(result.validatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </section>
  );
}
