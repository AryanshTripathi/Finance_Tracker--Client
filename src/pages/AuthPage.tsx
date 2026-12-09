import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../api';
import { useAuth } from '../auth/AuthContext';
import { Brand, ThemeToggle } from '../components/Layout';
import { useToast } from '../components/Toast';
import { Button, Card, InlineError, Label, TextInput } from '../components/ui';
import { cx } from '../lib/cx';
import { LegalFooter } from './legal/LegalLayout';

const MIN_PASSWORD = 8;

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === 'login';

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!isLogin && password.length < MIN_PASSWORD) {
      setError(`Password must be at least ${MIN_PASSWORD} characters.`);
      return;
    }
    setSubmitting(true);
    try {
      if (isLogin) {
        await login({ email: email.trim(), password });
        toast('Welcome back!');
      } else {
        await register({ displayName: displayName.trim(), email: email.trim(), plainPassword: password });
        toast('Account created');
      }
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError('An account with this email already exists. Try signing in instead.');
      } else if (err instanceof ApiError && err.status === 401) {
        setError('Invalid email or password.');
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const tabClass = (active: boolean) =>
    cx(
      'rounded-lg py-2 text-center text-sm font-medium transition-all',
      active
        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
    );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-14 items-center justify-between px-4 sm:px-6">
        <Brand />
        <ThemeToggle />
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md p-8 shadow-sm">
          <div className="mb-8 text-center">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {isLogin ? 'Sign in to LedgerBot' : 'Create your account'}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {isLogin
                ? 'Manage your parsed transactions and Telegram categorizations'
                : 'Track spending automatically via Gmail and Telegram'}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
            <Link to="/login" state={location.state} replace className={tabClass(isLogin)}>
              Sign in
            </Link>
            <Link to="/register" state={location.state} replace className={tabClass(!isLogin)}>
              Create account
            </Link>
          </div>

          {error && (
            <div className="mb-5">
              <InlineError message={error} />
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <Label htmlFor="displayName">Name</Label>
                <TextInput
                  id="displayName"
                  required
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
            )}
            <div>
              <Label htmlFor="email">Email address</Label>
              <TextInput
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <TextInput
                id="password"
                type="password"
                required
                minLength={isLogin ? undefined : MIN_PASSWORD}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              {!isLogin && (
                <p className="mt-1.5 text-xs text-slate-400">At least {MIN_PASSWORD} characters.</p>
              )}
            </div>
            <Button type="submit" loading={submitting} className="mt-2 w-full">
              {isLogin ? 'Sign in' : 'Create account'}
            </Button>
          </form>
        </Card>
      </div>
      <LegalFooter />
    </div>
  );
}
