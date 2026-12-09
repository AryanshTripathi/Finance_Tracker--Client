// In-browser fake backend for `npm run dev:mock`. Lets the UI be developed and demoed
// before the real endpoints exist. Implements the same contract as httpApi, including
// error statuses, so the UI's error paths can be exercised too.
//
// Handy inputs:
//   login:          any email + any 8+ char password (register "taken@example.com" → 409)
//   telegram code:  "123456" links, "000000" → expired (410), anything else → invalid (404)

import type { Api } from './api';
import { ApiError } from './http';
import type { Category, CategoryType, Transaction, TransactionType } from './types';

const DB_KEY = 'ft.mockdb.v1';

interface MockDb {
  me: { id: string; email: string; displayName: string; password: string };
  categories: Category[];
  transactions: Transaction[];
  telegram: { linked: boolean; username: string | null };
  gmail: { linked: boolean; email: string | null; lastSyncedAt: string | null };
}

const uid = () => crypto.randomUUID();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const iso = (d: Date) => d.toISOString();
const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function daysAgo(n: number, hour = 12, minute = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function seed(): MockDb {
  const cat = (name: string, type: CategoryType, isDefault = true): Category => ({ id: uid(), name, type, isDefault });
  const categories = [
    cat('Salary', 'INCOME'),
    cat('Freelance', 'INCOME'),
    cat('Interest', 'INCOME'),
    cat('Other Income', 'INCOME'),
    cat('Food', 'EXPENSE'),
    cat('Groceries', 'EXPENSE'),
    cat('Transport', 'EXPENSE'),
    cat('Shopping', 'EXPENSE'),
    cat('Utilities', 'EXPENSE'),
    cat('Rent', 'EXPENSE'),
    cat('Entertainment', 'EXPENSE'),
    cat('Healthcare', 'EXPENSE'),
    cat('Other Expenses', 'EXPENSE'),
    cat('Coffee', 'EXPENSE', false),
    cat('Subscriptions', 'EXPENSE', false),
  ];
  const byName = (n: string) => categories.find((c) => c.name === n)!.id;

  const tx = (
    ago: number,
    hour: number,
    amount: number,
    type: TransactionType,
    counterParty: string,
    description: string,
    categoryName: string | null,
    status: Transaction['categorizationStatus'],
    source = 'GMAIL',
  ): Transaction => {
    const when = daysAgo(ago, hour, (ago * 7) % 60);
    return {
      id: uid(),
      amount,
      currency: 'INR',
      transactionDate: ymd(when),
      transactionTimestamp: iso(when),
      counterParty,
      description,
      type,
      categorizationStatus: status,
      categoryId: categoryName ? byName(categoryName) : null,
      source,
      createdAt: iso(when),
    };
  };

  const transactions = [
    tx(0, 9, 245, 'EXPENSE', 'Third Wave Coffee', 'UPI/DR/433211876543/THIRD WAVE COFFEE/YESB/paytm', null, 'NOTIFIED'),
    tx(1, 8, 185000, 'INCOME', 'Acme Technologies Pvt Ltd', 'NEFT CR-HDFC0000001-ACME TECHNOLOGIES PVT LTD-SALARY NOV', 'Salary', 'CATEGORIZED'),
    tx(2, 19, 3412.5, 'EXPENSE', 'BigBasket', 'UPI/DR/433198776512/SUPERMARKET GROCERY/ICIC/bigbasket', 'Groceries', 'AUTO_CATEGORIZED'),
    tx(3, 11, 649, 'EXPENSE', 'Netflix', 'POS 4521XXXXXXXX1234 NETFLIX.COM MUMBAI', null, 'UNCATEGORIZED'),
    tx(5, 14, 25000, 'TRANSFER', 'Self — Canara Bank', 'IMPS/P2A/433122334455/OWN ACCOUNT TRANSFER', null, 'NOTIFIED'),
    tx(6, 22, 412, 'EXPENSE', 'Uber', 'UPI/DR/433109887766/UBER INDIA/HDFC/uber', 'Transport', 'CATEGORIZED', 'MANUAL'),
    tx(9, 10, 1899, 'REFUND', 'Amazon', 'UPI/CR/433055443322/AMAZON PAY REFUND/UTIB', 'Shopping', 'CATEGORIZED'),
    tx(12, 13, 2380, 'EXPENSE', 'BESCOM', 'BBPS/BESCOM ELECTRICITY BILL/REF 99887766', null, 'UNCATEGORIZED'),
    tx(16, 17, 12000, 'INCOME', 'Stripe Payout', 'NEFT CR-CITI0000002-STRIPE PAYMENTS INDIA-PAYOUT', 'Freelance', 'CATEGORIZED'),
    tx(24, 20, 799, 'EXPENSE', 'PVR Cinemas', 'POS 4521XXXXXXXX1234 PVR LTD BENGALURU', 'Entertainment', 'CATEGORIZED'),
    tx(33, 9, 35000, 'EXPENSE', 'Landlord', 'UPI/DR/432890112233/RENT NOVEMBER/SBIN', 'Rent', 'CATEGORIZED'),
    tx(40, 8, 185000, 'INCOME', 'Acme Technologies Pvt Ltd', 'NEFT CR-HDFC0000001-ACME TECHNOLOGIES PVT LTD-SALARY OCT', 'Salary', 'CATEGORIZED'),
  ];

  return {
    me: { id: uid(), email: 'demo@example.com', displayName: 'Demo User', password: 'password' },
    categories,
    transactions,
    telegram: { linked: false, username: null },
    gmail: { linked: true, email: 'demo@gmail.com', lastSyncedAt: iso(daysAgo(0, new Date().getHours())) },
  };
}

function load(): MockDb {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as MockDb;
  } catch {
    /* fall through to seed */
  }
  const db = seed();
  save(db);
  return db;
}

