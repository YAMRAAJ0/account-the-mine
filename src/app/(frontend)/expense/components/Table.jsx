'use client';
import React, { memo } from 'react';
import { formatDate, formatTime } from '../../components/dateformate';
import { FaEye } from 'react-icons/fa';
import { DeleteComponent, EditComponent } from '../../components/button';
import { MdFactCheck } from 'react-icons/md';

const formatINR = (val) =>
  Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Table({
  currentItems,
  confirmDelete,
  router,
  currentPage,
  itemsPerPage,
  handleView,
  handleCheckedChange,
}) {
  return (
    <>
      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-slate-100">
        {currentItems.length > 0 ? (
          currentItems.map((expense) => {
            const total =
              expense.addExpenseItems?.reduce((sum, item) => sum + (Number(item.amount) || 0), 0) || 0;
            const remaining = (Number(expense.initialBalanceAmount) || 0) - total;

            return (
              <div key={expense.id} className="p-3">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <input
                      checked={Boolean(expense.checked)}
                      onChange={() => handleCheckedChange(expense)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      type="checkbox"
                    />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 m-0 truncate">
                        {expense.nameOfExpense}
                      </p>
                      <p className="text-[10px] text-slate-400 m-0">
                        {formatDate(expense.expenseCreatedAt)} · {formatTime(expense.expenseCreatedAt)}
                      </p>
                    </div>
                  </div>
                  {expense.accountTransactions?.account && (
                    <span className="ui-pill bg-amber-50 text-amber-700 border border-amber-200/70 shrink-0">
                      {expense.accountTransactions.account}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-center rounded-xl bg-slate-50 border border-slate-100 p-2 mb-2">
                  <div>
                    <p className="text-[9px] uppercase text-slate-400 m-0">Initial</p>
                    <p className="text-[11px] font-bold text-emerald-700 m-0">
                      ₹{Number(expense.initialBalanceAmount || 0).toFixed(0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase text-slate-400 m-0">Used</p>
                    <p className="text-[11px] font-bold text-rose-700 m-0">₹{total.toFixed(0)}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase text-slate-400 m-0">Left</p>
                    <p className="text-[11px] font-bold text-indigo-700 m-0">₹{remaining.toFixed(0)}</p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleView(expense)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700"
                    title="View"
                  >
                    <FaEye className="w-3 h-3" />
                  </button>
                  <EditComponent router={router} route="/expense/edit" id={expense.id} />
                  <DeleteComponent confirmDelete={confirmDelete} transaction={expense} />
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-10 text-center text-xs text-slate-400">No expenses found.</div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3.5 text-center">
                <MdFactCheck className="w-4 h-4 mx-auto text-slate-400" />
              </th>
              <th className="px-3 py-3.5 text-center">#</th>
              <th className="px-4 py-3.5">Expense Name</th>
              <th className="px-4 py-3.5">Created</th>
              <th className="px-4 py-3.5 text-right">Initial</th>
              <th className="px-4 py-3.5 text-right">Total Used</th>
              <th className="px-4 py-3.5 text-right">Remaining</th>
              <th className="px-4 py-3.5 text-center">Account</th>
              <th className="px-4 py-3.5 text-center">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">
            {currentItems.length > 0 ? (
              currentItems.map((expense, index) => {
                const total =
                  expense.addExpenseItems?.reduce(
                    (sum, item) => sum + (Number(item.amount) || 0),
                    0,
                  ) || 0;
                const remaining = (Number(expense.initialBalanceAmount) || 0) - total;

                return (
                  <tr key={expense.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 text-center">
                      <input
                        checked={Boolean(expense.checked)}
                        onChange={() => handleCheckedChange(expense)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        type="checkbox"
                      />
                    </td>
                    <td className="px-3 py-3.5 text-center text-slate-400 font-medium">
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {expense.nameOfExpense}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="text-slate-700 font-medium">{formatDate(expense.expenseCreatedAt)}</span>
                      <span className="block text-xs text-slate-400">{formatTime(expense.expenseCreatedAt)}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <span className="ui-pill bg-emerald-50 text-emerald-700">+ ₹{formatINR(expense.initialBalanceAmount)}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <span className="ui-pill bg-rose-50 text-rose-700">- ₹{formatINR(total)}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <span className="ui-pill bg-indigo-50 text-indigo-700">₹{formatINR(remaining)}</span>
                    </td>
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      {expense.accountTransactions?.account ? (
                        <span className="ui-pill bg-amber-50 text-amber-700 border border-amber-200/70">
                          {expense.accountTransactions.account}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleView(expense)}
                          title="View Details"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white hover:border-sky-600 transition-all duration-150"
                        >
                          <FaEye className="w-3.5 h-3.5" />
                        </button>
                        <EditComponent router={router} route="/expense/edit" id={expense.id} />
                        <DeleteComponent confirmDelete={confirmDelete} transaction={expense} />
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-slate-400">
                  No expenses found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default memo(Table);
