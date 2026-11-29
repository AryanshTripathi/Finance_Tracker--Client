import { Layers, LayoutDashboard, LogOut, Moon, Settings, Sun, Wallet } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { isMockApi } from '../api';
import { useAuth } from '../auth/AuthContext';
import { useMe } from '../hooks/queries';
import { useTheme } from '../lib/theme';
import { cx } from '../lib/cx';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, match: (p: string) => p === '/' || p.startsWith('/transactions') },
  { to: '/categories', label: 'Categories', icon: Layers, match: (p: string) => p.startsWith('/categories') },
  { to: '/integrations', label: 'Integrations', icon: Settings, match: (p: string) => p.startsWith('/integrations') || p.startsWith('/oauth') },
];

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function Brand() {
  return (
    <span className="flex shrink-0 items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-2xs">
        <Wallet className="h-4 w-4" />
      </span>
      <span className="hidden font-semibold tracking-tight text-slate-900 sm:inline dark:text-white">LedgerBot</span>
      {isMockApi && (
        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-amber-800 uppercase dark:bg-amber-900/60 dark:text-amber-200">
          Mock
        </span>
      )}
    </span>
  );
}

export function AppLayout() {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const me = useMe();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" aria-label="Home">
            <Brand />
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2">
            {navItems.map(({ to, label, icon: Icon, match }) => (
              <NavLink
                key={to}
                to={to}
                aria-label={label}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors sm:px-3',
                  match(pathname)
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden md:inline">{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1">
            {me.data && (
              <span className="hidden max-w-40 truncate text-xs text-slate-500 lg:inline dark:text-slate-400" title={me.data.email}>
                {me.data.displayName}
              </span>
            )}
            <ThemeToggle />
            <button
              type="button"
              onClick={logout}
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              title="Log out"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
