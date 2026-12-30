import { FileCode2, RotateCcw, Search, X } from 'lucide-react';
import { type FormEvent, useRef } from 'react';
import { CIN_TOTAL_LENGTH } from '../utils/cinReference';

interface CinInputCardProps {
  inputValue: string;
  onInputChange: (value: string) => void;
  onValidate: () => void;
  onClear: () => void;
  onTryExample: () => void;
  onTestInvalid: () => void;
  activeExampleLabel: string | null;
}

const SEGMENTS_PREVIEW = [
  { id: 'listing', label: 'Listing', range: '1', start: 0, end: 1, hint: 'L / U' },
  { id: 'industry', label: 'Industry', range: '2–6', start: 1, end: 6, hint: '5 digits' },
  { id: 'state', label: 'State', range: '7–8', start: 6, end: 8, hint: '2 letters' },
  { id: 'year', label: 'Year', range: '9–12', start: 8, end: 12, hint: '4 digits' },
  { id: 'type', label: 'Type', range: '13–15', start: 12, end: 15, hint: '3 letters' },
  { id: 'reg', label: 'Reg. No.', range: '16–21', start: 15, end: 21, hint: '6 digits' },
] as const;

export function CinInputCard({
  inputValue,
  onInputChange,
  onValidate,
  onClear,
  onTryExample,
  onTestInvalid,
  activeExampleLabel,
}: CinInputCardProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const trimmed = inputValue.trim();
  const charCount = trimmed.length;
  const upperPreview = trimmed.toUpperCase();
  const cleanedPreview = upperPreview.replace(/[^A-Z0-9]/g, '');
  const hasSeparators = upperPreview.length > 0 && upperPreview !== cleanedPreview;
  const isOverLimit = charCount > CIN_TOTAL_LENGTH;
  const isExactLength = charCount === CIN_TOTAL_LENGTH && !hasSeparators;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onValidate();
  };

  const handleClearClick = () => {
    onClear();
    inputRef.current?.focus();
  };

  return (
    <section id="validator" className="scroll-mt-16">
      {/* Navy-to-Sapphire Hero Header Band */}
      <div className="hero-navy-surface relative overflow-hidden">
        <div
          className="hero-grid-overlay pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-12 pb-28 sm:pt-16 sm:pb-32 text-center">
          <p className="text-xs sm:text-[13px] font-medium tracking-wide text-[#FB923C]">
            Ministry of Corporate Affairs Format · 21-Character Structure
          </p>
          <h1
            className="mx-auto mt-3.5 max-w-3xl text-3xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-[-0.025em] text-white leading-[1.14]"
            style={{ textWrap: 'balance' }}
          >
            Validate and decode any Indian Corporate Identification Number
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base sm:text-[1.0625rem] text-slate-200/90 leading-relaxed">
            Instantly check format accuracy, pinpoint exact character errors, and break
            down listing status, NIC industry code, state, incorporation year, company
            type, and RoC registration number.
          </p>
        </div>
      </div>

      {/* Overlapping Elevated White CIN Input Card */}
      <div className="relative z-10 mx-auto -mt-20 sm:-mt-24 max-w-4xl px-4 sm:px-6 lg:px-8 pb-8">
        <div className="rounded-2xl border border-[#D8E2F0] bg-white p-5 sm:p-8 shadow-[0_18px_45px_-20px_rgba(11,31,58,0.22)]">
          <form onSubmit={handleSubmit} noValidate>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <label
                htmlFor="cin-input"
                className="text-sm font-semibold text-[#0B1F3A]"
              >
                Enter Corporate Identification Number (CIN)
              </label>
              <span
                className={`font-mono text-xs font-medium tabular-nums ${
                  isOverLimit
                    ? 'text-red-700'
                    : isExactLength
                      ? 'text-emerald-700'
                      : 'text-slate-500'
                }`}
                aria-live="polite"
              >
                {charCount} / {CIN_TOTAL_LENGTH} characters
              </span>
            </div>

            <div className="relative flex items-center">
              <input
                ref={inputRef}
                id="cin-input"
                name="cin"
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                value={inputValue}
                onChange={(e) => onInputChange(e.target.value)}
                placeholder="e.g. U72200KA2015PTC082451"
                className="w-full rounded-xl border border-slate-300 bg-[#F4F7FB] py-4 pl-3.5 sm:pl-4 pr-11 sm:pr-12 font-mono text-[14px] sm:text-[1.35rem] font-medium tracking-[0.04em] sm:tracking-[0.09em] uppercase text-[#0B1F3A] placeholder:normal-case placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 transition-all hover:border-[#0F52BA]/50 focus:border-[#0F52BA] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0F52BA]/12"
                aria-describedby="cin-input-help"
              />
              {inputValue.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearClick}
                  aria-label="Clear CIN input"
                  className="absolute right-3 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/80 hover:text-[#0B1F3A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F52BA]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Live 6-Segment Structure Preview Ruler */}
            <div className="mt-4 overflow-x-auto pb-1">
              <div className="grid min-w-[540px] grid-cols-12 gap-2" aria-hidden="true">
                {SEGMENTS_PREVIEW.map((seg) => {
                  const slice =
                    seg.start < cleanedPreview.length
                      ? cleanedPreview.slice(seg.start, Math.min(seg.end, cleanedPreview.length))
                      : '';
                  const expectedLen = seg.end - seg.start;
                  const isFilled = slice.length === expectedLen;
                  const isPartial = slice.length > 0 && slice.length < expectedLen;

                  const spanClass =
                    seg.id === 'listing'
                      ? 'col-span-1'
                      : seg.id === 'industry'
                        ? 'col-span-3'
                        : seg.id === 'state'
                          ? 'col-span-1'
                          : seg.id === 'year'
                            ? 'col-span-2'
                            : seg.id === 'type'
                              ? 'col-span-2'
                              : 'col-span-3';

                  return (
                    <div
                      key={seg.id}
                      className={`${spanClass} rounded-lg border px-2 py-2.5 text-center transition-all duration-150 ${
                        isFilled
                          ? 'border-[#0F52BA]/35 bg-[#EEF4FD]'
                          : isPartial
                            ? 'border-[#D94E0A]/40 bg-[#FFF4ED]'
                            : 'border-dashed border-slate-200 bg-[#F8FAFD]'
                      }`}
                    >
                      <div
                        className={`font-mono text-xs sm:text-sm font-semibold tabular-nums truncate ${
                          isFilled
                            ? 'text-[#0B1F3A]'
                            : isPartial
                              ? 'text-[#9A3412]'
                              : 'text-slate-300'
                        }`}
                      >
                        {slice || '·'.repeat(Math.min(expectedLen, 4))}
                      </div>
                      <div
                        className={`mt-0.5 text-[11px] whitespace-nowrap truncate ${
                          isFilled ? 'text-[#0F52BA] font-medium' : 'text-slate-500'
                        }`}
                      >
                        {seg.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  className="inline-flex min-h-[46px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg bg-[#D94E0A] px-6 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#B84007] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E0A]"
                >
                  <Search className="h-4 w-4" />
                  Validate CIN
                </button>

                <button
                  type="button"
                  onClick={onTryExample}
                  className="inline-flex min-h-[46px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg border border-[#0F52BA]/30 bg-[#EEF4FD] px-4 py-2.5 text-sm font-medium text-[#0F52BA] hover:border-[#0F52BA]/60 hover:bg-[#E1ECFC] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F52BA]"
                >
                  <FileCode2 className="h-4 w-4" />
                  Example CIN
                </button>

                <button
                  type="button"
                  onClick={handleClearClick}
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0B1F3A] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F52BA]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Clear
                </button>
              </div>

              <button
                type="button"
                onClick={onTestInvalid}
                className="text-left sm:text-right text-xs font-medium text-[#0F52BA] hover:text-[#D94E0A] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                See an invalid CIN diagnosis
              </button>
            </div>

            <p
              id="cin-input-help"
              className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-100 pt-3.5 text-xs text-slate-500"
            >
              <span>Format-only check. Official registration details are not verified here.</span>
              {hasSeparators && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#9A3412] font-medium">
                    Spaces or symbols detected (remove them for a valid CIN)
                  </span>
                </>
              )}
              {activeExampleLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#0B1F3A] font-medium">
                    Loaded sample: {activeExampleLabel}
                  </span>
                </>
              )}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
