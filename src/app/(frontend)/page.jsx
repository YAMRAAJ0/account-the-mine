'use client';
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { cardData } from './dashboarddata';
import { FaArrowRight, FaShieldAlt } from 'react-icons/fa';

const ACCENT_STYLES = [
  'bg-indigo-50 text-indigo-600 border-indigo-100',
  'bg-amber-50 text-amber-600 border-amber-100',
  'bg-emerald-50 text-emerald-600 border-emerald-100',
  'bg-sky-50 text-sky-600 border-sky-100',
  'bg-rose-50 text-rose-600 border-rose-100',
  'bg-slate-100 text-slate-700 border-slate-200',
];

const Dashboard = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) setUser(JSON.parse(stored));
    } catch {}
  }, []);

  const role = user?.role || '';
  const username = useMemo(() => (user?.email ? user.email.split('@')[0] : 'there'), [user]);
  const cards = useMemo(() => cardData[role] || [], [role]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 page-enter">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-7 sm:p-9 text-white shadow-lg mb-8">
        <div
          className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber-500/20 blur-3xl pointer-events-none"
        />
        <div
          className="absolute -left-20 -bottom-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-amber-300 mb-3">
              <FaShieldAlt className="text-[11px]" />
              {role ? `${role.toUpperCase()} WORKSPACE` : 'LEDGER WORKSPACE'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight m-0 capitalize">
              {greeting}, {username}
            </h1>
            <p className="text-slate-300 text-sm sm:text-base mt-1.5 mb-0">
              Manage accounts, cash ledgers, transactions, and expenses from one place.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 text-center">
              <p className="text-[11px] uppercase tracking-wider text-slate-300 m-0">Modules</p>
              <p className="text-xl font-bold text-amber-400 m-0">{cards.length}</p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 text-center">
              <p className="text-[11px] uppercase tracking-wider text-slate-300 m-0">Today</p>
              <p className="text-sm font-semibold text-white m-0">
                {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-800 m-0">Quick Access</h2>
        <span className="text-xs text-slate-500">Click any module to open instantly</span>
      </div>

      {/* Module Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((item, i) => {
          const accent = ACCENT_STYLES[i % ACCENT_STYLES.length];
          return (
            <Link
              key={item.path + item.title}
              href={item.path}
              prefetch={false}
              className="ui-dashboard-card group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 no-underline shadow-sm"
            >
              <div>
                <div className={`mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border ${accent} transition group-hover:scale-105 [&>svg]:w-7 [&>svg]:h-7`}>
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900 m-0 group-hover:text-indigo-700 transition">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-500 mt-1.5 mb-0">{item.text}</p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-indigo-600 transition">
                <span>Open module</span>
                <FaArrowRight className="transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;
