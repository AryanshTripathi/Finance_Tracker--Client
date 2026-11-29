import { useMemo, type ReactNode } from 'react';
import { ArrowDownLeft, ArrowUpRight, Bell, ChevronLeft, ChevronRight, Filter, Inbox, Mail } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type { CategorizationStatus, Category, TransactionQuery, TransactionType } from '../api';
import {
  Amount,
  CategoryTag,
  StatusBadge,
  TypeIcon,
} from '../components/TransactionBits';
import { Card, ErrorState, PageHeader, Select, Spinner } from '../components/ui';
import { cx } from '../lib/cx';
import { useCategories, useIntegrations, useTransactionSummary, useTransactions } from '../hooks/queries';
import {
  DEFAULT_DATE_RANGE,
  currentMonthLabel,
  dateRangeOptions,
  isDateRangeKey,
  resolveRange,
} from '../lib/dateRanges';
import { formatCurrency, formatDateShort } from '../lib/format';
import {
  STATUSES,
  STATUS_META,
  TRANSACTION_TYPES,
  TRANSACTION_TYPE_META,
  displayName,
  sortCategories,
} from '../lib/transactionMeta';

const PAGE_SIZE = 25;
const UNCATEGORIZED = 'none';

/** Narrow a raw URL param to one of the allowed values, else 'all' (guards hand-edited URLs). */
function oneOf<T extends string>(raw: string | null, allowed: readonly T[]): T | 'all' {
  return raw !== null && (allowed as readonly string[]).includes(raw) ? (raw as T) : 'all';
}

