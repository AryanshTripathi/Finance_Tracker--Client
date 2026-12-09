import { Navigate, Route, Routes } from 'react-router-dom';
import { RedirectIfAuthed, RequireAuth } from './auth/RequireAuth';
import { AppLayout } from './components/Layout';
import { AuthPage } from './pages/AuthPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { DashboardPage } from './pages/DashboardPage';
import { GmailCallbackPage } from './pages/GmailCallbackPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPolicyPage } from './pages/legal/PrivacyPolicyPage';
import { TermsOfServicePage } from './pages/legal/TermsOfServicePage';
import { TransactionDetailPage } from './pages/TransactionDetailPage';

export function App() {
  return (
    <Routes>
      {/* Public: linked from Google's OAuth consent screen, so they must work signed-out. */}
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/terms-of-service" element={<TermsOfServicePage />} />
      <Route path="/terms" element={<Navigate to="/terms-of-service" replace />} />

      <Route element={<RedirectIfAuthed />}>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="/transactions/:id" element={<TransactionDetailPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/integrations" element={<IntegrationsPage />} />
          <Route path="/oauth/gmail/callback" element={<GmailCallbackPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
