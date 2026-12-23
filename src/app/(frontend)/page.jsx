'use client';
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { cardData } from './dashboarddata';
import { FaShieldAlt } from 'react-icons/fa';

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
    <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-4 sm:py-6 page-enter">
      {/* Compact Hero Banner */}
      <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-3.5 py-3 sm:p-6 text-white shadow-md mb-3.5 sm:mb-5">
        <div className="absolute -right-12 -top-12 h-32 w-32 sm:h-48 sm:w-48 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-2xl font-extrabold tracking-tight m-0 capitalize truncate">
                {greeting}, {username}
              </h1>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 border border-white/15 px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-amber-300">
                <FaShieldAlt className="text-[8px]" />
                {role ? role.toUpperCase() : 'USER'}
              </span>
            </div>
            <p className="hidden sm:block text-slate-300 text-sm mt-1 mb-0">
              Manage accounts, cash ledgers, transactions, and expenses.
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-center">
              <p className="text-[10px] uppercase tracking-wider text-slate-300 m-0">Modules</p>
              <p className="text-base font-bold text-amber-400 m-0">{cards.length}</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-center">
              <p className="text-[10px] uppercase tracking-wider text-slate-300 m-0">Today</p>
              <p className="text-xs font-semibold text-white m-0">
                {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Section Header */}
      <div className="flex items-center justify-between mb-2.5">
        <h2 className="text-xs sm:text-sm font-bold text-slate-800 m-0">Quick Access</h2>
        <span className="text-[10px] sm:text-[11px] text-slate-400">{cards.length} modules</span>
      </div>

      {/* Compact Module Grid (icon top, text bottom) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {cards.map((item, i) => {
          const accent = ACCENT_STYLES[i % ACCENT_STYLES.length];
          return (
            <Link
              key={item.path + item.title}
              href={item.path}
              className="ui-dashboard-card group flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-3 sm:px-3 sm:py-4 no-underline shadow-sm active:scale-[0.98]"
            >
              <div
                className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border ${accent} transition group-hover:scale-105 [&>svg]:w-4 [&>svg]:h-4`}
              >
                {item.icon}
              </div>
              <h3 className="text-[11px] sm:text-xs font-bold text-slate-800 leading-tight m-0 group-hover:text-indigo-700 transition">
                {item.title}
              </h3>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;
