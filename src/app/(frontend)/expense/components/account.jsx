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
      { type: 'accountA', label: 'Account A', sub: 'To Home', balance: balances.accountA },
      { type: 'accountB', label: 'Account B', sub: 'To Me', balance: balances.accountB },
    ],
    [balances],
  );

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-3.5 sm:p-6 text-white shadow-md mb-4 sm:mb-5">
      <div className="absolute -right-14 -top-14 h-36 w-36 sm:h-48 sm:w-48 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 border border-white/15 text-amber-400">
              <FaWallet className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] sm:text-[11px] uppercase tracking-wider text-slate-300 m-0">
                Main Balance
              </p>
              <h3 className="text-xs sm:text-base font-bold m-0 truncate">Combined Funds</h3>
            </div>
          </div>
          <span className="text-base sm:text-2xl font-extrabold tracking-tight text-amber-400 shrink-0">
            ₹{balances.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {accounts.map((acc) => (
            <button
              key={acc.type}
              type="button"
              onClick={() => onAccountClick(acc.type)}
              className="text-left rounded-xl sm:rounded-2xl border border-white/15 bg-white/10 hover:bg-white/20 px-2.5 py-2 sm:px-4 sm:py-3 transition-all duration-150 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5"
            >
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-white m-0 truncate">
                  {acc.label} <span className="text-slate-300 font-normal hidden sm:inline">— {acc.sub}</span>
                </p>
                <p className="text-[9px] sm:text-[10px] text-amber-300/90 m-0 sm:hidden">{acc.sub}</p>
              </div>
              <p className="text-xs sm:text-base font-bold text-white m-0 truncate">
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
