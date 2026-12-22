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
    <div className="mb-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h4 className="font-extrabold text-lg text-slate-900 m-0">All Expenses</h4>
          <p className="text-xs text-slate-500 m-0">
            {selectedAccount ? `Filtered by ${selectedAccount}` : 'Showing all accounts'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
          <div className="ui-search w-full sm:w-64">
            <FaSearch className="text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search expense name..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>

          <button
            type="button"
            onClick={handleShowChecked}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-600 hover:text-white transition"
          >
            <FaCheckSquare />
            Show Checked ({checkedExpenses?.length || 0})
          </button>

          {selectedAccount && (
            <button
              type="button"
              onClick={clearAccountFilter}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              <FaTimes /> Clear Filter
            </button>
          )}

          <AddComponent title="Add Expense" router={router} route="/expense/add" />
        </div>
      </div>

      {message && (
        <p className="mt-2 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 inline-block m-0">
          {message}
        </p>
      )}
    </div>
  );
}

export default memo(Header);
