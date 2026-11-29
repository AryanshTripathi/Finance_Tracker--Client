import type { CategorizationStatus, Category, CategoryType, Transaction, TransactionType } from '../api';

interface TypeMeta {
  label: string;
  /** Sign shown before the amount. Transfers are neither in nor out of "your money". */
  sign: '-' | '+' | '';
  tone: 'out' | 'in' | 'neutral';
}

export const TRANSACTION_TYPE_META: Record<TransactionType, TypeMeta> = {
  EXPENSE: { label: 'Expense', sign: '-', tone: 'out' },
  INCOME: { label: 'Income', sign: '+', tone: 'in' },
  REFUND: { label: 'Refund', sign: '+', tone: 'in' },
  TRANSFER: { label: 'Transfer', sign: '', tone: 'neutral' },
};

export const TRANSACTION_TYPES: TransactionType[] = ['EXPENSE', 'INCOME', 'REFUND', 'TRANSFER'];

export const STATUS_META: Record<CategorizationStatus, { label: string }> = {
  UNCATEGORIZED: { label: 'Pending' },
  NOTIFIED: { label: 'Notified' },
  CATEGORIZED: { label: 'Categorized' },
  AUTO_CATEGORIZED: { label: 'Auto-categorized' },
};

export const STATUSES: CategorizationStatus[] = ['UNCATEGORIZED', 'NOTIFIED', 'CATEGORIZED', 'AUTO_CATEGORIZED'];

/**
 * Which category types make sense for a transaction type.
 * A refund reverses an expense, so it belongs in an expense category.
 * A transfer could be either, so we offer both.
 */
export function categoryTypesFor(type: TransactionType): CategoryType[] {
  switch (type) {
    case 'EXPENSE':
    case 'REFUND':
      return ['EXPENSE'];
    case 'INCOME':
      return ['INCOME'];
    case 'TRANSFER':
      return ['EXPENSE', 'INCOME'];
  }
}

export function sortCategories(categories: Category[]): Category[] {
  return [...categories].sort((a, b) => {
    if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

export const toneClasses = {
  out: {
    text: 'text-rose-600 dark:text-rose-400',
    chip: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400',
    pill: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  },
  in: {
    text: 'text-emerald-600 dark:text-emerald-400',
    chip: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
    pill: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  neutral: {
    text: 'text-slate-700 dark:text-slate-300',
    chip: 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-400',
    pill: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  },
} as const;

/** Best display name for a transaction when the parser couldn't find a counterparty. */
export function displayName(tx: Pick<Transaction, 'counterParty' | 'description' | 'type'>): string {
  return tx.counterParty?.trim() || tx.description?.trim() || TRANSACTION_TYPE_META[tx.type].label;
}
