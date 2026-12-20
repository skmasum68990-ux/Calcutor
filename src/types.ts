export type AppTab = 'calculator' | 'ledger' | 'history' | 'download';

export type LedgerType = 'income' | 'expense';

export type DigitMode = 'bn' | 'en';

export type ThemeMode = 'light' | 'dark';

export type CategoryId =
  | 'bazar'
  | 'bill'
  | 'transport'
  | 'food'
  | 'business'
  | 'salary'
  | 'gift'
  | 'other';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  types: LedgerType[];
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'bazar', label: 'বাজার', types: ['expense'] },
  { id: 'food', label: 'খাবার', types: ['expense'] },
  { id: 'bill', label: 'বিল ও ভাড়া', types: ['expense'] },
  { id: 'transport', label: 'যাতায়াত', types: ['expense'] },
  { id: 'salary', label: 'বেতন', types: ['income'] },
  { id: 'business', label: 'ব্যবসা', types: ['income', 'expense'] },
  { id: 'gift', label: 'উপহার / জমা', types: ['income'] },
  { id: 'other', label: 'অন্যান্য', types: ['income', 'expense'] },
];

export interface CalcRecord {
  id: string;
  expression: string;
  result: string;
  numericValue: number;
  createdAt: string;
  note?: string;
}

export interface LedgerEntry {
  id: string;
  type: LedgerType;
  amount: number;
  title: string;
  category: CategoryId;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface AppSettings {
  digitMode: DigitMode;
  theme: ThemeMode;
  currencySymbol: string;
}
