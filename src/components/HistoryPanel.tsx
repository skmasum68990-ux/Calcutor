import React, { useMemo, useState } from 'react';
import { RotateCcw, Trash2, PlusCircle } from 'lucide-react';
import type { CalcRecord, DigitMode, LedgerEntry, LedgerType } from '../types';
import {
  formatCalcOutput,
  formatCurrency,
  formatExpressionDisplay,
  formatTimeShort,
  getCategoryLabel,
  localizeDigits,
} from '../utils/format';

interface HistoryPanelProps {
  history: CalcRecord[];
  entries: LedgerEntry[];
  digitMode: DigitMode;
  currencySymbol: string;
  onUseResult: (numericStr: string) => void;
  onSaveResultToLedger: (amount: number, type: LedgerType, note?: string) => void;
  onClearHistory: () => void;
  onDeleteHistoryItem: (id: string) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  entries,
  digitMode,
  currencySymbol,
  onUseResult,
  onSaveResultToLedger,
  onClearHistory,
  onDeleteHistoryItem,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const { totalIncome, totalExpense, expenseByCategory } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    const catMap = new Map<string, number>();

    for (const e of entries) {
      if (e.type === 'income') {
        inc += e.amount;
      } else {
        exp += e.amount;
        const label = getCategoryLabel(e.category);
        catMap.set(label, (catMap.get(label) ?? 0) + e.amount);
      }
    }

