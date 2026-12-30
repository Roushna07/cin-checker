/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useRef, useState } from 'react';
import { CinInputCard } from './components/CinInputCard';
import { CinStructureGuide } from './components/CinStructureGuide';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ValidationHistory } from './components/ValidationHistory';
import { ValidationResults } from './components/ValidationResults';
import type { CinValidationResult, HistoryEntry } from './types/cin';
import { EXAMPLE_CINS } from './utils/cinReference';
import { validateCin } from './utils/cinValidator';
import {
  addHistoryEntry,
  buildHistoryEntry,
  clearHistoryStorage,
  loadHistory,
  removeHistoryEntry,
} from './utils/historyStorage';

const INVALID_DEMO_CIN = 'X72A00ZZ2099XYZ08245';

export default function App() {
  const [inputValue, setInputValue] = useState('');
  const [result, setResult] = useState<CinValidationResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [exampleIndex, setExampleIndex] = useState(0);
  const [activeExampleLabel, setActiveExampleLabel] = useState<string | null>(null);
  const resultsAnchorRef = useRef<HTMLDivElement | null>(null);

  const runValidation = useCallback(
    (value: string, options?: { saveToHistory?: boolean; exampleLabel?: string | null; scroll?: boolean }) => {
      const validationResult = validateCin(value);
      setResult(validationResult);
      setActiveExampleLabel(options?.exampleLabel ?? null);

      const shouldSave =
        (options?.saveToHistory ?? true) && validationResult.normalizedInput.length > 0;
      if (shouldSave) {
        const entry = buildHistoryEntry(validationResult);
        setHistory((prev) => addHistoryEntry(prev, entry));
      }

      if (options?.scroll) {
        window.setTimeout(() => {
          resultsAnchorRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          });
        }, 60);
      }
    },
    []
  );

  const handleInputChange = (value: string) => {
    setInputValue(value);
    if (activeExampleLabel) {
      setActiveExampleLabel(null);
    }
  };

  const handleValidateSubmit = () => {
    runValidation(inputValue, {
      saveToHistory: true,
      exampleLabel: activeExampleLabel,
      scroll: true,
    });
  };

  const handleClear = () => {
    setInputValue('');
    setResult(null);
    setActiveExampleLabel(null);
  };

  const handleTryExample = () => {
    const sample = EXAMPLE_CINS[exampleIndex % EXAMPLE_CINS.length];
    setExampleIndex((prev) => (prev + 1) % EXAMPLE_CINS.length);
    setInputValue(sample.cin);
    runValidation(sample.cin, {
      saveToHistory: true,
      exampleLabel: sample.label,
      scroll: true,
    });
  };

  const handleTestInvalid = () => {
    setInputValue(INVALID_DEMO_CIN);
    runValidation(INVALID_DEMO_CIN, {
      saveToHistory: true,
      exampleLabel: 'Intentional multi-error test string',
      scroll: true,
    });
  };

  const handleSelectHistory = (cin: string) => {
    setInputValue(cin);
    runValidation(cin, {
      saveToHistory: false,
      exampleLabel: null,
      scroll: false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRemoveHistoryItem = (id: string) => {
    setHistory((prev) => removeHistoryEntry(prev, id));
  };

  const handleClearHistory = () => {
    clearHistoryStorage();
    setHistory([]);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F4F7FB] text-[#0B1F3A]">
      <Header onTryExample={handleTryExample} />

      <main className="flex-1">
        <CinInputCard
          inputValue={inputValue}
          onInputChange={handleInputChange}
          onValidate={handleValidateSubmit}
          onClear={handleClear}
          onTryExample={handleTryExample}
          onTestInvalid={handleTestInvalid}
          activeExampleLabel={activeExampleLabel}
        />

        <div className="px-4 sm:px-6 lg:px-8">
          <div ref={resultsAnchorRef} className="scroll-mt-24">
            {result && (
              <ValidationResults
                key={`${result.normalizedInput}-${result.validatedAt}`}
                result={result}
              />
            )}
          </div>

          <ValidationHistory
            entries={history}
            onSelectEntry={handleSelectHistory}
            onRemoveEntry={handleRemoveHistoryItem}
            onClearHistory={handleClearHistory}
            onTryExample={handleTryExample}
          />

          <CinStructureGuide />
        </div>
      </main>

      <Footer />
    </div>
  );
}
