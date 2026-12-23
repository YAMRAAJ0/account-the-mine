'use client';
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { FaUsers, FaExchangeAlt, FaUserPlus, FaReceipt, FaArrowRight } from 'react-icons/fa';

export default function ClientHubPage() {
  const [role, setRole] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('user');
      if (raw) setRole(JSON.parse(raw)?.role || null);
    } catch {}
  }, []);

  const options = useMemo(() => {
    if (role === 'guest') {
      return [
        {
          title: 'Add Client Account',
          desc: 'Register a new client with license and location details.',
          href: '/client/account/add',
          icon: FaUserPlus,
          badge: 'bg-indigo-50 text-indigo-600 border-indigo-100',
        },
        {
          title: 'Add Client Voucher',
          desc: 'Create a new voucher entry and download PDF receipt.',
          href: '/client/transaction/add-voucher',
          icon: FaReceipt,
          badge: 'bg-amber-50 text-amber-600 border-amber-100',
        },
      ];
    }

    return [
      {
        title: 'Client Accounts',
        desc: 'View, add, edit, and search all registered client accounts.',
        href: '/client/account',
        icon: FaUsers,
        badge: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      },
      {
        title: 'Client Transactions',
        desc: 'Manage vouchers, working stages, payment status, and PDFs.',
        href: '/client/transaction',
        icon: FaExchangeAlt,
        badge: 'bg-amber-50 text-amber-600 border-amber-100',
      },
    ];
  }, [role]);

  return (
    <div className="ui-page page-enter">
      <div className="mb-6">
        <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 mb-2">
          Clients
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 m-0">
          Client Management
        </h1>
        <p className="text-sm text-slate-500 mt-1 mb-0">
          Choose what you want to open.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 sm:gap-4">
        {options.map(({ title, desc, href, icon: Icon, badge }) => (
          <Link
            key={href}
            href={href}
            className="ui-dashboard-card group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 no-underline shadow-sm active:scale-[0.98]"
          >
            <div>
              <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border ${badge}`}>
                <Icon className="h-4 w-4" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 m-0 group-hover:text-indigo-700 transition">
                {title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-0">{desc}</p>
            </div>

            <div className="mt-4 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-indigo-600 transition">
              <span>Open</span>
              <FaArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
