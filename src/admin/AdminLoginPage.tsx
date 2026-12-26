import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function AdminLoginPage() {
  useDocumentTitle('Admin Sign In');
  const { adminUser, isLoading, needsLocalSetup, signIn, setupLocalAdmin } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF5E9]">
        <p className="text-sm text-[#7C5B54]">Checking session…</p>
      </div>
    );
  }

  if (adminUser) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (needsLocalSetup) {
        await setupLocalAdmin(fullName, email, password);
      } else {
        await signIn(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-[#EBD8C3] bg-[#FFF5E9]/40 px-4 py-3 text-sm text-[#54352F] placeholder:text-[#7C5B54]/60 focus:border-[#54352F] focus:bg-white focus:outline-none';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF5E9] px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#7C5B54] hover:text-[#54352F]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Creamy Studio</span>
        </Link>

        <div className="rounded-[2rem] border border-[#EBD8C3]/80 bg-white p-8 shadow-sm shadow-[#54352F]/6">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF5E9] text-[#54352F]">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="mt-5 font-display text-3xl font-semibold text-[#54352F]">
            {needsLocalSetup ? 'Set Up Admin Account' : 'Administrator Sign In'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#7C5B54]">
            {needsLocalSetup
              ? 'Create your administrator credentials to manage products, orders, analytics, and settings in this browser.'
              : 'Sign in with your authorized administrator account to open the Creamy Studio dashboard.'}
          </p>

          {error ? (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/5 px-3.5 py-2.5 text-xs text-[#DC2626]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {needsLocalSetup ? (
              <div>
                <label htmlFor="adminFullName" className="block text-sm font-medium text-[#54352F]">
                  Full Name
                </label>
                <input
                  id="adminFullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Studio Manager"
                  className={inputClass}
                />
              </div>
            ) : null}

            <div>
              <label htmlFor="adminEmail" className="block text-sm font-medium text-[#54352F]">
                Email Address
              </label>
              <input
                id="adminEmail"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@creamystudio.pk"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="adminPassword" className="block text-sm font-medium text-[#54352F]">
                Password
              </label>
              <input
                id="adminPassword"
                type="password"
                required
                minLength={needsLocalSetup ? 8 : 1}
                autoComplete={needsLocalSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={needsLocalSetup ? 'At least 8 characters' : 'Enter password'}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#54352F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3F2622] disabled:opacity-50"
            >
              {submitting
                ? 'Please wait…'
                : needsLocalSetup
                  ? 'Create Admin Account'
                  : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
