import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  onTryExample: () => void;
}

export function Header({ onTryExample }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B1F3A]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-orange-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 rounded-sm"
        >
          CIN Checker
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-200"
        >
          <a
            href="#validator"
            className="whitespace-nowrap shrink-0 py-1 hover:text-white underline-offset-8 decoration-orange-400 decoration-2 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 rounded-sm"
          >
            Validator
          </a>
          <a
            href="#history"
            className="whitespace-nowrap shrink-0 py-1 hover:text-white underline-offset-8 decoration-orange-400 decoration-2 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 rounded-sm"
          >
            History
          </a>
          <a
            href="#guide"
            className="whitespace-nowrap shrink-0 py-1 hover:text-white underline-offset-8 decoration-orange-400 decoration-2 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 rounded-sm"
          >
            Structure Guide
          </a>
          <a
            href="#reference"
            className="whitespace-nowrap shrink-0 py-1 hover:text-white underline-offset-8 decoration-orange-400 decoration-2 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 rounded-sm"
          >
            Code Reference
          </a>
        </nav>

        {/* Zone 3: Single primary action (+ mobile menu toggle on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onTryExample}
            className="rounded-lg bg-[#D94E0A] px-4 py-2 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#B84007] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300"
          >
            Try Example
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#071528] md:hidden animate-fade-in">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-6xl flex-col px-4 py-2"
          >
            <button
              type="button"
              onClick={() => handleNavClick('validator')}
              className="w-full py-3.5 text-left text-sm font-medium text-slate-200 hover:text-orange-300 border-b border-white/10 transition-colors cursor-pointer"
            >
              Validator
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('history')}
              className="w-full py-3.5 text-left text-sm font-medium text-slate-200 hover:text-orange-300 border-b border-white/10 transition-colors cursor-pointer"
            >
              History
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('guide')}
              className="w-full py-3.5 text-left text-sm font-medium text-slate-200 hover:text-orange-300 border-b border-white/10 transition-colors cursor-pointer"
            >
              Structure Guide
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('reference')}
              className="w-full py-3.5 text-left text-sm font-medium text-slate-200 hover:text-orange-300 transition-colors cursor-pointer"
            >
              Code Reference
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
