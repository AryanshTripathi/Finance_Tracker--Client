import { useState, type FormEvent, type ReactNode } from 'react';
import { CalendarRange, ExternalLink, Link2Off, Loader2, LogOut, Mail, RefreshCw, Send } from 'lucide-react';
import { ApiError, type GmailFetchRequest, type IntegrationStatus } from '../api';
import { useAuth } from '../auth/AuthContext';
import { Modal } from '../components/Modal';
import { useToast } from '../components/Toast';
import { Button, Card, ErrorState, InlineError, Label, LinkedPill, PageHeader, Spinner, TextInput } from '../components/ui';
import {
  useChangePassword,
  useDisconnectGmail,
  useFetchGmailRange,
  useIntegrations,
  useLinkTelegram,
  useMe,
  useStartGmailLink,
  useSyncGmail,
  useUnlinkTelegram,
} from '../hooks/queries';
import { localDateRangeToInstants, resolveRange, toYmd, type DateRangeKey } from '../lib/dateRanges';
import { formatDateShort, formatRelative } from '../lib/format';

const BOT_USERNAME = (import.meta.env.VITE_TELEGRAM_BOT_USERNAME as string | undefined)?.replace(/^@/, '') || '';

export function IntegrationsPage() {
  const integrations = useIntegrations();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeader
        title="Integrations & settings"
        subtitle="Connect your inbox for transaction alerts and Telegram for instant categorization"
      />

      {integrations.isPending ? (
        <Card>
          <Spinner label="Loading integrations…" />
        </Card>
      ) : integrations.isError ? (
        <ErrorState message={integrations.error.message} onRetry={() => void integrations.refetch()} />
      ) : (
        <>
          <TelegramCard status={integrations.data.telegram} />
          <GmailCard status={integrations.data.gmail} />
        </>
      )}

      <AccountCard />
    </div>
  );
}

function IntegrationHeader({
  icon,
  iconClass,
  title,
  linked,
  description,
  action,
}: {
  icon: ReactNode;
  iconClass: string;
  title: string;
  linked: boolean;
  description: string;
  action: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3.5">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>{icon}</div>
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h2>
            <LinkedPill linked={linked} />
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
        </div>
      </div>
      <div className="shrink-0">{action}</div>
    </div>
  );
}

// ---------------- Telegram ----------------

function TelegramCard({ status }: { status: IntegrationStatus['telegram'] }) {
  const toast = useToast();
  const unlink = useUnlinkTelegram();
  const [confirming, setConfirming] = useState(false);

  const onUnlink = () =>
    unlink.mutate(undefined, {
      onSuccess: () => {
        setConfirming(false);
        toast('Telegram unlinked');
      },
      onError: (err) => toast(err.message, 'error'),
    });

  return (
    <Card className="p-6">
      <IntegrationHeader
        icon={<Send className="h-5 w-5" />}
        iconClass="bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400"
        title="Telegram bot"
        linked={status.linked}
        description="Get a message for each new transaction and tap a category to file it."
        action={
          status.linked &&
          (confirming ? (
            <div className="flex items-center gap-2">
              <Button variant="danger-outline" size="sm" loading={unlink.isPending} onClick={onUnlink}>
                Confirm unlink
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button variant="danger-outline" size="sm" icon={<Link2Off className="h-3.5 w-3.5" />} onClick={() => setConfirming(true)}>
              Unlink bot
            </Button>
          ))
        }
      />

      {status.linked ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>
            {status.username ? (
              <>
                Connected as <strong className="text-slate-800 dark:text-slate-200">@{status.username}</strong>
              </>
            ) : (
              'Connected'
            )}
          </span>
          {BOT_USERNAME && <span>Bot: @{BOT_USERNAME}</span>}
        </div>
      ) : (
        <TelegramLinkForm />
      )}
    </Card>
  );
}

