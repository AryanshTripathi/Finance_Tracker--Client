import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Check, ChevronLeft, Edit2, Mail, Plus, Tag } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ApiError, type Category, type CategoryType, type Transaction } from '../api';
import { useToast } from '../components/Toast';
import { Amount, StatusBadge, TypePill } from '../components/TransactionBits';
import { Button, Card, ErrorState, Select, Spinner } from '../components/ui';
import { cx } from '../lib/cx';
import { useCategories, useCreateCategory, useSetTransactionCategory, useTransaction } from '../hooks/queries';
import { formatDateTimeFull } from '../lib/format';
import { categoryTypesFor, displayName, sortCategories } from '../lib/transactionMeta';

export function TransactionDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const txQuery = useTransaction(id);
  const categoriesQuery = useCategories();

  // Go back to the dashboard with its filters intact when we came from there.
  const goBack = () => {
    if (location.key !== 'default') navigate(-1);
    else navigate('/');
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={goBack}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to transactions
      </button>

      {txQuery.isPending ? (
        <Card>
          <Spinner />
        </Card>
      ) : txQuery.isError ? (
        txQuery.error instanceof ApiError && txQuery.error.status === 404 ? (
          <Card className="p-10 text-center">
            <p className="text-sm text-slate-500">Transaction not found.</p>
            <Link to="/" className="mt-4 inline-block text-sm font-medium text-indigo-600 dark:text-indigo-400">
              Back to dashboard
            </Link>
          </Card>
        ) : (
          <ErrorState message={txQuery.error.message} onRetry={() => void txQuery.refetch()} />
        )
      ) : (
        <TransactionDetail tx={txQuery.data} categories={categoriesQuery.data ?? []} />
      )}
    </div>
  );
}

function TransactionDetail({ tx, categories }: { tx: Transaction; categories: Category[] }) {
  const toast = useToast();
  const setCategory = useSetTransactionCategory();
  const allowedTypes = categoryTypesFor(tx.type);
  const currentCategory = categories.find((c) => c.id === tx.categoryId);

  const matching = useMemo(() => {
    const types = categoryTypesFor(tx.type);
    return sortCategories(categories.filter((c) => types.includes(c.type)));
  }, [categories, tx.type]);

  const assign = (category: Category) => {
    setCategory.mutate(
      { id: tx.id, categoryId: category.id },
      {
        onSuccess: () => toast(`Categorized as ${category.name}`),
        onError: (err) => toast(err.message, 'error'),
      },
    );
  };

  const hasTime = tx.transactionTimestamp !== null;
  const isGmail = tx.source.toUpperCase() === 'GMAIL';

  return (
    <Card className="overflow-hidden">
      {/* Hero */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:p-8 dark:border-slate-800">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2.5">
            <TypePill type={tx.type} />
            <StatusBadge status={tx.categorizationStatus} />
          </div>
          <h1 className="text-xl font-semibold break-words text-slate-900 sm:text-2xl dark:text-white">{displayName(tx)}</h1>
          <p className="mt-1 text-xs text-slate-400">
            {formatDateTimeFull(tx.transactionTimestamp ?? tx.transactionDate, hasTime)}
          </p>
        </div>
        <div className="sm:text-right">
          <Amount tx={tx} className="text-3xl font-bold tracking-tight" />
          <span className="block text-xs font-medium text-slate-400 uppercase">{tx.currency}</span>
        </div>
      </div>

      <div className="space-y-5 p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <InfoTile label="Source">
            {isGmail ? (
              <>
                <Mail className="h-4 w-4 text-indigo-500" />
                <span>Gmail alert parser</span>
              </>
            ) : (
              <>
                <Edit2 className="h-4 w-4 text-slate-500" />
                <span>Manual entry</span>
              </>
            )}
          </InfoTile>
          <InfoTile label="Current category">
            {currentCategory ? (
              <span className="inline-flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                <Tag className="h-4 w-4" />
                {currentCategory.name}
              </span>
            ) : (
              <span className="text-amber-600 dark:text-amber-400">Uncategorized</span>
            )}
          </InfoTile>
        </div>

        {tx.description && (
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-500 dark:text-slate-400">
              {isGmail ? 'Raw statement / email description' : 'Note'}
            </span>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 font-mono text-xs break-all text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              {tx.description}
            </div>
          </div>
        )}

        {/* Category assignment */}
        <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {currentCategory ? 'Change category' : 'Assign category'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {currentCategory
              ? 'Re-categorize here — the Telegram bot blocks changes once a category is set.'
              : 'Pick a category to classify this transaction.'}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {matching.map((cat) => {
              const selected = cat.id === tx.categoryId;
              const pending = setCategory.isPending && setCategory.variables?.categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  disabled={selected || setCategory.isPending}
                  onClick={() => assign(cat)}
                  className={cx(
                    'inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all',
                    selected
                      ? 'cursor-default border-indigo-600 bg-indigo-600 text-white shadow-2xs'
                      : 'cursor-pointer border-slate-200 bg-white text-slate-700 hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-wait disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300',
                    pending && 'animate-pulse',
                  )}
                >
                  {selected ? <Check className="h-3.5 w-3.5" /> : <Tag className="h-3.5 w-3.5" />}
                  {cat.name}
                  {allowedTypes.length > 1 && (
                    <span className="text-[10px] opacity-60">{cat.type === 'INCOME' ? 'in' : 'out'}</span>
                  )}
                </button>
              );
            })}
          </div>

          <InlineCreateCategory allowedTypes={allowedTypes} onCreated={assign} />
        </div>
      </div>
    </Card>
  );
}

function InfoTile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800/80 dark:bg-slate-950/50">
      <span className="mb-1 block text-xs text-slate-400">{label}</span>
      <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">{children}</div>
    </div>
  );
}

function InlineCreateCategory({
  allowedTypes,
  onCreated,
}: {
  allowedTypes: CategoryType[];
  onCreated: (c: Category) => void;
}) {
  const toast = useToast();
  const createCategory = useCreateCategory();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>(allowedTypes[0] ?? 'EXPENSE');

  const close = () => {
    setOpen(false);
    setName('');
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    createCategory.mutate(
      { name: trimmed, type },
      {
        onSuccess: (created) => {
          close();
          onCreated(created);
        },
        onError: (err) => toast(err.message, 'error'),
      },
    );
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-400 dark:hover:text-indigo-400"
      >
        <Plus className="h-3.5 w-3.5" />
        New category
      </button>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-3 flex flex-col items-stretch gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-950"
    >
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={`New ${type.toLowerCase()} category name…`}
        aria-label="New category name"
        maxLength={255}
        autoFocus
        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
      />
      {allowedTypes.length > 1 && (
        <Select aria-label="Category type" value={type} onChange={(e) => setType(e.target.value as CategoryType)}>
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
        </Select>
      )}
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" loading={createCategory.isPending} className="flex-1 rounded-lg px-3 py-1.5 sm:flex-none">
          Create &amp; assign
        </Button>
        <Button variant="secondary" size="sm" onClick={close} className="rounded-lg px-2.5 py-1.5">
          Cancel
        </Button>
      </div>
    </form>
  );
}
