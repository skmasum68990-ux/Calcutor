import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Check, Delete, PlusCircle, MinusCircle } from 'lucide-react';
import type { CalcRecord, DigitMode, LedgerType } from '../types';
import {
  evaluateExpression,
  formatCalcOutput,
  formatExpressionDisplay,
  localizeDigits,
} from '../utils/format';

interface CalculatorPanelProps {
  digitMode: DigitMode;
  onToggleDigitMode: () => void;
  onSaveCalculation: (record: Omit<CalcRecord, 'id' | 'createdAt'>) => void;
  onAddToLedger: (amount: number, type: LedgerType, note?: string) => void;
  loadedValue: string | null;
  onClearLoadedValue: () => void;
}

const OPERATORS = ['+', '-', '*', '/'];

export const CalculatorPanel: React.FC<CalculatorPanelProps> = ({
  digitMode,
  onToggleDigitMode,
  onSaveCalculation,
  onAddToLedger,
  loadedValue,
  onClearLoadedValue,
}) => {
  const [expression, setExpression] = useState<string>('');
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (loadedValue !== null) {
      setExpression(loadedValue);
      setLastResult(null);
      setJustEvaluated(false);
      onClearLoadedValue();
    }
  }, [loadedValue, onClearLoadedValue]);

  const liveValue = expression ? evaluateExpression(expression) : null;
  const activeNumeric = justEvaluated
    ? evaluateExpression(expression)
    : liveValue;

  const displayMain = expression
    ? justEvaluated && liveValue !== null
      ? formatCalcOutput(liveValue, digitMode)
      : formatExpressionDisplay(expression, digitMode)
    : localizeDigits('0', digitMode);

  const showPreview =
    !justEvaluated &&
    expression.length > 0 &&
    liveValue !== null &&
    /[+\-*/%]/.test(expression.replace(/^-/, ''));

  const handleDigit = useCallback(
    (d: string) => {
      if (justEvaluated) {
        setExpression(d === '00' ? '0' : d);
        setLastResult(null);
        setJustEvaluated(false);
        return;
      }
      setExpression((prev) => {
        if (prev === '0' && d !== '.') return d === '00' ? '0' : d;
        // Avoid double decimals inside the current number segment
        if (d === '.') {
          const segments = prev.split(/[+\-*/()]/);
          const current = segments[segments.length - 1] ?? '';
          if (current.includes('.')) return prev;
          if (current === '') return prev + '0.';
        }
        return prev + d;
      });
    },
    [justEvaluated]
  );

  const handleOperator = useCallback(
    (op: string) => {
      setJustEvaluated(false);
      setExpression((prev) => {
        if (!prev) {
          return op === '-' ? '-' : '';
        }
        const last = prev[prev.length - 1];
        if (OPERATORS.includes(last)) {
          return prev.slice(0, -1) + op;
        }
        return prev + op;
      });
    },
    []
  );

  const handlePercent = useCallback(() => {
    setJustEvaluated(false);
    setExpression((prev) => {
      if (!prev) return '';
      const last = prev[prev.length - 1];
      if (OPERATORS.includes(last) || last === '%') return prev;
      return prev + '%';
    });
  }, []);

  const handleClear = useCallback(() => {
    setExpression('');
    setLastResult(null);
    setJustEvaluated(false);
  }, []);

  const handleBackspace = useCallback(() => {
    if (justEvaluated) {
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => prev.slice(0, -1));
  }, [justEvaluated]);

  const handleEquals = useCallback(() => {
    if (!expression) return;
    const val = evaluateExpression(expression);
    if (val === null) return;
    const cleanOutput = formatCalcOutput(val, digitMode);
    if (/[+\-*/%]/.test(expression.replace(/^-/, ''))) {
      onSaveCalculation({
        expression: expression,
        result: String(val),
        numericValue: val,
      });
    }
    setLastResult(`${formatExpressionDisplay(expression, digitMode)} =`);
    setExpression(String(val));
    setJustEvaluated(true);
    void cleanOutput;
  }, [expression, digitMode, onSaveCalculation]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === '.') {
        handleDigit('.');
      } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        handleOperator(e.key);
      } else if (e.key === '%') {
        handlePercent();
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleOperator, handlePercent, handleEquals, handleBackspace, handleClear]);

  const handleCopy = async () => {
    const valueToCopy = activeNumeric !== null ? String(activeNumeric) : displayMain;
    try {
      await navigator.clipboard.writeText(valueToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable in restricted sandbox
    }
  };

  const canSaveToLedger = activeNumeric !== null && Number.isFinite(activeNumeric) && activeNumeric > 0;

  return (
    <section className="rounded-3xl bg-white dark:bg-[#111d17] border border-[#dce6df] dark:border-[#1f342a] overflow-hidden shadow-[0_8px_30px_rgba(15,107,67,0.06)]">
      {/* Deep Green Readout Display */}
      <div className="bg-gradient-to-b from-[#0f6b43] to-[#0a4d30] dark:from-[#0c4d31] dark:to-[#083522] px-5 pt-4 pb-5 text-white">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-medium text-[#c5ead2] tracking-wide whitespace-nowrap">
            তাৎক্ষণিক হিসাব
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleDigitMode}
              className="min-h-[32px] px-2.5 rounded-lg bg-white/12 hover:bg-white/20 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="সংখ্যা ভাষা পরিবর্তন করুন"
            >
              {digitMode === 'bn' ? '১২৩' : '123'}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg bg-white/12 hover:bg-white/20 text-white transition-colors cursor-pointer"
              aria-label="ফলাফল কপি করুন"
              title="কপি করুন"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Expression Line */}
        <div className="min-h-[22px] text-right text-sm text-[#b9e5c9] font-num break-all leading-snug">
          {lastResult ?? (showPreview ? formatExpressionDisplay(expression, digitMode) : '\u00A0')}
        </div>

        {/* Primary Display Value */}
        <div
          className={`mt-1 text-right font-num font-bold tracking-tight break-all leading-tight ${
            displayMain.length > 16
              ? 'text-2xl sm:text-3xl'
              : displayMain.length > 11
              ? 'text-3xl sm:text-4xl'
              : 'text-4xl sm:text-[2.75rem]'
          }`}
          aria-live="polite"
        >
          {showPreview && liveValue !== null ? `= ${formatCalcOutput(liveValue, digitMode)}` : displayMain}
        </div>

        {/* Quick Send-to-Ledger Actions */}
        <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#c5ead2] truncate">
            {canSaveToLedger ? 'এই হিসাব খাতায় তুলুন:' : 'যোগ-বিয়োগ বা % ছাড় হিসাব করুন'}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!canSaveToLedger}
              onClick={() =>
                activeNumeric !== null &&
                onAddToLedger(
                  Math.abs(activeNumeric),
                  'income',
                  lastResult ? `হিসাব: ${lastResult.replace(' =', '')}` : undefined
                )
              }
              className="min-h-[34px] inline-flex items-center gap-1 px-2.5 rounded-lg bg-[#9ce0b8] text-[#083823] text-xs font-semibold hover:bg-[#b5ebd0] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              আয়
            </button>
            <button
              type="button"
              disabled={!canSaveToLedger}
              onClick={() =>
                activeNumeric !== null &&
                onAddToLedger(
                  Math.abs(activeNumeric),
                  'expense',
                  lastResult ? `হিসাব: ${lastResult.replace(' =', '')}` : undefined
                )
              }
              className="min-h-[34px] inline-flex items-center gap-1 px-2.5 rounded-lg bg-white/15 text-white text-xs font-semibold hover:bg-white/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MinusCircle className="w-3.5 h-3.5" />
              ব্যয়
            </button>
          </div>
        </div>
      </div>

      {/* Keypad Grid */}
      <div className="p-3.5 sm:p-4 bg-white dark:bg-[#111d17] grid grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={handleClear}
          className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#f3ebe9] dark:bg-[#2c1d1b] text-[#a33829] dark:text-[#f2a296] text-lg font-bold flex items-center justify-center hover:bg-[#eadad7] dark:hover:bg-[#3a2623] cursor-pointer"
          aria-label="মুছে ফেলুন"
        >
          C
        </button>
        <button
          type="button"
          onClick={handleBackspace}
          className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#e7f2eb] dark:bg-[#1a2c23] text-[#0f6b43] dark:text-[#8fd9b1] flex items-center justify-center hover:bg-[#d8ebdf] dark:hover:bg-[#22392d] cursor-pointer"
          aria-label="একটি সংখ্যা মুছুন"
        >
          <Delete className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={handlePercent}
          className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#e7f2eb] dark:bg-[#1a2c23] text-[#0f6b43] dark:text-[#8fd9b1] text-xl font-bold font-num flex items-center justify-center hover:bg-[#d8ebdf] dark:hover:bg-[#22392d] cursor-pointer"
          aria-label="শতাংশ"
        >
          %
        </button>
        <button
          type="button"
          onClick={() => handleOperator('/')}
          className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#d6ecde] dark:bg-[#1c382a] text-[#0a5233] dark:text-[#9ee5be] text-2xl font-bold font-num flex items-center justify-center hover:bg-[#c4e3d0] dark:hover:bg-[#244736] cursor-pointer"
          aria-label="ভাগ"
        >
          ÷
        </button>

        {['7', '8', '9'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#f4f7f5] dark:bg-[#16251d] text-[#102018] dark:text-[#edf4ef] text-2xl font-semibold font-num flex items-center justify-center hover:bg-[#e7f0ea] dark:hover:bg-[#1e3227] cursor-pointer"
          >
            {localizeDigits(d, digitMode)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('*')}
          className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#d6ecde] dark:bg-[#1c382a] text-[#0a5233] dark:text-[#9ee5be] text-2xl font-bold font-num flex items-center justify-center hover:bg-[#c4e3d0] dark:hover:bg-[#244736] cursor-pointer"
          aria-label="গুণ"
        >
          ×
        </button>

        {['4', '5', '6'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#f4f7f5] dark:bg-[#16251d] text-[#102018] dark:text-[#edf4ef] text-2xl font-semibold font-num flex items-center justify-center hover:bg-[#e7f0ea] dark:hover:bg-[#1e3227] cursor-pointer"
          >
            {localizeDigits(d, digitMode)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('-')}
          className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#d6ecde] dark:bg-[#1c382a] text-[#0a5233] dark:text-[#9ee5be] text-2xl font-bold font-num flex items-center justify-center hover:bg-[#c4e3d0] dark:hover:bg-[#244736] cursor-pointer"
          aria-label="বিয়োগ"
        >
          −
        </button>

        {['1', '2', '3'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#f4f7f5] dark:bg-[#16251d] text-[#102018] dark:text-[#edf4ef] text-2xl font-semibold font-num flex items-center justify-center hover:bg-[#e7f0ea] dark:hover:bg-[#1e3227] cursor-pointer"
          >
            {localizeDigits(d, digitMode)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('+')}
          className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#d6ecde] dark:bg-[#1c382a] text-[#0a5233] dark:text-[#9ee5be] text-2xl font-bold font-num flex items-center justify-center hover:bg-[#c4e3d0] dark:hover:bg-[#244736] cursor-pointer"
          aria-label="যোগ"
        >
          +
        </button>

        <button
          type="button"
          onClick={() => handleDigit('00')}
          className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#f4f7f5] dark:bg-[#16251d] text-[#102018] dark:text-[#edf4ef] text-xl font-semibold font-num flex items-center justify-center hover:bg-[#e7f0ea] dark:hover:bg-[#1e3227] cursor-pointer"
        >
          {localizeDigits('00', digitMode)}
        </button>
        <button
          type="button"
          onClick={() => handleDigit('0')}
          className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#f4f7f5] dark:bg-[#16251d] text-[#102018] dark:text-[#edf4ef] text-2xl font-semibold font-num flex items-center justify-center hover:bg-[#e7f0ea] dark:hover:bg-[#1e3227] cursor-pointer"
        >
          {localizeDigits('0', digitMode)}
        </button>
        <button
          type="button"
          onClick={() => handleDigit('.')}
          className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#f4f7f5] dark:bg-[#16251d] text-[#102018] dark:text-[#edf4ef] text-2xl font-bold font-num flex items-center justify-center hover:bg-[#e7f0ea] dark:hover:bg-[#1e3227] cursor-pointer"
          aria-label="দশমিক"
        >
          .
        </button>
        <button
          type="button"
          onClick={handleEquals}
          className="calc-key min-h-[54px] sm:min-h-[58px] rounded-2xl bg-[#0f6b43] dark:bg-[#1a8a59] text-white text-2xl font-bold font-num flex items-center justify-center hover:bg-[#0b5636] dark:hover:bg-[#22a169] shadow-sm cursor-pointer"
          aria-label="সমান"
        >
          =
        </button>
      </div>
    </section>
  );
};