function useFilters() {
  const [params, setParams] = useSearchParams();

  const rangeParam = params.get('range');
  const filters = {
    range: isDateRangeKey(rangeParam) ? rangeParam : DEFAULT_DATE_RANGE,
    type: oneOf<TransactionType>(params.get('type'), TRANSACTION_TYPES),
    status: oneOf<CategorizationStatus>(params.get('status'), STATUSES),
    category: params.get('category') ?? 'all',
    page: Math.max(0, Number(params.get('page') ?? 0) || 0),
  };

  const update = (patch: Partial<Record<'range' | 'type' | 'status' | 'category' | 'page', string | number>>) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(patch)) {
          const isDefault =
            key === 'range' ? value === DEFAULT_DATE_RANGE : key === 'page' ? value === 0 : value === 'all';
          if (isDefault) next.delete(key);
          else next.set(key, String(value));
        }
        // Any filter change resets pagination.
        if (!('page' in patch)) next.delete('page');
        return next;
      },
      { replace: true },
    );
  };

  const isFiltered =
    filters.range !== DEFAULT_DATE_RANGE || filters.type !== 'all' || filters.status !== 'all' || filters.category !== 'all';

  const reset = () => setParams(new URLSearchParams(), { replace: true });

  return { filters, update, reset, isFiltered };
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { filters, update, reset, isFiltered } = useFilters();
  const categoriesQuery = useCategories();
  const integrations = useIntegrations();

  const monthRange = useMemo(() => resolveRange('this-month'), []);
  const summary = useTransactionSummary(monthRange);

  const query: TransactionQuery = useMemo(() => {
    const range = resolveRange(filters.range);
    return {
      ...range,
      type: filters.type === 'all' ? undefined : filters.type,
      status: filters.status === 'all' ? undefined : filters.status,
      uncategorized: filters.category === UNCATEGORIZED ? true : undefined,
      categoryId: filters.category !== 'all' && filters.category !== UNCATEGORIZED ? filters.category : undefined,
      page: filters.page,
      size: PAGE_SIZE,
    };
  }, [filters.range, filters.type, filters.status, filters.category, filters.page]);

  const list = useTransactions(query);

  const categoriesById = useMemo(
    () => new Map((categoriesQuery.data ?? []).map((c) => [c.id, c])),
    [categoriesQuery.data],
  );
  const sortedCategories = useMemo(() => sortCategories(categoriesQuery.data ?? []), [categoriesQuery.data]);

  const s = summary.data;
  const netSpent = s ? Math.max(0, s.totalExpense - s.totalRefund) : 0;
  const currency = s?.currency ?? 'INR';
  const monthLabel = currentMonthLabel();

  const page = list.data;
  const isBrandNew =
    page && page.totalItems === 0 && !isFiltered && integrations.data && !integrations.data.gmail.linked;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeader title="Transactions" subtitle="Automatically parsed from Gmail and categorized via Telegram" />

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Spent this month"
          icon={<ArrowUpRight className="h-4 w-4" />}
          iconClass="bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400"
          loading={summary.isPending}
          value={formatCurrency(netSpent, currency)}
          footnote={s && s.totalRefund > 0 ? `${monthLabel} · net of ${formatCurrency(s.totalRefund, currency)} refunds` : monthLabel}
        />
        <SummaryCard
          label="Income this month"
          icon={<ArrowDownLeft className="h-4 w-4" />}
          iconClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400"
          loading={summary.isPending}
          value={formatCurrency(s?.totalIncome ?? 0, currency)}
          footnote={monthLabel}
        />
        <UncategorizedCard
          count={s?.uncategorizedCount ?? 0}
          loading={summary.isPending}
          onClick={() => update({ category: UNCATEGORIZED, range: 'all' })}
        />
      </div>

      {/* Filters */}
      <Card className="flex flex-wrap items-center gap-3 p-4">
        <div className="mr-1 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Filter className="h-3.5 w-3.5" />
          <span>Filters:</span>
        </div>

        <Select aria-label="Category" value={filters.category} onChange={(e) => update({ category: e.target.value })}>
          <option value="all">All categories</option>
          <option value={UNCATEGORIZED}>Uncategorized only</option>
          <CategoryOptgroup label="Expense categories" categories={sortedCategories.filter((c) => c.type === 'EXPENSE')} />
          <CategoryOptgroup label="Income categories" categories={sortedCategories.filter((c) => c.type === 'INCOME')} />
        </Select>

        <Select aria-label="Type" value={filters.type} onChange={(e) => update({ type: e.target.value })}>
          <option value="all">All types</option>
          {TRANSACTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {TRANSACTION_TYPE_META[t].label}
            </option>
          ))}
        </Select>

        <Select aria-label="Status" value={filters.status} onChange={(e) => update({ status: e.target.value })}>
          <option value="all">All statuses</option>
          {STATUSES.map((st) => (
            <option key={st} value={st}>
              {STATUS_META[st].label}
            </option>
          ))}
        </Select>

        <Select aria-label="Date range" value={filters.range} onChange={(e) => update({ range: e.target.value })}>
          {dateRangeOptions().map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>

        {isFiltered && (
          <button
            type="button"
            onClick={reset}
            className="ml-auto text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Reset filters
          </button>
        )}
      </Card>

      {/* Table / states */}
      {list.isPending ? (
        <Card>
          <Spinner label="Loading transactions…" />
        </Card>
      ) : list.isError ? (
        <ErrorState message={list.error.message} onRetry={() => void list.refetch()} />
      ) : isBrandNew ? (
        <Card className="p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Inbox className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">No transactions tracked yet</h2>
          <p className="mx-auto mt-1.5 mb-6 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Connect Gmail to parse bank alert emails automatically, and link Telegram to categorize them with one tap.
          </p>
          <Link
            to="/integrations"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            <Mail className="h-4 w-4" />
            Connect Gmail &amp; Telegram
          </Link>
        </Card>
      ) : page && page.items.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {isFiltered ? 'No transactions match your filters.' : 'No transactions this month yet.'}
          </p>
          {isFiltered ? (
            <button
              type="button"
              onClick={reset}
              className="mt-3 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Clear all filters
            </button>
          ) : (
            <button
              type="button"
              onClick={() => update({ range: 'all' })}
              className="mt-3 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Show all time
            </button>
          )}
        </Card>
      ) : page ? (
        <Card className={cx('overflow-hidden transition-opacity', list.isPlaceholderData && 'opacity-60')}>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
                  <th className="px-4 py-3.5 sm:px-6">Merchant / description</th>
                  <th className="hidden px-4 py-3.5 md:table-cell">Date</th>
                  <th className="hidden px-4 py-3.5 md:table-cell">Category</th>
                  <th className="hidden px-4 py-3.5 lg:table-cell">Bot status</th>
                  <th className="px-4 py-3.5 text-right sm:px-6">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800/80">
                {page.items.map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => navigate(`/transactions/${tx.id}`)}
                    className="group cursor-pointer transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <TypeIcon type={tx.type} />
                        <div className="min-w-0">
                          <Link
                            to={`/transactions/${tx.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="font-medium text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400"
                          >
                            {displayName(tx)}
                          </Link>
                          {tx.description && tx.counterParty && (
                            <div className="hidden max-w-xs truncate text-xs text-slate-400 md:block">{tx.description}</div>
                          )}
                          {/* Compact meta line for narrow screens, where the side columns are hidden. */}
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400 md:hidden">
                            <span>{formatDateShort(tx.transactionDate)}</span>
                            <span aria-hidden>·</span>
                            <span>
                              {(tx.categoryId && categoriesById.get(tx.categoryId)?.name) || 'Uncategorized'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-4 whitespace-nowrap text-slate-600 md:table-cell dark:text-slate-300">
                      {formatDateShort(tx.transactionDate)}
                    </td>
                    <td className="hidden px-4 py-4 md:table-cell">
                      <CategoryTag category={tx.categoryId ? categoriesById.get(tx.categoryId) : undefined} />
                    </td>
                    <td className="hidden px-4 py-4 lg:table-cell">
                      <StatusBadge status={tx.categorizationStatus} />
                    </td>
                    <td className="px-4 py-4 text-right whitespace-nowrap sm:px-6">
                      <Amount tx={tx} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {page.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500 sm:px-6 dark:border-slate-800 dark:text-slate-400">
              <span>
                {page.page * page.size + 1}–{page.page * page.size + page.items.length} of {page.totalItems}
              </span>
              <div className="flex items-center gap-1">
                <PagerButton
                  label="Previous page"
                  disabled={page.page === 0}
                  onClick={() => update({ page: page.page - 1 })}
                >
                  <ChevronLeft className="h-4 w-4" />
                </PagerButton>
                <span className="px-2">
                  Page {page.page + 1} of {page.totalPages}
                </span>
                <PagerButton
                  label="Next page"
                  disabled={page.page + 1 >= page.totalPages}
                  onClick={() => update({ page: page.page + 1 })}
                >
                  <ChevronRight className="h-4 w-4" />
                </PagerButton>
              </div>
            </div>
          )}
        </Card>
      ) : null}
    </div>
  );
}

function CategoryOptgroup({ label, categories }: { label: string; categories: Category[] }) {
  if (categories.length === 0) return null;
  return (
    <optgroup label={label}>
      {categories.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </optgroup>
  );
}

function SummaryCard(props: {
  label: string;
  icon: ReactNode;
  iconClass: string;
  value: string;
  footnote: string;
  loading: boolean;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium tracking-wider text-slate-500 uppercase dark:text-slate-400">{props.label}</span>
        <div className={cx('flex h-8 w-8 items-center justify-center rounded-lg', props.iconClass)}>{props.icon}</div>
      </div>
      <div className="mt-3 text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
        {props.loading ? <span className="inline-block h-7 w-28 animate-pulse rounded-md bg-slate-100 dark:bg-slate-800" /> : props.value}
      </div>
      <p className="mt-1 text-xs text-slate-400">{props.footnote}</p>
    </Card>
  );
}

function UncategorizedCard({ count, loading, onClick }: { count: number; loading: boolean; onClick: () => void }) {
  const actionable = count > 0;
  return (
    <button
      type="button"
      disabled={!actionable}
      onClick={onClick}
      className={cx(
        'rounded-2xl border bg-white p-5 text-left shadow-2xs transition-all dark:bg-slate-900',
        actionable
          ? 'cursor-pointer border-amber-200 hover:border-amber-300 dark:border-amber-800/60'
          : 'cursor-default border-slate-200 dark:border-slate-800',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium tracking-wider text-slate-500 uppercase dark:text-slate-400">
          Needs categorization
        </span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
          <Bell className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        {loading ? (
          <span className="inline-block h-7 w-12 animate-pulse rounded-md bg-slate-100 dark:bg-slate-800" />
        ) : (
          <>
            <span className="text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">{count}</span>
            <span className="text-sm text-slate-500 dark:text-slate-400">{count === 1 ? 'transaction' : 'transactions'}</span>
          </>
        )}
      </div>
      <p className={cx('mt-1 text-xs', actionable ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400')}>
        {actionable ? 'Reply on Telegram or click to filter →' : 'All caught up!'}
      </p>
    </button>
  );
}

function PagerButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="rounded-lg p-1.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-slate-800"
    >
      {children}
    </button>
  );
}
