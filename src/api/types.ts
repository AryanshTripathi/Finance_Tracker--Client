// Wire types. These mirror the JSON the Spring Boot backend sends/accepts.
// Keep them in sync with the endpoint list in README.md.

export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'REFUND';
export type CategorizationStatus = 'UNCATEGORIZED' | 'NOTIFIED' | 'CATEGORIZED' | 'AUTO_CATEGORIZED';
export type CategoryType = 'INCOME' | 'EXPENSE';

// ---- Auth / user ----
export interface LoginRequest {
  email: string;
  password: string;
}
export interface LoginResponse {
  authToken: string;
}
export interface RegisterRequest {
  displayName: string;
  email: string;
  plainPassword: string;
}
export interface RegisterResponse {
  message: string;
  email: string;
  displayName: string;
}
export interface Me {
  id: string;
  email: string;
  displayName: string;
}
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// ---- Transactions ----
export interface Transaction {
  id: string;
  amount: number;
  currency: string;
  /** Calendar date, "YYYY-MM-DD". Always present. */
  transactionDate: string;
  /** ISO-8601 with offset, e.g. "2026-11-29T21:14:00+05:30". Null for date-only entries. */
  transactionTimestamp: string | null;
  /** Merchant / payee / payer as parsed. */
  counterParty: string | null;
  /** Raw narration from the bank alert, or a user note for manual entries. */
  description: string | null;
  type: TransactionType;
  categorizationStatus: CategorizationStatus;
  categoryId: string | null;
  /** "GMAIL" | "MANUAL" (free-form on the backend, so typed loosely). */
  source: string;
  createdAt: string;
}

export interface TransactionQuery {
  /** Inclusive, "YYYY-MM-DD". */
  from?: string;
  /** Inclusive, "YYYY-MM-DD". */
  to?: string;
  type?: TransactionType;
  status?: CategorizationStatus;
  categoryId?: string;
  /** When true, only transactions with no category. Mutually exclusive with categoryId. */
  uncategorized?: boolean;
  /** 0-based. */
  page?: number;
  size?: number;
}

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface TransactionSummary {
  /** Currency the totals are in (the user's transactions are assumed single-currency). */
  currency: string;
  totalExpense: number;
  totalIncome: number;
  totalRefund: number;
  /** All-time count of transactions with no category — NOT limited to from/to. */
  uncategorizedCount: number;
}

// ---- Categories ----
export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  /** Shared system category (owner_user_id IS NULL). Cannot be renamed/deleted. */
  isDefault: boolean;
}
export interface CreateCategoryRequest {
  name: string;
  type: CategoryType;
}

// ---- Integrations ----
export interface IntegrationStatus {
  telegram: {
    linked: boolean;
    /** Telegram @username if the backend captured it during linking. */
    username: string | null;
  };
  gmail: {
    linked: boolean;
    /** Address of the linked inbox, if known. */
    email: string | null;
    /** ISO instant of the last successful poll (gmail_sync_state.updated_at). */
    lastSyncedAt: string | null;
  };
}

/**
 * Body of POST /gmail/fetch: re-scan the inbox between two instants (Gmail `after:`/`before:`, so `to` is exclusive).
 * snake_case on `send_telegram_message` matches the backend's @JsonProperty.
 */
export interface GmailFetchRequest {
  from: string;
  to: string;
  send_telegram_message: boolean;
}
export interface GmailLinkInitResponse {
  authorizationUrl: string;
}

/** Body of every non-2xx response, from GlobalExceptionHandler. */
export interface ErrorResponse {
  errorMessage: string;
}
