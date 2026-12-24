'use client';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FaUser,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaArrowLeft,
  FaShieldAlt,
  FaWallet,
  FaExchangeAlt,
  FaEnvelopeOpenText,
  FaRedo,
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
    title: 'Two-Step OTP Security',
    desc: 'Every sign-in requires email OTP verification with instant audit alerts.',
  },
];

const LoginForm = () => {
  const {
    login,
    verifyOtp,
    resendOtp,
    cancelOtp,
    otpChallenge,
    infoMessage,
    isLoading,
    error,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (otpChallenge) {
      setCooldown(otpChallenge.resendCooldownSeconds || 30);
      setOtp('');
    }
  }, [otpChallenge?.challengeId]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const toggleShowPassword = useCallback(() => setShowPassword((prev) => !prev), []);

  const handleUsernameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const username = e.target.value.toLowerCase().trim();
    setEmail(username ? (username.includes('@') ? username : `${username}@gmail.com`) : '');
  }, []);

  const handleOtpChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      await login(email, password);
    },
    [email, password, login],
  );

  const handleOtpSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      await verifyOtp(otp);
    },
    [otp, verifyOtp],
  );

  const handleResend = useCallback(async () => {
    if (cooldown > 0 || isLoading) return;
    const ok = await resendOtp();
    if (ok) setCooldown(30);
  }, [cooldown, isLoading, resendOtp]);

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-slate-50">
      {/* Left Brand Panel (pure CSS, zero images) */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-slate-950 text-white flex-col justify-between p-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(148,163,184,0.45) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="pointer-events-none absolute -top-28 -right-28 h-96 w-96 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative z-10 flex items-center">
          <span className="text-xl font-extrabold tracking-tight text-white">
            Accounts <span className="text-amber-400">Management</span>
          </span>
        </div>

        <div className="relative z-10 max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300 mb-5">
            Accounting &amp; Operations Suite
          </span>
          <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-tight m-0">
            Fast, accurate <span className="text-amber-400">ledger control</span> for every account.
          </h1>
          <p className="text-slate-400 text-base mt-4 mb-8">
            Built for daily cash management, client vouchers, vendor payments, and expense tracking — protected by email OTP verification.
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

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500">
          <span>&copy; {new Date().getFullYear()} Accounts Management</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <FaShieldAlt className="text-[11px]" /> Protected Workspace
          </span>
        </div>
      </div>

      {/* Right Sign-In Form Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md page-enter">
          <div className="lg:hidden flex flex-col items-center text-center mb-6">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 m-0">
              Accounts <span className="text-amber-600">Management</span>
            </h1>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-9 shadow-sm">
            {!otpChallenge ? (
              <>
                <div className="mb-6">
                  <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 m-0">
                    Sign in
                  </h2>
                  <p className="text-sm text-slate-500 mt-1 mb-0">
                    Enter your credentials to receive a 6-digit email OTP.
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
                        placeholder="you@example.com"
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
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-slate-800 disabled:opacity-60 transition"
                  >
                    {isLoading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Sending OTP...
                      </>
                    ) : (
                      <>
                        Continue with OTP <FaArrowRight className="text-xs" />
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="mb-5 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                    <FaEnvelopeOpenText className="h-5 w-5" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 m-0">
                    Verify OTP
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-0">
                    Enter the 6-digit code sent to{' '}
                    <strong className="text-slate-800">{otpChallenge.email}</strong>
                  </p>
                </div>

                {infoMessage && (
                  <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-emerald-700 text-center">
                    {infoMessage}
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-red-700 text-center"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleOtpSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-otp"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5 text-center"
                    >
                      6-Digit Verification Code
                    </label>
                    <input
                      id="login-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      placeholder="••••••"
                      value={otp}
                      onChange={handleOtpChange}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center font-mono text-2xl font-extrabold tracking-[0.5em] text-slate-900 placeholder-slate-300 outline-none focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10 transition"
                      required
                      autoFocus
                    />
                    <p className="mt-1.5 mb-0 text-center text-[11px] text-slate-400">
                      Code expires in {otpChallenge.expiresInMinutes} minutes
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || otp.length !== 6}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-slate-800 disabled:opacity-60 transition"
                  >
                    {isLoading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        Verify &amp; Sign in <FaArrowRight className="text-xs" />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-4 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={cancelOtp}
                    className="inline-flex items-center gap-1.5 font-semibold text-slate-500 hover:text-slate-800 transition"
                  >
                    <FaArrowLeft className="text-[10px]" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={cooldown > 0 || isLoading}
                    className="inline-flex items-center gap-1.5 font-semibold text-amber-600 hover:text-amber-700 disabled:text-slate-400 transition"
                  >
                    <FaRedo className="text-[10px]" />
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