function TelegramLinkForm() {
  const toast = useToast();
  const link = useLinkTelegram();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit code the bot sent you.');
      return;
    }
    link.mutate(code, {
      onSuccess: () => {
        setCode('');
        toast('Telegram linked!');
      },
      onError: (err) => {
        if (err instanceof ApiError && err.status === 410) {
          setError('That code has expired. Send /start to the bot again to get a new one.');
        } else if (err instanceof ApiError && err.status === 404) {
          setError("That code isn't valid. Double-check the code from the bot.");
        } else {
          setError(err.message);
        }
      },
    });
  };

  const botLabel = BOT_USERNAME ? `@${BOT_USERNAME}` : 'the bot';

  return (
    <div className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
      <ol className="list-inside list-decimal space-y-1 text-xs text-slate-600 dark:text-slate-400">
        <li>
          Open Telegram and send{' '}
          <code className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono dark:bg-slate-800">/start</code> to{' '}
          {BOT_USERNAME ? (
            <a
              href={`https://t.me/${BOT_USERNAME}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {botLabel}
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <strong>{botLabel}</strong>
          )}
          .
        </li>
        <li>The bot replies with a 6-digit code (valid for 5 minutes).</li>
        <li>Enter it below to finish linking.</li>
      </ol>

      {error && <InlineError message={error} />}

      <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row">
        <TextInput
          aria-label="6-digit code"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          placeholder="••••••"
          className="font-mono text-lg tracking-[0.4em] sm:max-w-48"
        />
        <Button type="submit" loading={link.isPending} disabled={code.length !== 6}>
          Link Telegram
        </Button>
      </form>
    </div>
  );
}

// ---------------- Gmail ----------------

function GmailCard({ status }: { status: IntegrationStatus['gmail'] }) {
  const toast = useToast();
  const start = useStartGmailLink();
  const disconnect = useDisconnectGmail();
  const sync = useSyncGmail();
  // Owned here (not by the dialog) so the request and its completion toast outlive the dialog closing.
  const fetchRange = useFetchGmailRange();
  const [fetchingLabel, setFetchingLabel] = useState('');
  const [fetchOpen, setFetchOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const onConnect = () =>
    start.mutate(undefined, {
      // Full-page redirect to Google's consent screen. Google sends the user to the backend's
      // /gmail/callback, which then redirects back to /oauth/gmail/callback in this app.
      onSuccess: ({ authorizationUrl }) => window.location.assign(authorizationUrl),
      onError: (err) => toast(err.message, 'error'),
    });

  const onDisconnect = () =>
    disconnect.mutate(undefined, {
      onSuccess: () => {
        setConfirming(false);
        toast('Gmail disconnected');
      },
      onError: (err) => toast(err.message, 'error'),
    });

  const onSync = () =>
    sync.mutate(undefined, {
      onSuccess: () => toast('Inbox synced'),
      onError: (err) => toast(err.message, 'error'),
    });

  const onFetch = (range: { from: string; to: string }) => {
    const label = range.from === range.to ? formatDateShort(range.from) : `${formatDateShort(range.from)} – ${formatDateShort(range.to)}`;
    // Backfills never prompt on Telegram: historical imports would flood the chat. Categorize them in the web app.
    const body: GmailFetchRequest = { ...localDateRangeToInstants(range.from, range.to), send_telegram_message: false };
    setFetchingLabel(label);
    setFetchOpen(false);
    fetchRange.mutate(body, {
      onSuccess: () => toast(`Fetched transactions for ${label}`),
      onError: (err) => toast(`Fetching ${label} failed: ${err.message}`, 'error'),
    });
  };

  return (
    <Card className="p-6">
      <IntegrationHeader
        icon={<Mail className="h-5 w-5" />}
        iconClass="bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400"
        title="Gmail inbox"
        linked={status.linked}
        description="Read-only access to parse bank transaction alerts automatically."
        action={
          status.linked ? (
            confirming ? (
              <div className="flex items-center gap-2">
                <Button variant="danger-outline" size="sm" loading={disconnect.isPending} onClick={onDisconnect}>
                  Confirm disconnect
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button variant="danger-outline" size="sm" icon={<Link2Off className="h-3.5 w-3.5" />} onClick={() => setConfirming(true)}>
                Disconnect
              </Button>
            )
          ) : (
            <Button size="sm" loading={start.isPending} icon={<Mail className="h-3.5 w-3.5" />} onClick={onConnect}>
              Connect Gmail
            </Button>
          )
        }
      />

      {status.linked && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>
            {status.email ? (
              <>
                Syncing <strong className="text-slate-800 dark:text-slate-200">{status.email}</strong>
              </>
            ) : (
              'Syncing your inbox'
            )}
          </span>
          <div className="flex items-center gap-3">
            <span>Last synced: {status.lastSyncedAt ? formatRelative(status.lastSyncedAt) : 'not yet'}</span>
            <button
              type="button"
              onClick={onSync}
              disabled={sync.isPending}
              className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline disabled:opacity-60 dark:text-indigo-400"
            >
              <RefreshCw className={`h-3 w-3 ${sync.isPending ? 'animate-spin' : ''}`} />
              Sync now
            </button>
          </div>
        </div>
      )}

      {status.linked && (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950">
          {fetchRange.isPending ? (
            <div role="status" className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400">
              <Loader2 className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-indigo-500" />
              <span>
                Fetching transactions for <strong className="text-slate-800 dark:text-slate-200">{fetchingLabel}</strong>…
                Every email is parsed, so large ranges can take a few minutes. Keep this page open to see when it finishes.
              </span>
            </div>
          ) : (
            <div className="text-xs text-slate-600 dark:text-slate-400">
              <span className="block font-medium text-slate-800 dark:text-slate-200">Fetch past transactions</span>
              Import bank alerts from a date range. Emails already imported are skipped.
            </div>
          )}
          <Button
            variant="secondary"
            size="sm"
            className="shrink-0 self-start sm:self-center"
            icon={<CalendarRange className="h-3.5 w-3.5" />}
            disabled={fetchRange.isPending}
            onClick={() => setFetchOpen(true)}
          >
            Choose dates
          </Button>
        </div>
      )}

      <Modal open={fetchOpen} onClose={() => setFetchOpen(false)} title="Fetch past transactions">
        <FetchRangeForm onSubmit={onFetch} onCancel={() => setFetchOpen(false)} />
      </Modal>
    </Card>
  );
}

const FETCH_PRESETS: { key: DateRangeKey; label: string }[] = [
  { key: 'last-7', label: 'Last 7 days' },
  { key: 'last-30', label: 'Last 30 days' },
  { key: 'this-month', label: 'This month' },
  { key: 'last-month', label: 'Last month' },
];

function FetchRangeForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (range: { from: string; to: string }) => void;
  onCancel: () => void;
}) {
  const today = toYmd(new Date());
  const initial = resolveRange('this-month');
  const [from, setFrom] = useState(initial.from ?? today);
  const [to, setTo] = useState(initial.to ?? today);
  const [error, setError] = useState('');

  const applyPreset = (key: DateRangeKey) => {
    const r = resolveRange(key);
    if (r.from && r.to) {
      setFrom(r.from);
      setTo(r.to);
      setError('');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // YYYY-MM-DD strings compare correctly as plain strings.
    if (!from || !to) return setError('Pick both a start and an end date.');
    if (from > to) return setError('The start date must be on or before the end date.');
    if (to > today) return setError("The end date can't be in the future.");
    onSubmit({ from, to });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <InlineError message={error} />}

      <div className="flex flex-wrap gap-1.5">
        {FETCH_PRESETS.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => applyPreset(p.key)}
            className="rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:text-indigo-400"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="fetch-from">From</Label>
          <TextInput id="fetch-from" type="date" required max={to || today} value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="fetch-to">To</Label>
          <TextInput id="fetch-to" type="date" required min={from} max={today} value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>


      <p className="text-xs text-slate-500 dark:text-slate-400">
        Dates are in your local time zone and both days are included. Emails that were already imported are skipped,
        so overlapping ranges are safe. Fetched transactions aren’t sent to Telegram, so categorize them from the dashboard.
      </p>

      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" icon={<CalendarRange className="h-3.5 w-3.5" />}>
          Fetch transactions
        </Button>
      </div>
    </form>
  );
}

// ---------------- Account ----------------

function AccountCard() {
  const me = useMe();
  const { logout } = useAuth();
  const [pwOpen, setPwOpen] = useState(false);

  return (
    <Card className="space-y-5 p-6">
      <h2 className="text-base font-semibold text-slate-900 dark:text-white">Account</h2>

      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center dark:border-slate-800">
        <div>
          <span className="block text-xs text-slate-400">Signed in as</span>
          <span className="text-sm font-medium text-slate-900 dark:text-white">
            {me.data ? (
              <>
                {me.data.displayName} <span className="font-normal text-slate-500">· {me.data.email}</span>
              </>
            ) : me.isError ? (
              '—'
            ) : (
              'Loading…'
            )}
          </span>
        </div>
        <Button variant="secondary" size="sm" className="self-start sm:self-center" onClick={() => setPwOpen(true)}>
          Change password
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">Sign out</span>
          <span className="text-xs text-slate-400">End your session on this device</span>
        </div>
        <Button variant="secondary" size="sm" icon={<LogOut className="h-3.5 w-3.5" />} onClick={logout}>
          Log out
        </Button>
      </div>

      <Modal open={pwOpen} onClose={() => setPwOpen(false)} title="Change password">
        <ChangePasswordForm onDone={() => setPwOpen(false)} />
      </Modal>
    </Card>
  );
}

function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const toast = useToast();
  const change = useChangePassword();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (next.length < 8) return setError('New password must be at least 8 characters.');
    if (next !== confirm) return setError("New passwords don't match.");
    if (next === current) return setError('New password must be different from the current one.');
    change.mutate(
      { currentPassword: current, newPassword: next },
      {
        onSuccess: () => {
          toast('Password changed');
          onDone();
        },
        onError: (err) => setError(err.message),
      },
    );
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && <InlineError message={error} />}
      <div>
        <Label htmlFor="pw-current">Current password</Label>
        <TextInput id="pw-current" type="password" required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="pw-new">New password</Label>
        <TextInput id="pw-new" type="password" required minLength={8} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="pw-confirm">Confirm new password</Label>
        <TextInput id="pw-confirm" type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" size="sm" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" size="sm" loading={change.isPending}>
          Update password
        </Button>
      </div>
    </form>
  );
}
