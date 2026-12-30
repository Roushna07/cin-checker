import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { COMPANY_TYPES, STATE_CODES } from '../utils/cinReference';

interface AnatomyPart {
  id: string;
  sample: string;
  positions: string;
  name: string;
  rule: string;
  explanation: string;
}

const ANATOMY_PARTS: AnatomyPart[] = [
  {
    id: 'listing',
    sample: 'L',
    positions: '1',
    name: 'Listing Status',
    rule: 'L or U',
    explanation:
      'Shows whether the company is listed on a recognized Indian stock exchange (L) or unlisted (U).',
  },
  {
    id: 'industry',
    sample: '17110',
    positions: '2–6',
    name: 'Industry Code',
    rule: '5 digits',
    explanation:
      'A 5-digit National Industrial Classification (NIC) code identifying the primary business activity. Here, prefix 17 refers to textiles.',
  },
  {
    id: 'state',
    sample: 'MH',
    positions: '7–8',
    name: 'State Code',
    rule: '2 letters',
    explanation:
      'Two-letter abbreviation for the state or union territory where the company is registered. MH stands for Maharashtra.',
  },
  {
    id: 'year',
    sample: '1973',
    positions: '9–12',
    name: 'Incorporation Year',
    rule: '4 digits',
    explanation:
      'The four-digit calendar year in which the company was officially incorporated under Indian company law.',
  },
  {
    id: 'type',
    sample: 'PLC',
    positions: '13–15',
    name: 'Company Type',
    rule: '3 letters',
    explanation:
      'Ownership and legal structure code assigned by the MCA. Common codes include PTC (Private Limited), PLC (Public Limited), and NPL (Section 8).',
  },
  {
    id: 'reg',
    sample: '019786',
    positions: '16–21',
    name: 'Registration Number',
    rule: '6 digits',
    explanation:
      'Unique six-digit serial number allotted sequentially by the Registrar of Companies (RoC) in that jurisdiction.',
  },
];

