import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, CheckCircle2, Clock, Send, Sparkles, Tag, Undo2 } from 'lucide-react';
import type { CategorizationStatus, Category, Transaction, TransactionType } from '../api';
import { formatCurrency } from '../lib/format';
import { STATUS_META, TRANSACTION_TYPE_META, toneClasses } from '../lib/transactionMeta';
import { cx } from '../lib/cx';

const statusStyles: Record<CategorizationStatus, string> = {
  CATEGORIZED:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  AUTO_CATEGORIZED:
    'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/60',
  NOTIFIED: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  UNCATEGORIZED: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

const statusIcons: Record<CategorizationStatus, typeof Clock> = {
  CATEGORIZED: CheckCircle2,
  AUTO_CATEGORIZED: Sparkles,
  NOTIFIED: Send,
  UNCATEGORIZED: Clock,
};

export function StatusBadge({ status }: { status: CategorizationStatus }) {
  const Icon = statusIcons[status];
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        statusStyles[status],
      )}
    >
      <Icon className="h-3 w-3" />
      {STATUS_META[status].label}
    </span>
  );
}

const typeIcons: Record<TransactionType, typeof Clock> = {
  EXPENSE: ArrowUpRight,
  INCOME: ArrowDownLeft,
  REFUND: Undo2,
  TRANSFER: ArrowLeftRight,
};

export function TypeIcon({ type, size = 'md' }: { type: TransactionType; size?: 'md' | 'lg' }) {
  const Icon = typeIcons[type];
  const tone = toneClasses[TRANSACTION_TYPE_META[type].tone];
  return (
    <div
      className={cx(
        'flex shrink-0 items-center justify-center rounded-xl',
        size === 'lg' ? 'h-11 w-11' : 'h-9 w-9',
        tone.chip,
      )}
      title={TRANSACTION_TYPE_META[type].label}
    >
      <Icon className={size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'} />
    </div>
  );
}

export function TypePill({ type }: { type: TransactionType }) {
  const meta = TRANSACTION_TYPE_META[type];
  return (
    <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', toneClasses[meta.tone].pill)}>
      {meta.label}
    </span>
  );
}

export function Amount({ tx, className }: { tx: Pick<Transaction, 'amount' | 'currency' | 'type'>; className?: string }) {
  const meta = TRANSACTION_TYPE_META[tx.type];
  return (
    <span className={cx('font-semibold tabular-nums', toneClasses[meta.tone].text, className)}>
      {meta.sign}
      {formatCurrency(tx.amount, tx.currency)}
    </span>
  );
}

export function CategoryTag({ category }: { category: Category | undefined }) {
  if (!category) {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200/80 bg-amber-50 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300">
        Uncategorized
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-700 dark:bg-slate-800 dark:text-slate-200">
      <Tag className="h-3 w-3 text-slate-400" />
      {category.name}
    </span>
  );
}
