'use client';
import React, { memo, useCallback, useState } from 'react';
import { FaSearch, FaCheckSquare, FaTimes } from 'react-icons/fa';
import { AddComponent } from '../../components/button';

function Header({
  router,
  searchTerm,
  handleSearch,
  setShowCheckedModal,
  checkedExpenses,
  message: externalMessage,
  setMessage: externalSetMessage,
  clearAccountFilter,
  selectedAccount,
}) {
  const [localMessage, setLocalMessage] = useState('');
  const message = externalMessage ?? localMessage;
  const setMessage = externalSetMessage ?? setLocalMessage;

  const handleShowChecked = useCallback(() => {
    if (checkedExpenses?.length > 0) {
      setShowCheckedModal(true);
      setMessage('');
    } else {
      setMessage('Select at least one expense first.');
      setTimeout(() => setMessage(''), 2500);
    }
  }, [checkedExpenses, setShowCheckedModal, setMessage]);

  return (
    <div className="mb-3.5 sm:mb-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 sm:gap-3">
        {/* Title row + mobile Add button */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h4 className="font-extrabold text-sm sm:text-lg text-slate-900 m-0">All Expenses</h4>
            <p className="text-[10px] sm:text-xs text-slate-500 m-0">
              {selectedAccount ? `Filtered: ${selectedAccount}` : 'Showing all accounts'}
            </p>
          </div>
          <div className="lg:hidden shrink-0">
            <AddComponent title="Add" router={router} route="/expense/add" />
          </div>
        </div>

        {/* Search + Checked + Filter + Desktop Add */}
        <div className="flex items-center gap-2 flex-wrap lg:flex-nowrap">
          <div className="ui-search flex-1 min-w-[140px] lg:w-64 lg:flex-none">
            <FaSearch className="text-slate-400 shrink-0 text-xs" />
            <input
              type="text"
              placeholder="Search expense..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>

          <button
            type="button"
            onClick={handleShowChecked}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-[11px] sm:text-xs font-semibold text-indigo-700 hover:bg-indigo-600 hover:text-white transition"
          >
            <FaCheckSquare />
            <span>Checked ({checkedExpenses?.length || 0})</span>
          </button>

          {selectedAccount && (
            <button
              type="button"
              onClick={clearAccountFilter}
              className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[11px] sm:text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              <FaTimes /> Clear
            </button>
          )}

          <div className="hidden lg:block shrink-0">
            <AddComponent title="Add Expense" router={router} route="/expense/add" />
          </div>
        </div>
      </div>

      {message && (
        <p className="mt-2 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1 inline-block m-0">
          {message}
        </p>
      )}
    </div>
  );
}

export default memo(Header);
