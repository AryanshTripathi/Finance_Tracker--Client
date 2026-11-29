import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Card } from '../components/ui';
import { cx } from '../lib/cx';
import { queryKeys } from '../hooks/queries';

/**
 * Landing page after Google OAuth. The backend's /gmail/callback finishes the token
 * exchange and 302-redirects here with ?status=success|cancelled|error[&message=...].
 */
export function GmailCallbackPage() {
  const [params] = useSearchParams();
  const queryClient = useQueryClient();
  const rawStatus = params.get('status');
  const status = rawStatus === 'success' || rawStatus === 'cancelled' ? rawStatus : 'error';
  const message = params.get('message');

  useEffect(() => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.integrations });
    if (status === 'success') void queryClient.invalidateQueries({ queryKey: queryKeys.transactions });
  }, [queryClient, status]);

  const content = {
    success: {
      icon: <CheckCircle2 className="h-8 w-8" />,
      iconClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
      title: 'Gmail connected',
      body: "We've started scanning your inbox for bank alerts. New transactions will show up on your dashboard and be sent to your Telegram bot.",
    },
    cancelled: {
      icon: <XCircle className="h-8 w-8" />,
      iconClass: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
      title: 'Linking was cancelled',
      body: 'Google consent was cancelled before permissions were granted. Nothing was changed.',
    },
    error: {
      icon: <AlertCircle className="h-8 w-8" />,
      iconClass: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
      title: "Couldn't connect Gmail",
      body: message || 'The link request was invalid or expired. Please try connecting again.',
    },
  }[status];

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md p-8 text-center shadow-sm">
        <div className={cx('mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl', content.iconClass)}>
          {content.icon}
        </div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-white">{content.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{content.body}</p>
        <div className="mt-7 flex flex-col gap-2.5">
          <Link
            to="/integrations"
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            Back to integrations
          </Link>
          {status === 'success' && (
            <Link to="/" className="text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
              Go to dashboard
            </Link>
          )}
        </div>
      </Card>
    </div>
  );
}