function save(db: MockDb) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* ignore */
  }
}

/** Run a mutation/read against the persisted db with a bit of fake latency. */
async function withDb<T>(fn: (db: MockDb) => T): Promise<T> {
  await sleep(200 + Math.random() * 250);
  const db = load();
  const result = fn(db);
  save(db);
  return structuredClone(result);
}

const sortTime = (t: Transaction) => t.transactionTimestamp ?? `${t.transactionDate}T00:00:00`;

function findTx(db: MockDb, id: string) {
  const t = db.transactions.find((x) => x.id === id);
  if (!t) throw new ApiError(404, 'Transaction not found');
  return t;
}

function findOwnCategory(db: MockDb, id: string) {
  const c = db.categories.find((x) => x.id === id);
  if (!c) throw new ApiError(404, 'Category not found');
  if (c.isDefault) throw new ApiError(403, 'Default categories cannot be changed');
  return c;
}

function assertUniqueName(db: MockDb, name: string, type: CategoryType, exceptId?: string) {
  const clash = db.categories.some(
    (c) => c.id !== exceptId && c.type === type && c.name.toLowerCase() === name.toLowerCase(),
  );
  if (clash) throw new ApiError(409, `A ${type.toLowerCase()} category named "${name}" already exists`);
}

export const mockApi: Api = {
  login: (body) =>
    withDb((db) => {
      if (!body.email.includes('@') || body.password.length < 8) {
        throw new ApiError(401, 'Invalid email or password');
      }
      db.me.email = body.email;
      return { authToken: 'mock.' + btoa(JSON.stringify({ sub: db.me.id })) + '.sig' };
    }),

  register: (body) =>
    withDb((db) => {
      if (body.email.toLowerCase() === 'taken@example.com') {
        throw new ApiError(409, 'User with this email is already registered');
      }
      db.me = { ...db.me, email: body.email, displayName: body.displayName, password: body.plainPassword };
      return { message: 'User registered', email: body.email, displayName: body.displayName };
    }),

  getMe: () => withDb((db) => ({ id: db.me.id, email: db.me.email, displayName: db.me.displayName })),

  changePassword: (body) =>
    withDb((db) => {
      if (body.currentPassword !== db.me.password) throw new ApiError(400, 'Current password is incorrect');
      db.me.password = body.newPassword;
    }),

  listTransactions: (q) =>
    withDb((db) => {
      const filtered = db.transactions
        .filter((t) => {
          if (q.from && t.transactionDate < q.from) return false;
          if (q.to && t.transactionDate > q.to) return false;
          if (q.type && t.type !== q.type) return false;
          if (q.status && t.categorizationStatus !== q.status) return false;
          if (q.uncategorized && t.categoryId !== null) return false;
          if (q.categoryId && t.categoryId !== q.categoryId) return false;
          return true;
        })
        .sort((a, b) => sortTime(b).localeCompare(sortTime(a)));
      const size = q.size ?? 25;
      const page = q.page ?? 0;
      return {
        items: filtered.slice(page * size, page * size + size),
        page,
        size,
        totalItems: filtered.length,
        totalPages: Math.max(1, Math.ceil(filtered.length / size)),
      };
    }),

  getTransactionSummary: (range) =>
    withDb((db) => {
      const inRange = db.transactions.filter(
        (t) => (!range.from || t.transactionDate >= range.from) && (!range.to || t.transactionDate <= range.to),
      );
      const sum = (type: TransactionType) =>
        inRange.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);
      return {
        currency: 'INR',
        totalExpense: sum('EXPENSE'),
        totalIncome: sum('INCOME'),
        totalRefund: sum('REFUND'),
        uncategorizedCount: db.transactions.filter((t) => t.categoryId === null).length,
      };
    }),

  getTransaction: (id) => withDb((db) => findTx(db, id)),

  setTransactionCategory: (id, categoryId) =>
    withDb((db) => {
      const t = findTx(db, id);
      if (!db.categories.some((c) => c.id === categoryId)) throw new ApiError(404, 'Category not found');
      t.categoryId = categoryId;
      t.categorizationStatus = 'CATEGORIZED';
      return t;
    }),

  listCategories: () => withDb((db) => db.categories),

  createCategory: (body) =>
    withDb((db) => {
      const name = body.name.trim();
      if (!name) throw new ApiError(400, 'Category name is required');
      assertUniqueName(db, name, body.type);
      const c: Category = { id: uid(), name, type: body.type, isDefault: false };
      db.categories.push(c);
      return c;
    }),

  renameCategory: (id, name) =>
    withDb((db) => {
      const c = findOwnCategory(db, id);
      const trimmed = name.trim();
      if (!trimmed) throw new ApiError(400, 'Category name is required');
      assertUniqueName(db, trimmed, c.type, c.id);
      c.name = trimmed;
      return c;
    }),

  deleteCategory: (id) =>
    withDb((db) => {
      findOwnCategory(db, id);
      db.categories = db.categories.filter((c) => c.id !== id);
      for (const t of db.transactions) {
        if (t.categoryId === id) {
          t.categoryId = null;
          t.categorizationStatus = 'UNCATEGORIZED';
        }
      }
    }),

  getIntegrations: () => withDb((db) => ({ telegram: db.telegram, gmail: db.gmail })),

  linkTelegram: (code) =>
    withDb((db) => {
      if (db.telegram.linked) throw new ApiError(409, 'Telegram is already linked to this account');
      if (code === '000000') throw new ApiError(410, 'This code has expired. Send /start to the bot for a new one.');
      if (code !== '123456') throw new ApiError(404, 'Invalid code. Check the code the bot sent you.');
      db.telegram = { linked: true, username: 'demo_user' };
    }),

  unlinkTelegram: () =>
    withDb((db) => {
      db.telegram = { linked: false, username: null };
    }),

  startGmailLink: () =>
    withDb((db) => {
      // Real flow: browser → Google consent → backend /gmail/callback → 302 to the frontend callback page.
      db.gmail = { linked: true, email: 'demo@gmail.com', lastSyncedAt: iso(new Date()) };
      return { authorizationUrl: '/oauth/gmail/callback?status=success' };
    }),

  disconnectGmail: () =>
    withDb((db) => {
      db.gmail = { linked: false, email: null, lastSyncedAt: null };
    }),

  syncGmail: () =>
    withDb((db) => {
      if (!db.gmail.linked) throw new ApiError(409, 'Gmail is not linked');
      db.gmail.lastSyncedAt = iso(new Date());
    }),

  // Pretends to find one alert per ~10 days in the range. Slow on purpose: the real call is synchronous.
  fetchGmailRange: async ({ from, to, send_telegram_message }) => {
    await sleep(2500);
    return withDb((db) => {
      if (!db.gmail.linked) throw new ApiError(409, 'Gmail is not linked');
      const start = new Date(from).getTime();
      const end = Math.min(new Date(to).getTime(), Date.now());
      if (!(end > start)) throw new ApiError(400, 'Invalid range');
      const count = Math.max(1, Math.round((end - start) / (10 * 86_400_000)));
      for (let i = 0; i < count; i++) {
        const when = new Date(start + Math.random() * (end - start));
        db.transactions.push({
          id: uid(),
          amount: Math.round(100 + Math.random() * 4900),
          currency: 'INR',
          transactionDate: ymd(when),
          transactionTimestamp: iso(when),
          counterParty: 'Backfilled Merchant',
          description: 'UPI/DR/BACKFILL/MOCK',
          type: 'EXPENSE',
          categorizationStatus: send_telegram_message && db.telegram.linked ? 'NOTIFIED' : 'UNCATEGORIZED', // UI always sends false
          categoryId: null,
          source: 'GMAIL',
          createdAt: iso(new Date()),
        });
      }
    });
  },
};
