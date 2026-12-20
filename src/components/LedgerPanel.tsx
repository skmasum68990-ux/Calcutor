import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Search,
  Trash2,
  X,
  Download,
} from 'lucide-react';
import {
  CATEGORIES,
  type CategoryId,
  type DigitMode,
  type LedgerEntry,
  type LedgerType,
} from '../types';
import {
  exportLedgerCSV,
  formatCurrency,
  formatDateBn,
  getCategoryLabel,
  localizeDigits,
  todayISO,
} from '../utils/format';

interface LedgerPanelProps {
  entries: LedgerEntry[];
  digitMode: DigitMode;
  currencySymbol: string;
  onAddEntry: (entry: Omit<LedgerEntry, 'id' | 'createdAt'>) => void;
  onDeleteEntry: (id: string) => void;
  compact?: boolean;
  onOpenFullLedger?: () => void;
}

export const LedgerPanel: React.FC<LedgerPanelProps> = ({
  entries,
  digitMode,
  currencySymbol,
  onAddEntry,
  onDeleteEntry,
  compact = false,
  onOpenFullLedger,
}) => {
  const [filter, setFilter] = useState<'all' | LedgerType>('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Add form state
  const [type, setType] = useState<LedgerType>('expense');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CategoryId>('bazar');
  const [date, setDate] = useState(todayISO());
  const [formError, setFormError] = useState('');

  const { totalIncome, totalExpense, balance } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    for (const e of entries) {
      if (e.type === 'income') inc += e.amount;
      else exp += e.amount;
    }
    return { totalIncome: inc, totalExpense: exp, balance: inc - exp };
  }, [entries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries
      .filter((e) => (filter === 'all' ? true : e.type === filter))
      .filter((e) => {
        if (!q) return true;
        return (
          e.title.toLowerCase().includes(q) ||
          getCategoryLabel(e.category).toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [entries, filter, search]);

  const visibleEntries = compact ? filtered.slice(0, 5) : filtered;
  const availableCategories = CATEGORIES.filter((c) => c.types.includes(type));

  const handleTypeChange = (next: LedgerType) => {
    setType(next);
    const matching = CATEGORIES.filter((c) => c.types.includes(next));
    if (!matching.some((c) => c.id === category)) {
      setCategory(matching[0]?.id ?? 'other');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(amount.replace(/,/g, ''));
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setFormError('সঠিক টাকার পরিমাণ লিখুন।');
      return;
    }
    onAddEntry({
      type,
      amount: Math.round(numeric * 100) / 100,
      title: title.trim() || getCategoryLabel(category),
      category,
      date: date || todayISO(),
    });
    setAmount('');
    setTitle('');
    setDate(todayISO());
    setFormError('');
    setShowForm(false);
  };

  return (
    <section className="rounded-3xl bg-white dark:bg-[#111d17] border border-[#dce6df] dark:border-[#1f342a] overflow-hidden shadow-[0_8px_30px_rgba(15,107,67,0.05)]">
      {/* Balance Header */}
      <div className="p-5 border-b border-[#e8efea] dark:border-[#1d3027]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#4d6357] dark:text-[#9cb6a7]">
              মোট ব্যালেন্স
            </p>
            <h2 className="mt-1 text-3xl sm:text-[2.1rem] font-bold font-num tracking-tight text-[#102018] dark:text-[#edf4ef]">
              {formatCurrency(balance, digitMode, currencySymbol)}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {!compact && entries.length > 0 && (
              <button
                type="button"
                onClick={() => exportLedgerCSV(entries)}
                className="min-h-[40px] min-w-[40px] px-3 rounded-xl bg-[#eef4f0] dark:bg-[#1a2c23] text-[#174631] dark:text-[#a8e0bf] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#e1ece5] dark:hover:bg-[#233a2e] transition-colors whitespace-nowrap cursor-pointer"
                title="CSV ডাউনলোড"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">CSV</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setShowForm((prev) => !prev);
                setFormError('');
              }}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#0f6b43] dark:bg-[#1a8a59] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#0b5636] dark:hover:bg-[#22a169] transition-colors whitespace-nowrap cursor-pointer"
            >
              {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showForm ? 'বন্ধ' : 'নতুন এন্ট্রি'}
            </button>
          </div>
        </div>

        {/* Income / Expense Totals */}
        <div className="mt-4 pt-4 border-t border-[#eef3ef] dark:border-[#1a2c23] grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#e7f5ec] dark:bg-[#173526] text-[#0f6b43] dark:text-[#86d9ab] flex items-center justify-center shrink-0">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#4d6357] dark:text-[#9cb6a7]">মোট আয়</p>
              <p className="text-base sm:text-lg font-bold font-num text-[#0f6b43] dark:text-[#86d9ab] truncate">
                {formatCurrency(totalIncome, digitMode, currencySymbol)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#f9ecea] dark:bg-[#311c19] text-[#a33829] dark:text-[#f09b8e] flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#4d6357] dark:text-[#9cb6a7]">মোট ব্যয়</p>
              <p className="text-base sm:text-lg font-bold font-num text-[#a33829] dark:text-[#f09b8e] truncate">
                {formatCurrency(totalExpense, digitMode, currencySymbol)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Entry Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-5 bg-[#f4f8f5] dark:bg-[#0e1913] border-b border-[#e2ebe5] dark:border-[#1d3027] space-y-3.5"
        >
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#e4eee7] dark:bg-[#172820]">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                type === 'expense'
                  ? 'bg-white dark:bg-[#2a1b19] text-[#a33829] dark:text-[#f4a498] shadow-xs'
                  : 'text-[#44594d] dark:text-[#9ab4a6]'
              }`}
            >
              ব্যয় (খরচ)
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                type === 'income'
                  ? 'bg-white dark:bg-[#163626] text-[#0f6b43] dark:text-[#86d9ab] shadow-xs'
                  : 'text-[#44594d] dark:text-[#9ab4a6]'
              }`}
            >
              আয় (জমা)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-medium text-[#3c5246] dark:text-[#a6c0b1] mb-1">
                টাকার পরিমাণ ({currencySymbol})
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                placeholder="যেমন: 500"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setFormError('');
                }}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#111d17] border border-[#cfddd3] dark:border-[#243c31] text-base font-num font-semibold text-[#102018] dark:text-[#edf4ef] focus:outline-none focus:ring-2 focus:ring-[#0f6b43]"
                required
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#3c5246] dark:text-[#a6c0b1] mb-1">
                তারিখ
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#111d17] border border-[#cfddd3] dark:border-[#243c31] text-sm text-[#102018] dark:text-[#edf4ef] focus:outline-none focus:ring-2 focus:ring-[#0f6b43]"
              />
            </label>
          </div>

          <label className="block">
            <span className="block text-xs font-medium text-[#3c5246] dark:text-[#a6c0b1] mb-1">
              বিবরণ (কীসের হিসাব)
            </span>
            <input
              type="text"
              placeholder={type === 'expense' ? 'যেমন: কাঁচাবাজার, বিদ্যুৎ বিল' : 'যেমন: বেতন, বিক্রি'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#111d17] border border-[#cfddd3] dark:border-[#243c31] text-sm text-[#102018] dark:text-[#edf4ef] focus:outline-none focus:ring-2 focus:ring-[#0f6b43]"
            />
          </label>

          <div>
            <span className="block text-xs font-medium text-[#3c5246] dark:text-[#a6c0b1] mb-1.5">
              ক্যাটাগরি
            </span>
            <div className="flex flex-wrap gap-1.5">
              {availableCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    category === cat.id
                      ? 'bg-[#0f6b43] text-white'
                      : 'bg-white dark:bg-[#15241c] text-[#2f4539] dark:text-[#b4cdbe] border border-[#d5e2d9] dark:border-[#22392e] hover:bg-[#e7f2eb] dark:hover:bg-[#1c3026]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-[#a33829] dark:text-[#f29e91]">{formError}</p>
          )}

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[#0f6b43] hover:bg-[#0b5636] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {type === 'income' ? 'আয় হিসেবে সংরক্ষণ করুন' : 'ব্যয় হিসেবে সংরক্ষণ করুন'}
          </button>
        </form>
      )}

      {/* Filter & Search Toolbar */}
      {!compact && (
        <div className="px-5 py-3.5 border-b border-[#edf3ef] dark:border-[#1c2e25] flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#eef4f0] dark:bg-[#16251d] self-start">
            {(
              [
                ['all', 'সব'],
                ['income', 'আয়'],
                ['expense', 'ব্যয়'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`min-h-[34px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filter === key
                    ? 'bg-white dark:bg-[#0f6b43] text-[#0f6b43] dark:text-white shadow-xs'
                    : 'text-[#44594d] dark:text-[#9cb6a7] hover:text-[#102018] dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:max-w-[240px]">
            <Search className="w-4 h-4 text-[#627a6c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="হিসাব খুঁজুন..."
              className="w-full min-h-[38px] pl-9 pr-3 rounded-xl bg-[#f4f7f5] dark:bg-[#15241c] border border-[#dce6df] dark:border-[#21382d] text-sm text-[#102018] dark:text-[#edf4ef] placeholder:text-[#6a8174] focus:outline-none focus:ring-2 focus:ring-[#0f6b43]"
            />
          </div>
        </div>
      )}

      {/* Compact section header */}
      {compact && (
        <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#102018] dark:text-[#edf4ef]">
            সাম্প্রতিক লেনদেন
          </h3>
          {onOpenFullLedger && entries.length > 0 && (
            <button
              type="button"
              onClick={onOpenFullLedger}
              className="text-xs font-semibold text-[#0f6b43] dark:text-[#86d9ab] hover:underline whitespace-nowrap cursor-pointer"
            >
              সব দেখুন ({localizeDigits(entries.length, digitMode)})
            </button>
          )}
        </div>
      )}

      {/* Entry List */}
      <div className="divide-y divide-[#eef3ef] dark:divide-[#1a2c23]">
        {visibleEntries.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-medium text-[#3c5246] dark:text-[#a6c0b1]">
              কোনো হিসাব পাওয়া যায়নি
            </p>
            <p className="mt-1 text-xs text-[#647b6e] dark:text-[#7e9a8a]">
              উপরের &ldquo;নতুন এন্ট্রি&rdquo; বাটনে চাপ দিয়ে আয় বা ব্যয় যোগ করুন।
            </p>
          </div>
        ) : (
          visibleEntries.map((entry) => {
            const isIncome = entry.type === 'income';
            const confirming = confirmDeleteId === entry.id;
            return (
              <div
                key={entry.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#f7faf8] dark:hover:bg-[#15241c] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isIncome
                        ? 'bg-[#e7f5ec] dark:bg-[#163425] text-[#0f6b43] dark:text-[#86d9ab]'
                        : 'bg-[#f9ecea] dark:bg-[#301c19] text-[#a33829] dark:text-[#f09b8e]'
                    }`}
                  >
                    {isIncome ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#102018] dark:text-[#edf4ef] truncate">
                      {entry.title}
                    </p>
                    <p className="text-xs text-[#576f62] dark:text-[#8fa99a] truncate">
                      {isIncome ? 'আয়' : 'ব্যয়'} · {getCategoryLabel(entry.category)} ·{' '}
                      {formatDateBn(entry.date, digitMode)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-sm sm:text-base font-bold font-num whitespace-nowrap ${
                      isIncome
                        ? 'text-[#0f6b43] dark:text-[#86d9ab]'
                        : 'text-[#a33829] dark:text-[#f09b8e]'
                    }`}
                  >
                    {formatCurrency(
                      isIncome ? entry.amount : -entry.amount,
                      digitMode,
                      currencySymbol,
                      true
                    )}
                  </span>

                  {confirming ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteEntry(entry.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[32px] px-2 rounded-lg bg-[#a33829] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        মুছুন
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[32px] px-2 rounded-lg bg-[#e6eee9] dark:bg-[#1f342a] text-[#283d32] dark:text-[#cfe1d7] text-xs font-medium cursor-pointer"
                      >
                        না
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(entry.id)}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#6c8376] hover:text-[#a33829] hover:bg-[#f9ecea] dark:hover:bg-[#311c19] dark:hover:text-[#f09b8e] transition-colors cursor-pointer"
                      aria-label={`${entry.title} মুছে ফেলুন`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