    const sorted = Array.from(catMap.entries())
      .map(([label, amount]) => ({
        label,
        amount,
        pct: exp > 0 ? Math.round((amount / exp) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    return { totalIncome: inc, totalExpense: exp, expenseByCategory: sorted };
  }, [entries]);

  const totalFlow = totalIncome + totalExpense;
  const incomePct = totalFlow > 0 ? Math.round((totalIncome / totalFlow) * 100) : 0;
  const expensePct = totalFlow > 0 ? 100 - incomePct : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Expense Breakdown & Flow */}
      <section className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#111d17] border border-[#dce6df] dark:border-[#1f342a] p-5 shadow-[0_8px_30px_rgba(15,107,67,0.05)] self-start">
        <h2 className="text-base font-bold text-[#102018] dark:text-[#edf4ef]">
          আয় ও ব্যয়ের সারসংক্ষেপ
        </h2>
        <p className="mt-1 text-xs text-[#546b5e] dark:text-[#91ab9c]">
          খাতায় সংরক্ষিত মোট {localizeDigits(entries.length, digitMode)}টি লেনদেনের হিসাব
        </p>

        {/* Ratio bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-medium mb-2">
            <span className="text-[#0f6b43] dark:text-[#86d9ab]">
              আয় {localizeDigits(incomePct, digitMode)}%
            </span>
            <span className="text-[#a33829] dark:text-[#f09b8e]">
              ব্যয় {localizeDigits(expensePct, digitMode)}%
            </span>
          </div>
          <div className="h-3 rounded-full bg-[#e9f0ec] dark:bg-[#1a2c23] overflow-hidden flex">
            {totalFlow > 0 ? (
              <>
                <div
                  className="bg-[#0f6b43] dark:bg-[#239964] h-full transition-all duration-300"
                  style={{ width: `${incomePct}%` }}
                />
                <div
                  className="bg-[#c05344] dark:bg-[#d96c5c] h-full transition-all duration-300"
                  style={{ width: `${expensePct}%` }}
                />
              </>
            ) : (
              <div className="w-full h-full bg-[#dce6df] dark:bg-[#22382d]" />
            )}
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#ebf1ed] dark:border-[#1c2e25]">
          <h3 className="text-sm font-semibold text-[#102018] dark:text-[#edf4ef] mb-3.5">
            ক্যাটাগরি অনুযায়ী ব্যয়
          </h3>
          {expenseByCategory.length === 0 ? (
            <p className="text-xs text-[#60776a] dark:text-[#8aa395] py-3">
              এখনো কোনো ব্যয়ের তথ্য যোগ করা হয়নি।
            </p>
          ) : (
            <div className="space-y-3.5">
              {expenseByCategory.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                    <span className="font-medium text-[#1b3025] dark:text-[#dbeae1] truncate">
                      {item.label}
                    </span>
                    <span className="font-num font-semibold text-[#102018] dark:text-[#edf4ef] whitespace-nowrap">
                      {formatCurrency(item.amount, digitMode, currencySymbol)} ·{' '}
                      {localizeDigits(item.pct, digitMode)}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#eef4f0] dark:bg-[#1a2c23] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0f6b43] dark:bg-[#2fa570]"
                      style={{ width: `${Math.max(4, item.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Right: Saved Calculation History */}
      <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#111d17] border border-[#dce6df] dark:border-[#1f342a] overflow-hidden shadow-[0_8px_30px_rgba(15,107,67,0.05)]">
        <div className="px-5 py-4 border-b border-[#e8efea] dark:border-[#1d3027] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#102018] dark:text-[#edf4ef]">
              ক্যালকুলেটর ইতিহাস
            </h2>
            <p className="text-xs text-[#546b5e] dark:text-[#91ab9c]">
              যেকোনো ফলাফল আবার ব্যবহার করুন বা খাতায় যোগ করুন
            </p>
          </div>
          {history.length > 0 &&
            (confirmClear ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="min-h-[34px] px-3 rounded-lg bg-[#a33829] text-white text-xs font-semibold cursor-pointer"
                >
                  সব মুছুন
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[34px] px-2.5 rounded-lg bg-[#e6eee9] dark:bg-[#1f342a] text-[#283d32] dark:text-[#cfe1d7] text-xs font-medium cursor-pointer"
                >
                  বাতিল
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[34px] px-3 rounded-lg text-xs font-semibold text-[#a33829] dark:text-[#f09b8e] hover:bg-[#f9ecea] dark:hover:bg-[#311c19] transition-colors whitespace-nowrap cursor-pointer"
              >
                পরিষ্কার করুন
              </button>
            ))}
        </div>

        <div className="divide-y divide-[#eef3ef] dark:divide-[#1a2c23]">
          {history.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-medium text-[#3c5246] dark:text-[#a6c0b1]">
                কোনো পুরোনো হিসাব নেই
              </p>
              <p className="mt-1 text-xs text-[#647b6e] dark:text-[#7e9a8a]">
                ক্যালকুলেটরে সমান (=) চাপলে প্রতিটি হিসাব এখানে জমা থাকবে।
              </p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="px-5 py-4 flex items-center justify-between gap-3 hover:bg-[#f7faf8] dark:hover:bg-[#15241c] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-num text-[#566e60] dark:text-[#91ab9c] truncate">
                    {formatExpressionDisplay(item.expression, digitMode)}
                  </p>
                  <p className="mt-0.5 text-xl font-bold font-num text-[#0f6b43] dark:text-[#86d9ab] truncate">
                    = {formatCalcOutput(item.numericValue, digitMode)}
                  </p>
                  <p className="text-[11px] text-[#6d8578] dark:text-[#7f9a8b] mt-0.5">
                    {formatTimeShort(item.createdAt, digitMode)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUseResult(String(item.numericValue))}
                    className="min-h-[38px] px-2.5 rounded-xl bg-[#e7f2eb] dark:bg-[#1a2c23] text-[#0f6b43] dark:text-[#86d9ab] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#d6e9dd] dark:hover:bg-[#233a2e] transition-colors cursor-pointer"
                    title="ক্যালকুলেটরে নিন"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">আবার নিন</span>
                  </button>
                  {item.numericValue > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        onSaveResultToLedger(
                          Math.abs(item.numericValue),
                          'expense',
                          `হিসাব: ${item.expression}`
                        )
                      }
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[#f1f6f3] dark:bg-[#172820] text-[#1c4a35] dark:text-[#b2dfc4] hover:bg-[#e1ede5] dark:hover:bg-[#21382d] transition-colors cursor-pointer"
                      title="খাতায় যোগ করুন"
                    >
                      <PlusCircle className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteHistoryItem(item.id)}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#6e8578] hover:text-[#a33829] hover:bg-[#f9ecea] dark:hover:bg-[#311c19] dark:hover:text-[#f09b8e] transition-colors cursor-pointer"
                    aria-label="ইতিহাস থেকে মুছুন"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
