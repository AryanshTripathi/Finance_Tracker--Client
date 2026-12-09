import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type Category, type GmailFetchRequest, type CreateCategoryRequest, type Transaction, type TransactionQuery } from '../api';

export const queryKeys = {
  me: ['me'] as const,
  categories: ['categories'] as const,
  integrations: ['integrations'] as const,
  transactions: ['transactions'] as const,
  transactionList: (q: TransactionQuery) => ['transactions', 'list', q] as const,
  transactionSummary: (range: { from?: string; to?: string }) => ['transactions', 'summary', range] as const,
  transaction: (id: string) => ['transactions', 'detail', id] as const,
};

// ---------- Reads ----------

export const useMe = () => useQuery({ queryKey: queryKeys.me, queryFn: api.getMe, staleTime: 5 * 60_000 });

export const useCategories = () =>
  useQuery({ queryKey: queryKeys.categories, queryFn: api.listCategories, staleTime: 60_000 });

export const useIntegrations = () => useQuery({ queryKey: queryKeys.integrations, queryFn: api.getIntegrations });

export const useTransactions = (q: TransactionQuery) =>
  useQuery({
    queryKey: queryKeys.transactionList(q),
    queryFn: () => api.listTransactions(q),
    placeholderData: keepPreviousData,
  });

export const useTransactionSummary = (range: { from?: string; to?: string }) =>
  useQuery({ queryKey: queryKeys.transactionSummary(range), queryFn: () => api.getTransactionSummary(range) });

export const useTransaction = (id: string) =>
  useQuery({ queryKey: queryKeys.transaction(id), queryFn: () => api.getTransaction(id) });

// ---------- Writes ----------

export function useSetTransactionCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, categoryId }: { id: string; categoryId: string }) => api.setTransactionCategory(id, categoryId),
    onSuccess: (tx: Transaction) => {
      qc.setQueryData(queryKeys.transaction(tx.id), tx);
      void qc.invalidateQueries({ queryKey: queryKeys.transactions });
    },
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCategoryRequest) => api.createCategory(body),
    onSuccess: (created: Category) => {
      qc.setQueryData<Category[]>(queryKeys.categories, (prev) => (prev ? [...prev, created] : prev));
    },
  });
}

export function useRenameCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => api.renameCategory(id, name),
    onSuccess: (updated: Category) => {
      qc.setQueryData<Category[]>(queryKeys.categories, (prev) =>
        prev?.map((c) => (c.id === updated.id ? updated : c)),
      );
    },
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteCategory(id),
    onSuccess: (_void, id) => {
      qc.setQueryData<Category[]>(queryKeys.categories, (prev) => prev?.filter((c) => c.id !== id));
      // Transactions that used it are now uncategorized.
      void qc.invalidateQueries({ queryKey: queryKeys.transactions });
    },
  });
}

function useIntegrationMutation<TArgs>(fn: (args: TArgs) => Promise<unknown>, alsoInvalidateTransactions = false) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.integrations });
      if (alsoInvalidateTransactions) void qc.invalidateQueries({ queryKey: queryKeys.transactions });
    },
  });
}

export const useLinkTelegram = () => useIntegrationMutation((code: string) => api.linkTelegram(code));
export const useUnlinkTelegram = () => useIntegrationMutation(() => api.unlinkTelegram());
export const useDisconnectGmail = () => useIntegrationMutation(() => api.disconnectGmail());
export const useSyncGmail = () => useIntegrationMutation(() => api.syncGmail(), true);
export const useFetchGmailRange = () =>
  useIntegrationMutation((body: GmailFetchRequest) => api.fetchGmailRange(body), true);

export const useStartGmailLink = () => useMutation({ mutationFn: () => api.startGmailLink() });

export const useChangePassword = () =>
  useMutation({
    mutationFn: (body: { currentPassword: string; newPassword: string }) => api.changePassword(body),
  });
