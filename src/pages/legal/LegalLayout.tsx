import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Brand, ThemeToggle } from '../../components/Layout';
import { CONTACT_EMAIL } from '../../lib/legal';

/** Public page shell for legal documents. Reachable without signing in (Google links to these). */
export function LegalDocument({
  title,
  effectiveDate,
  intro,
  children,
}: {
  title: string;
  effectiveDate: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} · LedgerBot`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link to="/" aria-label="LedgerBot home">
            <Brand />
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <article className="text-[15px] leading-7 text-slate-700 dark:text-slate-300">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Effective {effectiveDate}</p>
          <div className="mt-6 space-y-4">{intro}</div>
          <div className="mt-10 space-y-10">{children}</div>
        </article>
      </main>

      <LegalFooter />
    </div>
  );
}

export function LegalFooter() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:px-6 dark:text-slate-400">
        <span>© {new Date().getFullYear()} LedgerBot</span>
        <nav className="flex gap-4">
          <Link to="/privacy" className="hover:text-slate-900 hover:underline dark:hover:text-white">
            Privacy Policy
          </Link>
          <Link to="/terms-of-service" className="hover:text-slate-900 hover:underline dark:hover:text-white">
            Terms of Service
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 space-y-4">
      <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
        <a href={`#${id}`} className="hover:underline">
          {title}
        </a>
      </h2>
      {children}
    </section>
  );
}

export function SubSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
      {children}
    </div>
  );
}

export function List({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2 pl-5 marker:text-slate-400">{children}</ul>;
}

export function Callout({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm leading-6 text-indigo-950 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-100">
      {children}
    </div>
  );
}

export function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-slate-900 dark:text-white">{children}</strong>;
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
      {children}
    </a>
  );
}

/** Where to send privacy/deletion requests. Falls back to the support address Google shows on the consent screen. */
export function ContactLine() {
  return CONTACT_EMAIL ? (
    <ExternalLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</ExternalLink>
  ) : (
    <>the support email address shown on Google’s consent screen when you connect Gmail to LedgerBot</>
  );
}
