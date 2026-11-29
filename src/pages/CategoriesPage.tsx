import { useMemo, useState, type FormEvent } from 'react';
import { Check, Edit2, Plus, Trash2, X } from 'lucide-react';
import type { Category, CategoryType } from '../api';
import { useToast } from '../components/Toast';
import { Button, Card, ErrorState, PageHeader, Spinner, TextInput } from '../components/ui';
import { cx } from '../lib/cx';
import { useCategories, useCreateCategory, useDeleteCategory, useRenameCategory } from '../hooks/queries';
import { sortCategories } from '../lib/transactionMeta';

export function CategoriesPage() {
  const toast = useToast();
  const categoriesQuery = useCategories();
  const createCategory = useCreateCategory();

  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>('EXPENSE');

  const sorted = useMemo(() => sortCategories(categoriesQuery.data ?? []), [categoriesQuery.data]);

  const onCreate = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    createCategory.mutate(
      { name: trimmed, type },
      {
        onSuccess: (c) => {
          setName('');
          toast(`Created "${c.name}"`);
        },
        onError: (err) => toast(err.message, 'error'),
      },
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeader
        title="Categories"
        subtitle="Shared defaults plus your own categories, created here or on the fly from a transaction"
      />

      <form onSubmit={onCreate}>
        <Card className="flex flex-col items-stretch gap-3 p-5 sm:flex-row sm:items-center">
          <TextInput
            aria-label="New category name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={255}
            placeholder="New category name (e.g. Pet care, Side hustle)…"
            className="flex-1 bg-slate-50"
          />
          <select
            aria-label="Category type"
            value={type}
            onChange={(e) => setType(e.target.value as CategoryType)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </select>
          <Button type="submit" loading={createCategory.isPending} icon={<Plus className="h-4 w-4" />}>
            Add category
          </Button>
        </Card>
      </form>

      {categoriesQuery.isPending ? (
        <Card>
          <Spinner label="Loading categories…" />
        </Card>
      ) : categoriesQuery.isError ? (
        <ErrorState message={categoriesQuery.error.message} onRetry={() => void categoriesQuery.refetch()} />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <CategoryGroup
            title="Expense categories"
            items={sorted.filter((c) => c.type === 'EXPENSE')}
            badgeClass="bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
          />
          <CategoryGroup
            title="Income categories"
            items={sorted.filter((c) => c.type === 'INCOME')}
            badgeClass="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
          />
        </div>
      )}
    </div>
  );
}

function CategoryGroup({ title, items, badgeClass }: { title: string; items: Category[]; badgeClass: string }) {
  return (
    <Card className="self-start overflow-hidden">
      <div className="flex items-center gap-2.5 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h2>
        <span className={cx('rounded-full px-2 py-0.5 text-xs font-medium', badgeClass)}>{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="px-6 py-5 text-sm text-slate-400">None yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {items.map((cat) => (
            <CategoryRow key={cat.id} category={cat} />
          ))}
        </ul>
      )}
    </Card>
  );
}

function CategoryRow({ category }: { category: Category }) {
  const toast = useToast();
  const rename = useRenameCategory();
  const remove = useDeleteCategory();
  const [mode, setMode] = useState<'view' | 'edit' | 'confirm-delete'>('view');
  const [draft, setDraft] = useState(category.name);

  const saveRename = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || trimmed === category.name) {
      setMode('view');
      return;
    }
    rename.mutate(
      { id: category.id, name: trimmed },
      {
        onSuccess: () => {
          setMode('view');
          toast('Category renamed');
        },
        onError: (err) => toast(err.message, 'error'),
      },
    );
  };

  const confirmDelete = () => {
    remove.mutate(category.id, {
      onSuccess: () => toast(`Deleted "${category.name}" — its transactions are now uncategorized`),
      onError: (err) => {
        setMode('view');
        toast(err.message, 'error');
      },
    });
  };

  const iconBtn =
    'rounded-lg p-2 text-slate-400 transition-colors disabled:opacity-50';

  return (
    <li className="flex min-h-[3.5rem] items-center justify-between gap-4 px-6 py-2.5 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
      {mode === 'edit' ? (
        <form onSubmit={saveRename} className="flex max-w-md flex-1 items-center gap-2">
          <input
            aria-label="Category name"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setMode('view')}
            maxLength={255}
            autoFocus
            className="flex-1 rounded-lg border border-indigo-400 bg-white px-3 py-1.5 text-sm text-slate-900 focus:outline-none dark:bg-slate-950 dark:text-white"
          />
          <button type="submit" disabled={rename.isPending} className="rounded-lg bg-indigo-600 p-1.5 text-white hover:bg-indigo-700" title="Save" aria-label="Save">
            <Check className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMode('view')}
            className="rounded-lg bg-slate-100 p-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            title="Cancel"
            aria-label="Cancel"
          >
            <X className="h-4 w-4" />
          </button>
        </form>
      ) : (
        <>
          <div className="flex min-w-0 items-center gap-3">
            <span className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">{category.name}</span>
            {category.isDefault ? (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                Default
              </span>
            ) : (
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                Custom
              </span>
            )}
          </div>

          {category.isDefault ? (
            <span className="text-xs text-slate-400 italic">System</span>
          ) : mode === 'confirm-delete' ? (
            <div className="flex shrink-0 items-center gap-1.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Delete?</span>
              <Button variant="danger-outline" size="sm" loading={remove.isPending} onClick={confirmDelete} className="rounded-lg px-2.5 py-1">
                Delete
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setMode('view')} className="rounded-lg px-2.5 py-1">
                Keep
              </Button>
            </div>
          ) : (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setDraft(category.name);
                  setMode('edit');
                }}
                className={cx(iconBtn, 'hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/50')}
                title="Rename category"
                aria-label={`Rename ${category.name}`}
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMode('confirm-delete')}
                className={cx(iconBtn, 'hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50')}
                title="Delete category"
                aria-label={`Delete ${category.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </li>
  );
}
