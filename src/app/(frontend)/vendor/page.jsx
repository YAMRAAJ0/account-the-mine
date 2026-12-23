'use client';
import React from 'react';
import Link from 'next/link';
import { FaTruck, FaExchangeAlt, FaArrowRight } from 'react-icons/fa';

const OPTIONS = [
  {
    title: 'Vendor Accounts',
    desc: 'View, add, edit, and search all registered vendor accounts.',
    href: '/vendor/account',
    icon: FaTruck,
    badge: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  {
    title: 'Vendor Transactions',
    desc: 'Manage vendor bills, working stages, payment status, and reports.',
    href: '/vendor/transaction',
    icon: FaExchangeAlt,
    badge: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
];

export default function VendorHubPage() {
  return (
    <div className="ui-page page-enter">
      <div className="mb-6">
        <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 mb-2">
          Vendors
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 m-0">
          Vendor Management
        </h1>
        <p className="text-sm text-slate-500 mt-1 mb-0">
          Choose what you want to open.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {OPTIONS.map(({ title, desc, href, icon: Icon, badge }) => (
          <Link
            key={href}
            href={href}
            className="ui-dashboard-card group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 no-underline shadow-sm active:scale-[0.98]"
          >
            <div>
              <div className={`mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border ${badge}`}>
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 m-0 group-hover:text-amber-700 transition">
                {title}
              </h2>
              <p className="text-sm text-slate-500 mt-1.5 mb-0">{desc}</p>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-amber-600 transition">
              <span>Open</span>
              <FaArrowRight className="transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
