'use client';
import React, { useCallback, useState } from 'react';
import {
  FaUser,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaShieldAlt,
  FaWallet,
  FaExchangeAlt,
} from 'react-icons/fa';
import { useAuth } from '../Context/AuthContext';

const FEATURES = [
  {
    icon: FaWallet,
    title: 'Cash & Expense Ledgers',
    desc: 'Track received funds, allocations, and remaining balances instantly.',
  },
  {
    icon: FaExchangeAlt,
    title: 'Client & Vendor Accounts',
    desc: 'Manage vouchers, working stages, and transaction histories smoothly.',
  },
  {
    icon: FaShieldAlt,
    title: 'Role-Based Access Control',
    desc: 'Fine-grained permissions for admins, managers, staff, and guests.',
  },
];

const LoginForm = () => {
  const { login, isLoading, error } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const toggleShowPassword = useCallback(() => setShowPassword((prev) => !prev), []);

  const handleUsernameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const username = e.target.value.toLowerCase().trim();
    setEmail(username ? (username.includes('@') ? username : `${username}@gmail.com`) : '');
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      await login(email, password);
    },
    [email, password, login],
  );

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-slate-50">
      {/* Left Brand Panel (pure CSS, zero images) */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-slate-950 text-white flex-col justify-between p-12">
        {/* Subtle CSS dot pattern + ambient glows */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(148,163,184,0.45) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="pointer-events-none absolute -top-28 -right-28 h-96 w-96 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        {/* Brand */}
        <div className="relative z-10 flex items-center">
          <span className="text-xl font-extrabold tracking-tight text-white">
            Accounts <span className="text-amber-400">Management</span>
          </span>
        </div>

        {/* Copy + Highlights */}
        <div className="relative z-10 max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300 mb-5">
            Accounting &amp; Operations Suite
          </span>
          <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-tight m-0">
            Fast, accurate <span className="text-amber-400">ledger control</span> for every account.
          </h1>
          <p className="text-slate-400 text-base mt-4 mb-8">
            Built for daily cash management, client vouchers, vendor payments, and expense tracking — without bloat.
          </p>

          <div className="space-y-4">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white m-0">{title}</p>
                  <p className="text-xs text-slate-400 mt-0.5 mb-0">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500">
          <span>&copy; {new Date().getFullYear()} Accounts Management</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <FaShieldAlt className="text-[11px]" /> Protected Workspace
          </span>
        </div>
      </div>

      {/* Right Sign-In Form Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md page-enter">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex flex-col items-center text-center mb-7">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 m-0">
              Accounts <span className="text-amber-600">Management</span>
            </h1>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9 shadow-sm">
            <div className="mb-6">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 m-0">
                Sign in
              </h2>
              <p className="text-sm text-slate-500 mt-1 mb-0">
                Enter your credentials to access the dashboard.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Username or Email
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 focus-within:border-slate-900 focus-within:bg-white focus-within:ring-2 focus-within:ring-slate-900/10 transition">
                  <FaUser className="text-slate-400 shrink-0 text-sm" />
                  <input
                    id="login-username"
                    type="text"
                    placeholder="admin"
                    value={email.includes('@gmail.com') ? email.split('@')[0] : email}
                    onChange={handleUsernameChange}
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none"
                    required
                    autoComplete="username"
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Password
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 focus-within:border-slate-900 focus-within:bg-white focus-within:ring-2 focus-within:ring-slate-900/10 transition">
                  <FaLock className="text-slate-400 shrink-0 text-sm" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={toggleShowPassword}
                    className="text-slate-400 hover:text-slate-700 transition p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 text-sm shadow-sm hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in to Ledger <FaArrowRight className="text-xs text-amber-400" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-400 m-0">
                Forgot your password? Contact your system administrator.
              </p>
            </div>
          </div>

          <p className="lg:hidden mt-6 text-center text-xs text-slate-400 m-0">
            &copy; {new Date().getFullYear()} Accounts Management
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