export function CinStructureGuide() {
  const [activePartId, setActivePartId] = useState<string>('listing');
  const [stateSearch, setStateSearch] = useState('');
  const [referenceTab, setReferenceTab] = useState<'states' | 'types'>('types');

  const activePart =
    ANATOMY_PARTS.find((part) => part.id === activePartId) ?? ANATOMY_PARTS[0];

  const filteredStates = useMemo(() => {
    const q = stateSearch.trim().toLowerCase();
    if (!q) return STATE_CODES;
    return STATE_CODES.filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
    );
  }, [stateSearch]);

  return (
    <div className="mx-auto max-w-4xl space-y-16 py-12 border-t border-[#DCE5F2]">
      {/* Interactive CIN Anatomy Section */}
      <section id="guide" className="scroll-mt-20">
        <p className="text-xs font-semibold tracking-wide text-[#D94E0A]">
          Format breakdown
        </p>
        <h2 className="mt-1 text-2xl sm:text-[1.7rem] font-bold tracking-tight text-[#0B1F3A]">
          How a 21-character CIN works
        </h2>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
          Every company incorporated in India under the Ministry of Corporate Affairs (MCA)
          receives a unique 21-character Corporate Identification Number. Each position
          encodes a specific fact about the entity.
        </p>

        {/* Interactive Anatomy Diagram */}
        <div className="mt-7 rounded-2xl border border-[#D8E2F0] bg-white p-5 sm:p-7 shadow-xs">
          <div className="text-xs font-medium text-slate-500 mb-3.5">
            Interactive anatomy example — click any segment to inspect
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="flex min-w-[540px] items-stretch gap-2">
              {ANATOMY_PARTS.map((part) => {
                const isActive = part.id === activePart.id;
                const widthClass =
                  part.id === 'listing'
                    ? 'flex-[0.9]'
                    : part.id === 'industry'
                      ? 'flex-[2.2]'
                      : part.id === 'state'
                        ? 'flex-[1.2]'
                        : part.id === 'year'
                          ? 'flex-[1.7]'
                          : part.id === 'type'
                            ? 'flex-[1.5]'
                            : 'flex-[2.4]';

                return (
                  <button
                    key={part.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActivePartId(part.id)}
                    className={`${widthClass} rounded-xl border px-2.5 py-3.5 text-center transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F52BA] ${
                      isActive
                        ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white shadow-sm'
                        : 'border-[#D8E2F0] bg-[#F4F7FB] text-[#0B1F3A] hover:border-[#0F52BA]/50 hover:bg-[#EEF4FD]'
                    }`}
                  >
                    <div className="font-mono text-base sm:text-lg font-semibold tracking-[0.06em] tabular-nums">
                      {part.sample}
                    </div>
                    <div
                      className={`mt-1 text-[11px] font-medium whitespace-nowrap ${
                        isActive ? 'text-[#FB923C]' : 'text-slate-500'
                      }`}
                    >
                      Pos. {part.positions}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active part detail readout */}
          <div
            className="mt-6 border-t border-slate-200 pt-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 animate-fade-in"
            key={activePart.id}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h3 className="text-base font-bold text-[#0B1F3A]">
                  {activePart.name}
                </h3>
                <span className="font-mono text-xs font-medium text-[#0F52BA] tabular-nums">
                  Characters {activePart.positions} · {activePart.rule}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed max-w-2xl">
                {activePart.explanation}
              </p>
            </div>
          </div>
        </div>

        {/* Plain-language distinctions */}
        <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-7 border-t border-[#DCE5F2] pt-7">
          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A]">
              Format check vs. verification
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              This tool validates the 21-character pattern and code tables. To confirm if a
              company is active, renamed, or struck off, check the official MCA portal.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A]">
              CIN vs. LLPIN
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Limited Liability Partnerships use an 8-character LLPIN (e.g., AAA-1234), not a
              21-character CIN. Entering an LLPIN here will trigger a length error.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A]">
              When does a CIN change?
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              A CIN is updated if a company shifts its registered office to another state,
              lists or delists shares, or converts between private and public status.
            </p>
          </div>
        </div>
      </section>

      {/* Searchable Reference Tables */}
      <section id="reference" className="scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#D94E0A]">
              Lookup directory
            </p>
            <h2 className="mt-1 text-2xl sm:text-[1.7rem] font-bold tracking-tight text-[#0B1F3A]">
              MCA code reference
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Browse supported company type codes and Indian state or union territory codes.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Reference tables"
            className="inline-flex items-center gap-1 rounded-lg bg-[#E4ECF7] p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={referenceTab === 'types'}
              onClick={() => setReferenceTab('types')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                referenceTab === 'types'
                  ? 'bg-[#0B1F3A] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              Company Types ({COMPANY_TYPES.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={referenceTab === 'states'}
              onClick={() => setReferenceTab('states')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                referenceTab === 'states'
                  ? 'bg-[#0B1F3A] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              State Codes ({STATE_CODES.length})
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-[#D8E2F0] bg-white overflow-hidden shadow-xs">
          {referenceTab === 'types' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0B1F3A] text-xs font-semibold text-slate-100">
                    <th className="py-3.5 pl-5 pr-4 whitespace-nowrap w-24">Code</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Classification</th>
                    <th className="py-3.5 pl-4 pr-5">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {COMPANY_TYPES.map((item) => (
                    <tr key={item.code} className="hover:bg-[#F4F7FB] transition-colors">
                      <td className="py-3.5 pl-5 pr-4 font-mono font-semibold text-[#0F52BA] whitespace-nowrap">
                        {item.code}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#0B1F3A] whitespace-nowrap">
                        {item.name}
                      </td>
                      <td className="py-3.5 pl-4 pr-5 text-slate-600 leading-relaxed min-w-[260px]">
                        {item.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div>
              <div className="border-b border-[#E5ECF6] bg-[#F4F7FB] px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-2">
                <div className="relative w-full max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={stateSearch}
                    onChange={(e) => setStateSearch(e.target.value)}
                    placeholder="Filter state name or code..."
                    aria-label="Filter state codes"
                    className="w-full rounded-lg border border-[#D8E2F0] bg-white py-1.5 pl-8 pr-3 text-xs text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#0F52BA] focus:outline-none focus:ring-2 focus:ring-[#0F52BA]/12"
                  />
                </div>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  Showing {filteredStates.length} of {STATE_CODES.length}
                </span>
              </div>

              {filteredStates.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-slate-500">
                  No state or union territory matched "{stateSearch}".
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 divide-slate-100 p-2 sm:p-4 sm:gap-x-4 sm:gap-y-1">
                  {filteredStates.map((item) => (
                    <div
                      key={item.code}
                      className="flex items-baseline gap-3 rounded-lg px-3 py-2.5 hover:bg-[#F4F7FB] transition-colors"
                    >
                      <span className="font-mono text-sm font-semibold text-[#0F52BA] w-8 shrink-0">
                        {item.code}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0B1F3A]">
                          {item.name}
                        </div>
                        <div className="text-xs text-slate-500 leading-snug">
                          {item.type}
                          {item.note ? ` · ${item.note}` : ''}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
