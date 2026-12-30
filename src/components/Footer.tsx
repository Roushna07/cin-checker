export function Footer() {
  return (
    <footer className="mt-10 border-t border-white/10 bg-[#0B1F3A] text-slate-300">
      <div className="h-1 w-full bg-gradient-to-r from-[#0F52BA] via-[#D94E0A] to-[#0F52BA]" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <span className="font-display text-lg font-bold tracking-tight text-white">
              CIN Checker
            </span>
            <p className="mt-3 max-w-sm text-sm text-slate-300/90 leading-relaxed">
              A clean utility to validate the 21-character Indian Corporate Identification
              Number format and decode standard MCA structural codes right in your browser.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-semibold tracking-wide text-[#FB923C]">
              Navigation
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <a href="#validator" className="text-slate-300 hover:text-white transition-colors">
                  Validator
                </a>
              </li>
              <li>
                <a href="#history" className="text-slate-300 hover:text-white transition-colors">
                  Validation History
                </a>
              </li>
              <li>
                <a href="#guide" className="text-slate-300 hover:text-white transition-colors">
                  Structure Guide
                </a>
              </li>
              <li>
                <a href="#reference" className="text-slate-300 hover:text-white transition-colors">
                  MCA Code Reference
                </a>
              </li>
            </ul>
          </div>

          {/* Format Quick Reference */}
          <div className="md:col-span-4">
            <h3 className="font-display text-xs font-semibold tracking-wide text-[#FB923C]">
              21-Character Format
            </h3>
            <p className="mt-3 font-mono text-xs text-slate-200 tracking-[0.06em]">
              L · 17110 · MH · 1973 · PLC · 019786
            </p>
            <p className="mt-2.5 text-xs text-slate-300/80 leading-relaxed">
              Listing status (1) · Industry NIC code (5) · State code (2) · Incorporation
              year (4) · Company type (3) · RoC registration number (6).
            </p>
          </div>
        </div>

        {/* Bottom Legal / Scope Row */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-400">
          <p>
            Format and structure check only. Not affiliated with the Ministry of Corporate
            Affairs (MCA).
          </p>
          <p className="shrink-0">
            © {new Date().getFullYear()} CIN Checker
          </p>
        </div>
      </div>
    </footer>
  );
}
