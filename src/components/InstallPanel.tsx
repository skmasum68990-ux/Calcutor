import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Moon,
  Share,
  Smartphone,
  Sun,
  Upload,
  Monitor,
  Trash2,
  FileSpreadsheet,
  FileJson,
} from 'lucide-react';
import type { AppSettings, CalcRecord, LedgerEntry } from '../types';
import { exportBackupJSON, exportLedgerCSV } from '../utils/format';
import { BrandLogo } from './BrandLogo';

interface InstallPanelProps {
  settings: AppSettings;
  entries: LedgerEntry[];
  history: CalcRecord[];
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onImportBackup: (entries: LedgerEntry[], history: CalcRecord[]) => void;
  onResetAllData: () => void;
}

type GuideDevice = 'android' | 'ios' | 'desktop';

export const InstallPanel: React.FC<InstallPanelProps> = ({
  settings,
  entries,
  history,
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
  onUpdateSettings,
  onImportBackup,
  onResetAllData,
}) => {
  const [deviceTab, setDeviceTab] = useState<GuideDevice>(isIOS ? 'ios' : 'android');
  const [message, setMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showTempMessage = (text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(null), 3200);
  };

  const handleInstallClick = async () => {
    const ok = await onInstall();
    if (ok) {
      showTempMessage('Masum Calculator আপনার ফোনে সফলভাবে ইনস্টল হয়েছে।');
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.entries)) {
          onImportBackup(parsed.entries, Array.isArray(parsed.history) ? parsed.history : []);
          showTempMessage('ব্যাকআপ ডেটা সফলভাবে ফিরিয়ে আনা হয়েছে।');
        } else {
          showTempMessage('সঠিক ব্যাকআপ JSON ফাইল নির্বাচন করুন।');
        }
      } catch {
        showTempMessage('ফাইলটি পড়া যায়নি। অনুগ্রহ করে সঠিক ব্যাকআপ ফাইল দিন।');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Phone Install Guide */}
      <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#111d17] border border-[#dce6df] dark:border-[#1f342a] overflow-hidden shadow-[0_8px_30px_rgba(15,107,67,0.06)]">
        <div className="bg-gradient-to-br from-[#0f6b43] to-[#083f27] p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl shadow-lg shrink-0 ring-2 ring-white/20">
              <BrandLogo size={68} />
            </div>
            <div className="min-w-0">
              <h2
                className="text-xl sm:text-2xl font-bold tracking-tight truncate"
                style={{ fontFamily: '"Plus Jakarta Sans", var(--font-sans)' }}
              >
                Masum Calculator
              </h2>
              <p className="mt-1 text-sm text-[#c7ebd4]">
                যেকোনো ফোনে ইনস্টল করুন — ইন্টারনেট ছাড়াও চলবে
              </p>
            </div>
          </div>

          <div className="mt-5">
            {isInstalled ? (
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 text-sm font-semibold text-white">
                <CheckCircle2 className="w-4 h-4 text-[#9ce0b8]" />
                অ্যাপটি এই ডিভাইসে ইনস্টল করা আছে
              </div>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={handleInstallClick}
                className="min-h-[48px] px-6 rounded-xl bg-white text-[#0b5233] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#eaf6ee] transition-colors shadow-md cursor-pointer"
              >
                <Download className="w-4 h-4" />
                এখনই ফোনে ডাউনলোড / ইনস্টল করুন
              </button>
            ) : (
              <p className="text-xs sm:text-sm text-[#d4f0de] leading-relaxed">
                নিচের ধাপগুলো অনুসরণ করে আপনার Android, iPhone অথবা কম্পিউটারের হোম স্ক্রিনে Masum Calculator যোগ করুন।
              </p>
            )}
          </div>

          {/* Direct Logo / App Icon Downloads */}
          <div className="mt-5 pt-4 border-t border-white/15">
            <p className="text-xs font-medium text-[#c7ebd4] mb-2.5">
              লোগো / অ্যাপ আইকন সরাসরি ডাউনলোড করুন:
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="/pwa-512x512.png"
                download="masum-calculator-512.png"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                PNG আইকন (512×512)
              </a>
              <a
                href="/pwa-192x192.png"
                download="masum-calculator-192.png"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                ছোট PNG (192×192)
              </a>
              <a
                href="/icon.svg"
                download="masum-calculator-logo.svg"
                className="min-h-[38px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                SVG লোগো
              </a>
            </div>
          </div>
        </div>

        <div className="p-5">
          {/* Device Guide Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#eef4f0] dark:bg-[#16251d]">
            <button
              type="button"
              onClick={() => setDeviceTab('android')}
              className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                deviceTab === 'android'
                  ? 'bg-white dark:bg-[#0f6b43] text-[#0f6b43] dark:text-white shadow-xs'
                  : 'text-[#44594d] dark:text-[#9cb6a7]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Android
            </button>
            <button
              type="button"
              onClick={() => setDeviceTab('ios')}
              className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                deviceTab === 'ios'
                  ? 'bg-white dark:bg-[#0f6b43] text-[#0f6b43] dark:text-white shadow-xs'
                  : 'text-[#44594d] dark:text-[#9cb6a7]'
              }`}
            >
              <Share className="w-3.5 h-3.5" />
              iPhone
            </button>
            <button
              type="button"
              onClick={() => setDeviceTab('desktop')}
              className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                deviceTab === 'desktop'
                  ? 'bg-white dark:bg-[#0f6b43] text-[#0f6b43] dark:text-white shadow-xs'
                  : 'text-[#44594d] dark:text-[#9cb6a7]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              কম্পিউটার
            </button>
          </div>

          <ol className="mt-5 space-y-3.5 text-sm text-[#1e3529] dark:text-[#d9eae0]">
            {deviceTab === 'android' && (
              <>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#e7f2eb] dark:bg-[#1a3326] text-[#0f6b43] dark:text-[#86d9ab] font-bold text-xs flex items-center justify-center shrink-0">
                    ১
                  </span>
                  <span>
                    এই অ্যাপটি <strong>Chrome</strong> বা <strong>Edge</strong> ব্রাউজারে খুলুন।
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#e7f2eb] dark:bg-[#1a3326] text-[#0f6b43] dark:text-[#86d9ab] font-bold text-xs flex items-center justify-center shrink-0">
                    ২
                  </span>
                  <span>
                    উপরের ডানদিকের <strong>তিনটি ডট (⋮)</strong> মেনুতে চাপ দিন।
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#e7f2eb] dark:bg-[#1a3326] text-[#0f6b43] dark:text-[#86d9ab] font-bold text-xs flex items-center justify-center shrink-0">
                    ৩
                  </span>
                  <span>
                    <strong>&ldquo;Install app&rdquo;</strong> অথবা <strong>&ldquo;Add to Home screen&rdquo;</strong> নির্বাচন করুন। হোম স্ক্রিনে Masum Calculator লোগোসহ অ্যাপ চলে আসবে!
                  </span>
                </li>
              </>
            )}

            {deviceTab === 'ios' && (
              <>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#e7f2eb] dark:bg-[#1a3326] text-[#0f6b43] dark:text-[#86d9ab] font-bold text-xs flex items-center justify-center shrink-0">
                    ১
                  </span>
                  <span>
                    অ্যাপটি আপনার iPhone বা iPad-এ <strong>Safari</strong> ব্রাউজারে খুলুন।
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#e7f2eb] dark:bg-[#1a3326] text-[#0f6b43] dark:text-[#86d9ab] font-bold text-xs flex items-center justify-center shrink-0">
                    ২
                  </span>
                  <span>
                    নিচের বার থেকে <strong>Share</strong> বাটনে চাপ দিন।
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#e7f2eb] dark:bg-[#1a3326] text-[#0f6b43] dark:text-[#86d9ab] font-bold text-xs flex items-center justify-center shrink-0">
                    ৩
                  </span>
                  <span>
                    স্ক্রল করে <strong>&ldquo;Add to Home Screen&rdquo;</strong> চাপুন এবং <strong>Add</strong> করুন।
                  </span>
                </li>
              </>
            )}

            {deviceTab === 'desktop' && (
              <>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#e7f2eb] dark:bg-[#1a3326] text-[#0f6b43] dark:text-[#86d9ab] font-bold text-xs flex items-center justify-center shrink-0">
                    ১
                  </span>
                  <span>
                    Chrome বা Edge ব্রাউজারে ঠিকানা বারের (Address Bar) ডান পাশে দেখুন।
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#e7f2eb] dark:bg-[#1a3326] text-[#0f6b43] dark:text-[#86d9ab] font-bold text-xs flex items-center justify-center shrink-0">
                    ২
                  </span>
                  <span>
                    <strong>Install Masum Calculator</strong> আইকনে ক্লিক করুন।
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#e7f2eb] dark:bg-[#1a3326] text-[#0f6b43] dark:text-[#86d9ab] font-bold text-xs flex items-center justify-center shrink-0">
                    ৩
                  </span>
                  <span>
                    আলাদা ডেস্কটপ অ্যাপ হিসেবে সরাসরি ব্যবহার করতে পারবেন।
                  </span>
                </li>
              </>
            )}
          </ol>
        </div>
      </section>

      {/* Right: Settings & Data Backup */}
      <section className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#111d17] border border-[#dce6df] dark:border-[#1f342a] p-5 shadow-[0_8px_30px_rgba(15,107,67,0.05)] space-y-5 self-start">
        <h2 className="text-base font-bold text-[#102018] dark:text-[#edf4ef]">সেটিংস ও ব্যাকআপ</h2>

        {message && (
          <div className="p-3 rounded-xl bg-[#e7f5ec] dark:bg-[#163425] text-xs font-semibold text-[#0f6b43] dark:text-[#86d9ab]">
            {message}
          </div>
        )}

        {/* Digit Language */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#edf3ef] dark:border-[#1c2e25]">
          <div>
            <p className="text-sm font-semibold text-[#102018] dark:text-[#edf4ef]">সংখ্যা দেখানোর ধরন</p>
            <p className="text-xs text-[#546b5e] dark:text-[#91ab9c]">বাংলা অথবা ইংরেজি সংখ্যা</p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-[#eef4f0] dark:bg-[#16251d] shrink-0">
            <button
              type="button"
              onClick={() => onUpdateSettings({ digitMode: 'bn' })}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                settings.digitMode === 'bn'
                  ? 'bg-white dark:bg-[#0f6b43] text-[#0f6b43] dark:text-white shadow-xs'
                  : 'text-[#44594d] dark:text-[#9cb6a7]'
              }`}
            >
              ১২৩
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ digitMode: 'en' })}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                settings.digitMode === 'en'
                  ? 'bg-white dark:bg-[#0f6b43] text-[#0f6b43] dark:text-white shadow-xs'
                  : 'text-[#44594d] dark:text-[#9cb6a7]'
              }`}
            >
              123
            </button>
          </div>
        </div>

        {/* Light / Dark Green Theme */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#edf3ef] dark:border-[#1c2e25]">
          <div>
            <p className="text-sm font-semibold text-[#102018] dark:text-[#edf4ef]">রঙের মোড</p>
            <p className="text-xs text-[#546b5e] dark:text-[#91ab9c]">দিন ও রাতের সবুজ থিম</p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-[#eef4f0] dark:bg-[#16251d] shrink-0">
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-white text-[#0f6b43] shadow-xs'
                  : 'text-[#9cb6a7]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              দিন
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                settings.theme === 'dark'
                  ? 'bg-[#0f6b43] text-white shadow-xs'
                  : 'text-[#44594d]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              রাত
            </button>
          </div>
        </div>

        {/* Currency symbol */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#edf3ef] dark:border-[#1c2e25]">
          <div>
            <p className="text-sm font-semibold text-[#102018] dark:text-[#edf4ef]">মুদ্রার চিহ্ন</p>
            <p className="text-xs text-[#546b5e] dark:text-[#91ab9c]">খাতায় কোন চিহ্ন দেখবেন</p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-[#eef4f0] dark:bg-[#16251d] shrink-0">
            {['৳', '₹', '$'].map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => onUpdateSettings({ currencySymbol: sym })}
                className={`min-h-[34px] min-w-[36px] rounded-lg text-xs font-bold cursor-pointer ${
                  settings.currencySymbol === sym
                    ? 'bg-white dark:bg-[#0f6b43] text-[#0f6b43] dark:text-white shadow-xs'
                    : 'text-[#44594d] dark:text-[#9cb6a7]'
                }`}
              >
                {sym}
              </button>
            ))}
          </div>
        </div>

        {/* Export / Import */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#3c5246] dark:text-[#a6c0b1]">
            হিসাব সংরক্ষণ ও ব্যাকআপ
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => exportLedgerCSV(entries)}
              className="min-h-[42px] px-3 rounded-xl bg-[#eef4f0] dark:bg-[#172820] text-[#174631] dark:text-[#a8e0bf] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#e1ece5] dark:hover:bg-[#21382d] transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              CSV ডাউনলোড
            </button>
            <button
              type="button"
              onClick={() => {
                exportBackupJSON({ entries, history, exportedAt: new Date().toISOString() });
                showTempMessage('ব্যাকআপ ফাইল ডাউনলোড হয়েছে।');
              }}
              className="min-h-[42px] px-3 rounded-xl bg-[#eef4f0] dark:bg-[#172820] text-[#174631] dark:text-[#a8e0bf] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#e1ece5] dark:hover:bg-[#21382d] transition-colors cursor-pointer"
            >
              <FileJson className="w-4 h-4" />
              ব্যাকআপ সেভ
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full min-h-[42px] px-3 rounded-xl border border-[#cfddd3] dark:border-[#243c31] text-[#1b3a2b] dark:text-[#cce5d7] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#f4f8f5] dark:hover:bg-[#16251d] transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            ব্যাকআপ ফাইল ফিরিয়ে আনুন
          </button>
        </div>

        {/* Reset */}
        <div className="pt-3 border-t border-[#edf3ef] dark:border-[#1c2e25]">
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                  showTempMessage('সব হিসাব মুছে ফেলা হয়েছে।');
                }}
                className="flex-1 min-h-[40px] rounded-xl bg-[#a33829] text-white text-xs font-semibold cursor-pointer"
              >
                হ্যাঁ, সব মুছে ফেলুন
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-4 rounded-xl bg-[#eef4f0] dark:bg-[#1b2e24] text-[#283d32] dark:text-[#cfe1d7] text-xs font-semibold cursor-pointer"
              >
                বাতিল
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full min-h-[40px] rounded-xl text-[#a33829] dark:text-[#f09b8e] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#f9ecea] dark:hover:bg-[#311c19] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              সব হিসাব পরিষ্কার করুন
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
