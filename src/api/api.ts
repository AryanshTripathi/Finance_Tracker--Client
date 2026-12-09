import { request } from './http';
import type {
  Category,
  ChangePasswordRequest,
  CreateCategoryRequest,
  GmailFetchRequest,
  GmailLinkInitResponse,
  IntegrationStatus,
  LoginRequest,
  LoginResponse,
  Me,
  Page,
  RegisterRequest,
  RegisterResponse,
  Transaction,
  TransactionQuery,
  TransactionSummary,
} from './types';

/** Everything the UI needs from the backend. Implemented by the real HTTP client and the mock. */
export interface Api {
  login(body: LoginRequest): Promise<LoginResponse>;
  register(body: RegisterRequest): Promise<RegisterResponse>;
  getMe(): Promise<Me>;
  changePassword(body: ChangePasswordRequest): Promise<void>;

  listTransactions(query: TransactionQuery): Promise<Page<Transaction>>;
  getTransactionSummary(range: { from?: string; to?: string }): Promise<TransactionSummary>;
  getTransaction(id: string): Promise<Transaction>;
  setTransactionCategory(id: string, categoryId: string): Promise<Transaction>;

  listCategories(): Promise<Category[]>;
  createCategory(body: CreateCategoryRequest): Promise<Category>;
  renameCategory(id: string, name: string): Promise<Category>;
  deleteCategory(id: string): Promise<void>;

  getIntegrations(): Promise<IntegrationStatus>;
  linkTelegram(code: string): Promise<void>;
  unlinkTelegram(): Promise<void>;
  startGmailLink(): Promise<GmailLinkInitResponse>;
  disconnectGmail(): Promise<void>;
  syncGmail(): Promise<void>;
  /** Synchronous on the server: resolves only after every mail in the range is processed (can take minutes). */
  fetchGmailRange(body: GmailFetchRequest): Promise<void>;
}

export const httpApi: Api = {
  login: (body) => request('POST', '/auth/login', { body, anonymous: true }),
  register: (body) => request('POST', '/auth/register', { body, anonymous: true }),
  getMe: () => request('GET', '/me'),
  changePassword: (body) => request('PUT', '/me/password', { body }),

  listTransactions: (query) => request('GET', '/transactions', { query: { ...query } }),
  getTransactionSummary: (range) => request('GET', '/transactions/summary', { query: range }),
  getTransaction: (id) => request('GET', `/transactions/${encodeURIComponent(id)}`),
  setTransactionCategory: (id, categoryId) =>
    request('PATCH', `/transactions/${encodeURIComponent(id)}`, { body: { categoryId } }),

  listCategories: () => request('GET', '/categories'),
  createCategory: (body) => request('POST', '/categories', { body }),
  renameCategory: (id, name) => request('PATCH', `/categories/${encodeURIComponent(id)}`, { body: { name } }),
  deleteCategory: (id) => request('DELETE', `/categories/${encodeURIComponent(id)}`),

  getIntegrations: () => request('GET', '/integrations'),
  linkTelegram: (code) => request('POST', '/telegram/link', { body: { code } }),
  unlinkTelegram: () => request('DELETE', '/telegram/link'),
  startGmailLink: () => request('POST', '/gmail/link/init'),
  disconnectGmail: () => request('DELETE', '/gmail/link'),
  syncGmail: () => request('POST', '/gmail/sync'),
  fetchGmailRange: (body) => request('POST', '/gmail/fetch', { body }),
};
