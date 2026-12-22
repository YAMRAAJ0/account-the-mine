'use client';
import React, { memo, useMemo } from 'react';
import { FaWallet } from 'react-icons/fa';

function Account({ expense, onAccountClick }) {
  const balances = useMemo(
    () =>
      (expense || []).reduce(
        (acc, exp) => {
          const account = exp.accountTransactions?.account;
          const amount = parseFloat(exp.accountTransactions?.amount) || 0;
          if (account === 'accountA') acc.accountA += amount;
          if (account === 'accountB') acc.accountB += amount;
          acc.total += amount;
          return acc;
        },
        { accountA: 0, accountB: 0, total: 0 },
      ),
    [expense],
  );

  const accounts = useMemo(
    () => [
      { type: 'accountA', label: 'Account A — To Home', balance: balances.accountA },
      { type: 'accountB', label: 'Account B — To Me', balance: balances.accountB },
    ],
    [balances],
  );

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-6 sm:p-7 text-white shadow-lg mb-6">
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 border border-white/15 text-amber-400">
              <FaWallet />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-300 m-0">Main Account Balance</p>
              <h3 className="text-lg font-bold m-0">Total Combined Funds</h3>
            </div>
          </div>
          <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-amber-400">
            ₹{balances.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {accounts.map((acc) => (
            <button
              key={acc.type}
              type="button"
              onClick={() => onAccountClick(acc.type)}
              className="text-left rounded-2xl border border-white/15 bg-white/10 hover:bg-white/20 px-4 py-3.5 transition-all duration-150 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-300 m-0">{acc.label}</p>
                <p className="text-[11px] text-amber-300/90 mt-0.5 mb-0">Click to filter</p>
              </div>
              <p className="text-lg font-bold text-white m-0">
                ₹{acc.balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default memo(Account);
