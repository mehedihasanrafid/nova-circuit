import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { catalogRepo } from '@/services/mock/repository';
import { useStore } from '@/store/useStore';
import { Breadcrumbs } from '@/design/primitives/Breadcrumbs';
import { usePageMeta } from '@/app/providers/usePageMeta';

export function LoginPage() {
  usePageMeta({ title: 'Demo Sign In | NOVA Circuit' });
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const loginDemoCustomer = useStore((s) => s.loginDemoCustomer);
  const customers = catalogRepo.getCustomers();

  const [email, setEmail] = useState(customers[0]?.email ?? 'nadia.demo@example.invalid');
  const [password, setPassword] = useState('demo-pass-2026');

  const rawRedirect = searchParams.get('redirect') ?? '/account';
  const safeRedirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/account';

  const handleFixtureLogin = (id: string) => {
    loginDemoCustomer(id);
    navigate(safeRedirect);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = customers.find((c) => c.email.toLowerCase() === email.trim().toLowerCase());
    handleFixtureLogin(matched?.id ?? customers[0].id);
  };

  return (
    <div className="nc-container pb-12 max-w-xl">
      <Breadcrumbs items={[{ label: 'Demo Sign In' }]} />
      <div className="rounded-[20px] bg-white border border-[var(--border-card)] shadow-[var(--shadow-card)] p-6 sm:p-8 space-y-6">
        <div>
          <span className="inline-block rounded-full bg-[var(--bg-warm-tint)] border border-[var(--border-warm)] text-[var(--accent-bronze)] text-[11px] font-bold px-3 py-0.5 mb-2">
            EXPLICIT DEMO SESSION — PRE-FILLED FOR TESTING
          </span>
          <h1 className="text-2xl font-extrabold">Sign In to NOVA Circuit (Demo)</h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Demo email and password are pre-filled for convenience. Nothing is sent externally or stored as real credentials.
          </p>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-3.5 text-xs">
          <label className="block font-semibold space-y-1">
            Demo Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 rounded-[10px] border border-[var(--border-subtle)] px-3.5 text-sm"
            />
          </label>
          <label className="block font-semibold space-y-1">
            Demo Password (Not Persisted)
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-11 rounded-[10px] border border-[var(--border-subtle)] px-3.5 text-sm"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-[10px] bg-[#111111] hover:bg-[#2a2a2a] text-white text-sm font-bold py-3 transition-colors cursor-pointer"
          >
            Sign In (Demo)
          </button>
        </form>

        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
            Or One-Click Switch Fixture Profile
          </div>
          {customers.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleFixtureLogin(c.id)}
              className="w-full text-left rounded-[14px] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] hover:bg-[var(--bg-warm-tint)] p-3.5 flex items-center justify-between transition-colors cursor-pointer"
            >
              <div>
                <div className="font-bold text-sm">{c.name}</div>
                <div className="text-xs text-[var(--text-muted)]">{c.email} • {c.tier}</div>
              </div>
              <span className="text-xs font-bold text-[var(--accent-bronze)]">Sign In →</span>
            </button>
          ))}
        </div>

        <p className="text-xs text-center text-[var(--text-secondary)]">
          Want to test registration UI?{' '}
          <Link to="/auth/registration" className="font-bold text-[var(--accent-bronze)] hover:underline">
            Create Local Demo Profile
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegistrationPage() {
  usePageMeta({ title: 'Demo Registration | NOVA Circuit' });
  const navigate = useNavigate();
  const loginDemoCustomer = useStore((s) => s.loginDemoCustomer);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !consent) {
      setError('Enter a fictional name, demo email, and accept demo terms.');
      return;
    }
    // Maps to first fixture session locally without storing passwords
    loginDemoCustomer('cust-01');
    navigate('/account');
  };

  return (
    <div className="nc-container pb-12 max-w-lg">
      <Breadcrumbs items={[{ label: 'Demo Registration' }]} />
      <form
        onSubmit={handleSubmit}
        className="rounded-[20px] bg-white border border-[var(--border-card)] shadow-[var(--shadow-card)] p-6 sm:p-8 space-y-4"
      >
        <h1 className="text-2xl font-extrabold">Create Local Demo Account</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Simulation only. No password is stored and no network request is sent.
        </p>
        <label className="block text-xs font-semibold space-y-1">
          Fictional Name
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Samira Chowdhury"
            className="w-full h-11 rounded-[10px] border border-[var(--border-subtle)] px-3.5 text-sm"
          />
        </label>
        <label className="block text-xs font-semibold space-y-1">
          Demo Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="samira.demo@example.invalid"
            className="w-full h-11 rounded-[10px] border border-[var(--border-subtle)] px-3.5 text-sm"
          />
        </label>
        <label className="flex items-start gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 accent-[var(--accent-bronze)]"
          />
          <span>
            I acknowledge this is a local frontend demo and agree to the sample{' '}
            <Link to="/terms-conditions" className="underline text-[var(--accent-bronze)]">Terms &amp; Conditions</Link>.
          </span>
        </label>
        {error ? <p className="text-xs font-semibold text-red-600">{error}</p> : null}
        <button
          type="submit"
          className="w-full rounded-[10px] bg-[#111111] text-white text-sm font-bold py-3 cursor-pointer"
        >
          Start Demo Session
        </button>
      </form>
    </div>
  );
}
