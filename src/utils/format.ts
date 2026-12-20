import { CATEGORIES, type CategoryId, type DigitMode, type LedgerEntry } from '../types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const EN_MAP: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

export function toBnDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function toEnDigits(input: string): string {
  return input.replace(/[০-৯]/g, (d) => EN_MAP[d] ?? d);
}

export function localizeDigits(input: string | number, mode: DigitMode): string {
  return mode === 'bn' ? toBnDigits(input) : String(input);
}

export function formatNumber(value: number, mode: DigitMode, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.round(value * 100000000) / 100000000;
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: maxDecimals,
  }).format(rounded);
  return localizeDigits(formatted, mode);
}

export function formatCalcOutput(value: number, mode: DigitMode): string {
  if (!Number.isFinite(value)) return 'ত্রুটি';
  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 1e14 || abs < 1e-8)) {
    return localizeDigits(value.toExponential(6), mode);
  }
  const rounded = Math.round(value * 1e10) / 1e10;
  const parts = String(rounded).split('.');
  const intPart = new Intl.NumberFormat('en-IN').format(Number(parts[0]));
  const joined = parts[1] ? `${intPart}.${parts[1]}` : intPart;
  return localizeDigits(joined, mode);
}

export function formatCurrency(
  amount: number,
  mode: DigitMode,
  symbol = '৳',
  signed = false
): string {
  const absText = formatNumber(Math.abs(amount), mode, 2);
  if (signed) {
    if (amount > 0) return `+${symbol} ${absText}`;
    if (amount < 0) return `−${symbol} ${absText}`;
  } else if (amount < 0) {
    return `−${symbol} ${absText}`;
  }
  return `${symbol} ${absText}`;
}

export function getCategoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? 'অন্যান্য';
}

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const BN_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

export function formatDateBn(dateStr: string, mode: DigitMode): string {
  const today = todayISO();
  const yesterday = daysAgoISO(1);
  if (dateStr === today) return 'আজ';
  if (dateStr === yesterday) return 'গতকাল';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const monthName = BN_MONTHS[m - 1] ?? '';
  return `${localizeDigits(d, mode)} ${monthName}`;
}

export function formatTimeShort(iso: string, mode: DigitMode): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  let hours = date.getHours();
  const mins = String(date.getMinutes()).padStart(2, '0');
  const period = hours >= 12 ? 'অপরাহ্ন' : 'পূর্বাহ্ন';
  hours = hours % 12 || 12;
  return `${localizeDigits(hours, mode)}:${localizeDigits(mins, mode)} ${period}`;
}

export function formatExpressionDisplay(expr: string, mode: DigitMode): string {
  const cleaned = expr.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−');
  return localizeDigits(cleaned, mode);
}

/**
 * Safe recursive-descent arithmetic evaluator (no eval / no Function constructor).
 * Supports +, -, *, /, %, unary minus, parentheses, and smart calculator percentage:
 *   e.g. 1000 - 10% => 900, 1000 + 15% => 1150, 500 * 10% => 50, 20% => 0.2
 */
export function evaluateExpression(raw: string): number | null {
  const cleaned = toEnDigits(raw)
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '')
    .replace(/\s+/g, '');

  if (!cleaned) return null;

  // Strip trailing operators for live preview safety
  const expr = cleaned.replace(/[+\-*/.(]+$/, '');
  if (!expr) return null;

  let pos = 0;

  function peek(): string {
    return expr[pos] ?? '';
  }

  function parseNumberWithPercent(): { value: number; isPercent: boolean } {
    let neg = false;
    while (peek() === '+' || peek() === '-') {
      if (peek() === '-') neg = !neg;
      pos++;
    }

    let val: number;
    if (peek() === '(') {
      pos++;
      val = parseAddSub();
      if (peek() === ')') pos++;
    } else {
      const start = pos;
      let hasDot = false;
      while (pos < expr.length) {
        const ch = expr[pos];
        if (ch >= '0' && ch <= '9') {
          pos++;
        } else if (ch === '.' && !hasDot) {
          hasDot = true;
          pos++;
        } else {
          break;
        }
      }
      if (pos === start) {
        throw new Error('Invalid token');
      }
      val = parseFloat(expr.slice(start, pos));
      if (!Number.isFinite(val)) throw new Error('Invalid number');
    }

    let isPercent = false;
    if (peek() === '%') {
      isPercent = true;
      pos++;
    }

    return { value: neg ? -val : val, isPercent };
  }

  function parseMulDiv(): { value: number; isPercent: boolean } {
    let left = parseNumberWithPercent();
    let leftVal = left.isPercent ? left.value / 100 : left.value;
    let onlyPercent = left.isPercent;

    while (peek() === '*' || peek() === '/') {
      const op = expr[pos++];
      const right = parseNumberWithPercent();
      onlyPercent = false;
      const rightVal = right.isPercent ? right.value / 100 : right.value;
      if (op === '*') {
        leftVal = leftVal * rightVal;
      } else {
        if (rightVal === 0) throw new Error('Divide by zero');
        leftVal = leftVal / rightVal;
      }
    }

    return { value: leftVal, isPercent: onlyPercent };
  }

  function parseAddSub(): number {
    const first = parseMulDiv();
    let acc = first.value;

    while (peek() === '+' || peek() === '-') {
      const op = expr[pos++];
      const next = parseMulDiv();
      if (next.isPercent) {
        // Smart ledger percentage: 1000 - 10% => 900, 1000 + 15% => 1150
        const delta = acc * next.value;
        acc = op === '+' ? acc + delta : acc - delta;
      } else {
        acc = op === '+' ? acc + next.value : acc - next.value;
      }
    }

    return acc;
  }

  try {
    const result = parseAddSub();
    if (pos !== expr.length || !Number.isFinite(result)) return null;
    return Math.round(result * 1e10) / 1e10;
  } catch {
    return null;
  }
}

export function exportLedgerCSV(entries: LedgerEntry[]): void {
  const header = ['তারিখ', 'ধরন', 'শিরোনাম', 'ক্যাটাগরি', 'পরিমাণ (টাকা)'];
  const rows = entries.map((e) => [
    e.date,
    e.type === 'income' ? 'আয়' : 'ব্যয়',
    `"${e.title.replace(/"/g, '""')}"`,
    getCategoryLabel(e.category),
    e.type === 'income' ? String(e.amount) : `-${e.amount}`,
  ]);
  const csvContent = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `sobuj-hisab-${todayISO()}.csv`);
}

export function exportBackupJSON(payload: unknown): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  triggerDownload(blob, `sobuj-hisab-backup-${todayISO()}.json`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
