'use client';
import React, { useCallback, useState } from 'react';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaArrowRight, FaShieldAlt } from 'react-icons/fa';
import { useAuth } from '../Context/AuthContext';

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
    <div
      className="relative min-h-screen flex items-center justify-center bg-cover bg-center px-4 py-8"
      style={{ backgroundImage: "url('/login.jpeg')" }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950/85 via-slate-900/75 to-amber-950/60" />

      <div className="relative z-10 w-full max-w-md page-enter">
        <div className="rounded-3xl border border-white/15 bg-slate-900/65 p-8 shadow-2xl backdrop-blur-xl text-white">
          {/* Brand header */}
          <div className="text-center mb-7">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 border border-amber-400/30 p-2.5 shadow-lg">
              <img src="/png.png" alt="Jodhpur Mines" className="h-full w-full object-contain" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white m-0">
              JODHPUR <span className="text-amber-400">MINES</span>
            </h1>
            <p className="text-sm text-slate-300 mt-1 mb-0">Financial Ledger &amp; Account System</p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-2.5 text-sm text-red-200 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Username or Email
              </label>
              <div className="flex items-center rounded-xl border border-white/15 bg-white/10 px-3.5 focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-400/20 transition">
                <FaUser className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Enter your username"
                  value={email.includes('@gmail.com') ? email.split('@')[0] : email}
                  onChange={handleUsernameChange}
                  className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder-slate-400 outline-none"
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Password
              </label>
              <div className="flex items-center rounded-xl border border-white/15 bg-white/10 px-3.5 focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-400/20 transition">
                <FaLock className="text-slate-400 shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder-slate-400 outline-none"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={toggleShowPassword}
                  className="text-slate-300 hover:text-white transition p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="ledger-button w-full mt-2 flex items-center justify-center gap-2 rounded-xl py-3 text-sm tracking-wide disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
                  Signing in...
                </>
              ) : (
                <>
                  ACCESS LEDGER SYSTEM <FaArrowRight className="text-xs" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/10 flex flex-col items-center gap-1.5 text-center">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300/90">
              <FaShieldAlt /> Protected Role-Based Session
            </span>
            <p className="text-xs text-slate-400 m-0">
              &copy; {new Date().getFullYear()} Jodhpur Mining Corporation. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
