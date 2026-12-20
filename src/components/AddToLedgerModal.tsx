import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORIES,
  type CategoryId,
  type DigitMode,
  type LedgerEntry,
  type LedgerType,
} from '../types';
import { formatCurrency, getCategoryLabel, todayISO } from '../utils/format';

interface AddToLedgerModalProps {
  open: boolean;
  initialAmount: number;
  initialType: LedgerType;
  initialNote?: string;
  digitMode: DigitMode;
  currencySymbol: string;
  onClose: () => void;
  onSave: (entry: Omit<LedgerEntry, 'id' | 'createdAt'>) => void;
}

export const AddToLedgerModal: React.FC<AddToLedgerModalProps> = ({
  open,
  initialAmount,
  initialType,
  initialNote,
  digitMode,
  currencySymbol,
  onClose,
  onSave,
}) => {
  const [type, setType] = useState<LedgerType>(initialType);
  const [title, setTitle] = useState(initialNote ?? '');
  const [category, setCategory] = useState<CategoryId>(
    initialType === 'income' ? 'business' : 'bazar'
  );
  const [date, setDate] = useState(todayISO());

  useEffect(() => {
    if (open) {
      setType(initialType);
      setTitle(initialNote ?? '');
      setCategory(initialType === 'income' ? 'business' : 'bazar');
      setDate(todayISO());
    }
  }, [open, initialType, initialNote]);

  if (!open) return null;

  const availableCategories = CATEGORIES.filter((c) => c.types.includes(type));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      type,
      amount: Math.round(initialAmount * 100) / 100,
      title: title.trim() || getCategoryLabel(category),
      category,
      date: date || todayISO(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-ledger-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#111d17] border border-[#dce6df] dark:border-[#1f342a] p-5 pb-7 sm:pb-5 shadow-2xl">
        <div className="w-10 h-1.5 rounded-full bg-[#cfddd3] dark:bg-[#2a4538] mx-auto mb-3 sm:hidden" />

        <div className="flex items-center justify-between gap-2 mb-4">
          <h3
            id="save-ledger-title"
            className="text-base font-bold text-[#102018] dark:text-[#edf4ef]"
          >
            হিসাব খাতায় সংরক্ষণ করুন
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center text-[#556d60] hover:bg-[#eef4f0] dark:hover:bg-[#1c3026] cursor-pointer"
            aria-label="বন্ধ করুন"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-2xl bg-[#f1f7f3] dark:bg-[#15261d] p-4 text-center">
            <p className="text-xs text-[#4f675a] dark:text-[#96b0a1]">নির্বাচিত পরিমাণ</p>
            <p
              className={`mt-0.5 text-3xl font-bold font-num ${
                type === 'income'
                  ? 'text-[#0f6b43] dark:text-[#86d9ab]'
                  : 'text-[#a33829] dark:text-[#f09b8e]'
              }`}
            >
              {formatCurrency(initialAmount, digitMode, currencySymbol)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#e7f0ea] dark:bg-[#172820]">
            <button
              type="button"
              onClick={() => {
                setType('expense');
                if (!CATEGORIES.find((c) => c.id === category && c.types.includes('expense'))) {
                  setCategory('bazar');
                }
              }}
              className={`min-h-[40px] rounded-lg text-sm font-semibold cursor-pointer ${
                type === 'expense'
                  ? 'bg-white dark:bg-[#2a1b19] text-[#a33829] dark:text-[#f4a498] shadow-xs'
                  : 'text-[#44594d] dark:text-[#9ab4a6]'
              }`}
            >
              ব্যয় (খরচ)
            </button>
            <button
              type="button"
              onClick={() => {
                setType('income');
                if (!CATEGORIES.find((c) => c.id === category && c.types.includes('income'))) {
                  setCategory('business');
                }
              }}
              className={`min-h-[40px] rounded-lg text-sm font-semibold cursor-pointer ${
                type === 'income'
                  ? 'bg-white dark:bg-[#163626] text-[#0f6b43] dark:text-[#86d9ab] shadow-xs'
                  : 'text-[#44594d] dark:text-[#9ab4a6]'
              }`}
            >
              আয় (জমা)
            </button>
          </div>

          <label className="block">
            <span className="block text-xs font-medium text-[#3c5246] dark:text-[#a6c0b1] mb-1">
              বিবরণ লিখুন
            </span>
            <input
              type="text"
              placeholder="যেমন: দোকানের বাজার / বিক্রি"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#0e1913] border border-[#cfddd3] dark:border-[#243c31] text-sm text-[#102018] dark:text-[#edf4ef] focus:outline-none focus:ring-2 focus:ring-[#0f6b43]"
            />
          </label>

          <div className="flex flex-wrap gap-1.5">
            {availableCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  category === cat.id
                    ? 'bg-[#0f6b43] text-white'
                    : 'bg-[#f4f7f5] dark:bg-[#16251d] text-[#2f4539] dark:text-[#b4cdbe]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <label className="block">
            <span className="block text-xs font-medium text-[#3c5246] dark:text-[#a6c0b1] mb-1">
              তারিখ
            </span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#0e1913] border border-[#cfddd3] dark:border-[#243c31] text-sm text-[#102018] dark:text-[#edf4ef] focus:outline-none focus:ring-2 focus:ring-[#0f6b43]"
            />
          </label>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#0f6b43] hover:bg-[#0b5636] text-white text-sm font-bold transition-colors cursor-pointer"
          >
            সংরক্ষণ করুন
          </button>
        </form>
      </div>
    </div>
  );
};
