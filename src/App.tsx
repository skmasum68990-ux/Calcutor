import React, { useEffect, useState } from 'react';
import { Calculator, BookOpenText, History, Download, CheckCircle2 } from 'lucide-react';
import {
  type AppSettings,
  type AppTab,
  type CalcRecord,
  type LedgerEntry,
  type LedgerType,
} from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { usePWAInstall } from './hooks/usePWAInstall';
import { daysAgoISO, todayISO } from './utils/format';
import { BrandLogo } from './components/BrandLogo';
import { CalculatorPanel } from './components/CalculatorPanel';
import { LedgerPanel } from './components/LedgerPanel';
import { HistoryPanel } from './components/HistoryPanel';
import { InstallPanel } from './components/InstallPanel';
import { AddToLedgerModal } from './components/AddToLedgerModal';
import { OfflineBanner } from './components/OfflineBanner';

const INITIAL_ENTRIES: LedgerEntry[] = [
  {
    id: 'seed-1',
    type: 'income',
    amount: 15000,
    title: 'মাসিক বেতন / জমা',
    category: 'salary',
    date: daysAgoISO(1),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'seed-2',
    type: 'expense',
    amount: 1250,
    title: 'কাঁচাবাজার ও চাল-ডাল',
    category: 'bazar',
    date: todayISO(),
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'seed-3',
    type: 'expense',
    amount: 450,
    title: 'বিদ্যুৎ বিল',
    category: 'bill',
    date: todayISO(),
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'seed-4',
    type: 'expense',
    amount: 180,
    title: 'যাতায়াত ভাড়া',
    category: 'transport',
    date: todayISO(),
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
];

const INITIAL_HISTORY: CalcRecord[] = [
  {
    id: 'h-1',
    expression: '250*5',
    result: '1250',
    numericValue: 1250,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'h-2',
    expression: '1500-10%',
    result: '1350',
    numericValue: 1350,
    createdAt: new Date(Date.now() - 5400000).toISOString(),
  },
  {
    id: 'h-3',
    expression: '180+450',
    result: '630',
    numericValue: 630,
    createdAt: new Date(Date.now() - 2400000).toISOString(),
  },
];

const DEFAULT_SETTINGS: AppSettings = {
  digitMode: 'bn',
  theme: 'light',
  currencySymbol: '৳',
};

const NAV_ITEMS: { id: AppTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'calculator', label: 'ক্যালকুলেটর', icon: Calculator },
  { id: 'ledger', label: 'খাতা', icon: BookOpenText },
  { id: 'history', label: 'ইতিহাস', icon: History },
  { id: 'download', label: 'ডাউনলোড', icon: Download },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('calculator');
  const [entries, setEntries] = useLocalStorage<LedgerEntry[]>(
    'masum-calc-entries-v1',
    INITIAL_ENTRIES
  );
  const [history, setHistory] = useLocalStorage<CalcRecord[]>(
    'masum-calc-history-v1',
    INITIAL_HISTORY
  );
  const [settings, setSettings] = useLocalStorage<AppSettings>(
    'masum-calc-settings-v1',
    DEFAULT_SETTINGS
  );

  const [loadedCalcValue, setLoadedCalcValue] = useState<string | null>(null);
  const [modalState, setModalState] = useState<{
    open: boolean;
    amount: number;
    type: LedgerType;
    note?: string;
  }>({ open: false, amount: 0, type: 'expense' });
  const [toast, setToast] = useState<string | null>(null);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const handleSaveCalculation = (rec: Omit<CalcRecord, 'id' | 'createdAt'>) => {
    const item: CalcRecord = {
      ...rec,
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setHistory((prev) => [item, ...prev].slice(0, 60));
  };

  const handleAddEntry = (entry: Omit<LedgerEntry, 'id' | 'createdAt'>) => {
    const item: LedgerEntry = {
      ...entry,
      id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setEntries((prev) => [item, ...prev]);
    notify(entry.type === 'income' ? 'আয় খাতায় যোগ হয়েছে' : 'ব্যয় খাতায় যোগ হয়েছে');
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    notify('হিসাবটি মুছে ফেলা হয়েছে');
  };

  const handleOpenSaveModal = (amount: number, type: LedgerType, note?: string) => {
    setModalState({ open: true, amount, type, note });
  };

  const handleHeaderInstall = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        notify('অ্যাপটি ফোনে ইনস্টল হয়েছে');
        return;
      }
    }
    setActiveTab('download');
  };

  const handleUseResultFromHistory = (val: string) => {
    setLoadedCalcValue(val);
    setActiveTab('calculator');
  };

  return (
    <div className="min-h-dvh bg-[#f4f7f5] dark:bg-[#0b1410] text-[#102018] dark:text-[#edf4ef] flex flex-col">
      {/* Sticky Top Header (3-zone contract, <=52px on mobile) */}
      <header className="sticky top-0 z-30 h-[56px] lg:h-[64px] bg-white/92 dark:bg-[#0e1914]/92 backdrop-blur-md border-b border-[#e1eae4] dark:border-[#1c2f26] pt-safe">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Logo + Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('calculator')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f6b43] rounded-lg"
          >
            <BrandLogo size={34} className="shrink-0 shadow-xs rounded-lg" />
            <span
              className="text-[17px] sm:text-lg font-extrabold tracking-tight text-[#0d4d31] dark:text-[#98e0b8] whitespace-nowrap shrink-0"
              style={{ fontFamily: '"Plus Jakarta Sans", var(--font-sans)' }}
            >
              Masum Calculator
            </span>
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav
            className="hidden lg:flex items-center gap-7"
            aria-label="প্রধান মেনু"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0f6b43] text-[#0f6b43] dark:border-[#86d9ab] dark:text-[#86d9ab]'
                      : 'border-transparent text-[#4b6155] dark:text-[#9db5a7] hover:text-[#0f6b43] dark:hover:text-[#cdebd9]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="shrink-0">
            {isInstalled ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f6b43] dark:text-[#86d9ab] whitespace-nowrap">
                <CheckCircle2 className="w-4 h-4" />
                ইনস্টল করা
              </span>
            ) : (
              <button
                type="button"
                onClick={handleHeaderInstall}
                className="min-h-[38px] px-3.5 sm:px-4 rounded-xl bg-[#0f6b43] hover:bg-[#0b5636] dark:bg-[#1a8a59] dark:hover:bg-[#22a169] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="অ্যাপ ডাউনলোড করুন"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{isInstallable ? 'ইনস্টল' : 'ডাউনলোড'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:py-8">
        {activeTab === 'calculator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <CalculatorPanel
                digitMode={settings.digitMode}
                onToggleDigitMode={() =>
                  setSettings((prev) => ({
                    ...prev,
                    digitMode: prev.digitMode === 'bn' ? 'en' : 'bn',
                  }))
                }
                onSaveCalculation={handleSaveCalculation}
                onAddToLedger={handleOpenSaveModal}
                loadedValue={loadedCalcValue}
                onClearLoadedValue={() => setLoadedCalcValue(null)}
              />
            </div>

            <div className="lg:col-span-7 space-y-5">
              <LedgerPanel
                entries={entries}
                digitMode={settings.digitMode}
                currencySymbol={settings.currencySymbol}
                onAddEntry={handleAddEntry}
                onDeleteEntry={handleDeleteEntry}
                compact
                onOpenFullLedger={() => setActiveTab('ledger')}
              />

              {!isInstalled && (
                <div className="rounded-3xl bg-white dark:bg-[#111d17] border border-[#dce6df] dark:border-[#1f342a] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_6px_22px_rgba(15,107,67,0.04)]">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <BrandLogo size={48} className="shrink-0 rounded-xl shadow-xs" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#102018] dark:text-[#edf4ef] truncate">
                        Masum Calculator ফোনে নিন
                      </p>
                      <p className="text-xs text-[#546b5e] dark:text-[#91ab9c]">
                        অ্যাপ ইনস্টল করুন বা লোগো আইকন ডাউনলোড করুন
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href="/pwa-512x512.png"
                      download="masum-calculator-icon.png"
                      className="min-h-[40px] px-3 rounded-xl bg-[#eef4f0] dark:bg-[#172820] text-[#0f6b43] dark:text-[#86d9ab] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#dfece4] dark:hover:bg-[#21382d] transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      আইকন
                    </a>
                    <button
                      type="button"
                      onClick={handleHeaderInstall}
                      className="min-h-[40px] px-4 rounded-xl bg-[#0f6b43] hover:bg-[#0b5636] dark:bg-[#1a8a59] dark:hover:bg-[#22a169] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {isInstallable ? 'ইনস্টল করুন' : 'ডাউনলোড'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'ledger' && (
          <LedgerPanel
            entries={entries}
            digitMode={settings.digitMode}
            currencySymbol={settings.currencySymbol}
            onAddEntry={handleAddEntry}
            onDeleteEntry={handleDeleteEntry}
          />
        )}

        {activeTab === 'history' && (
          <HistoryPanel
            history={history}
            entries={entries}
            digitMode={settings.digitMode}
            currencySymbol={settings.currencySymbol}
            onUseResult={handleUseResultFromHistory}
            onSaveResultToLedger={handleOpenSaveModal}
            onClearHistory={() => {
              setHistory([]);
              notify('ক্যালকুলেটর ইতিহাস মুছে ফেলা হয়েছে');
            }}
            onDeleteHistoryItem={(id) =>
              setHistory((prev) => prev.filter((item) => item.id !== id))
            }
          />
        )}

        {activeTab === 'download' && (
          <InstallPanel
            settings={settings}
            entries={entries}
            history={history}
            isInstallable={isInstallable}
            isInstalled={isInstalled}
            isIOS={isIOS}
            onInstall={install}
            onUpdateSettings={(partial) =>
              setSettings((prev) => ({ ...prev, ...partial }))
            }
            onImportBackup={(newEntries, newHistory) => {
              setEntries(newEntries);
              setHistory(newHistory);
            }}
            onResetAllData={() => {
              setEntries([]);
              setHistory([]);
            }}
          />
        )}
      </main>

      {/* Desktop Quiet Footer */}
      <footer className="hidden lg:block border-t border-[#e1eae4] dark:border-[#1c2f26] bg-white/60 dark:bg-[#0d1712]/60">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-[#546b5e] dark:text-[#8aa395]">
          <span className="font-medium">Masum Calculator · সহজ সবুজ হিসাব খাতা</span>
          <span>সব তথ্য আপনার ফোনেই নিরাপদে সংরক্ষিত থাকে</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Tab Bar (<=60px + header 56px = 116px < 15% of 844px) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0e1914]/95 backdrop-blur-md border-t border-[#e1eae4] dark:border-[#1c2f26] pb-safe"
        aria-label="মোবাইল মেনু"
      >
        <div className="grid grid-cols-4 h-[60px] items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0f6b43] dark:text-[#86d9ab]'
                    : 'text-[#5a7265] dark:text-[#8ca597]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Add-from-Calculator Modal */}
      <AddToLedgerModal
        open={modalState.open}
        initialAmount={modalState.amount}
        initialType={modalState.type}
        initialNote={modalState.note}
        digitMode={settings.digitMode}
        currencySymbol={settings.currencySymbol}
        onClose={() => setModalState((prev) => ({ ...prev, open: false }))}
        onSave={handleAddEntry}
      />

      {/* Toast Feedback */}
      {toast && (
        <div
          className="fixed bottom-20 lg:bottom-6 right-4 z-50 rounded-xl bg-[#0d5a38] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg"
          role="status"
        >
          {toast}
        </div>
      )}

      <OfflineBanner />
    </div>
  );
}
