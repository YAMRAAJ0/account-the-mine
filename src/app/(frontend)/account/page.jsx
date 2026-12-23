'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Modal, Button, Alert } from 'react-bootstrap';
import AppLoader from '../components/AppLoader';
import { FaEye, FaSearch, FaAngleLeft, FaAngleRight, FaWallet, FaArrowDown, FaArrowUp, FaCheckCircle } from 'react-icons/fa';
import { DeleteComponent, EditComponent, AddComponent } from '../components/button';
import ViewDetail from './components/view';
import axios from 'axios';
import './style.css';
import { formatDate, formatTime } from '../components/dateformate';

const ITEMS_PER_PAGE = 10;

const calculateAccountTotals = (expense) => {
  const used = expense?.addExpenseItems?.reduce((sum, item) => sum + (Number(item?.amount) || 0), 0) || 0;
  const received = Number(expense?.initialBalanceAmount) || 0;
  return { received, used, remaining: received - used };
};

const formatINR = (val) =>
  Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ViewExpense = () => {
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [serverPage, setServerPage] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);
  const [hasNextServerPage, setHasNextServerPage] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [allExpenses, setAllExpenses] = useState([]);

  useEffect(() => {
    try {
      const userData = localStorage.getItem('user');
      if (!userData) {
        setError('No user data found. Redirecting...');
        setTimeout(() => {
          localStorage.clear();
          window.location.href = '/api/logout';
        }, 1500);
        return;
      }
      const parsedUser = JSON.parse(userData);
      setUserRole(parsedUser.role);
      if (parsedUser.role !== 'admin' && parsedUser.role !== 'manager') {
        setError('You do not have permission. Redirecting...');
        setTimeout(() => {
          localStorage.clear();
          window.location.href = '/api/logout';
        }, 1500);
      }
    } catch (e) {
      console.error('Failed to parse user data from localStorage:', e);
      setError('Error processing user data. Please try logging in again.');
      setTimeout(() => {
        localStorage.clear();
        window.location.href = '/api/logout';
      }, 1500);
    }
  }, []);

  const fetchExpenses = useCallback(async (pageToLoad = 1) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`/api/account?limit=100&page=${pageToLoad}`);
      setAllExpenses(response.data.docs || []);
      setTotalDocs(response.data.totalDocs ?? (response.data.docs?.length || 0));
      setHasNextServerPage(Boolean(response.data.hasNextPage));
      setServerPage(pageToLoad);
      setCurrentPage(1);
    } catch (err) {
      console.error('Failed to fetch expenses:', err);
      setError(`Error fetching accounts: ${err.message || 'Please try again.'}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (userRole === 'admin' || userRole === 'manager') {
      fetchExpenses();
    }
  }, [userRole, fetchExpenses]);

  const enrichedExpenses = useMemo(
    () => allExpenses.map((expense) => ({ ...expense, ...calculateAccountTotals(expense) })),
    [allExpenses],
  );

  const filteredExpenses = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return enrichedExpenses;
    return enrichedExpenses.filter((expense) =>
      (expense.nameOfAccount || '').toLowerCase().includes(query),
    );
  }, [enrichedExpenses, searchTerm]);

  const summary = useMemo(
    () =>
      filteredExpenses.reduce(
        (acc, exp) => {
          acc.received += exp.received;
          acc.used += exp.used;
          acc.remaining += exp.remaining;
          return acc;
        },
        { received: 0, used: 0, remaining: 0 },
      ),
    [filteredExpenses],
  );

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredExpenses.length / ITEMS_PER_PAGE)),
    [filteredExpenses.length],
  );

  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredExpenses.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredExpenses, currentPage]);

  const handleSearch = useCallback((e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }, []);

  const handleView = useCallback((expense) => {
    setSelectedExpense({
      ...expense,
      totalExpense: expense.used,
      remainingAmount: expense.remaining,
    });
    setShowModal(true);
  }, []);

  const confirmDelete = useCallback((txn) => {
    setTransactionToDelete(txn);
    setShowDeleteModal(true);
  }, []);

  const handleCancelDelete = useCallback(() => {
    setShowDeleteModal(false);
    setTransactionToDelete(null);
  }, []);

  const handleDelete = useCallback(async () => {
    if (!transactionToDelete) return;
    try {
      setDeleting(true);
      const response = await axios.delete(`/api/account/${transactionToDelete.id}`);
      if (response.status === 200) {
        const deletedId = transactionToDelete.id;
        setAllExpenses((prev) => prev.filter((exp) => exp.id !== deletedId));
        setShowDeleteModal(false);
        setTransactionToDelete(null);
        setError(null);
      }
    } catch (err) {
      console.error('Error deleting transaction:', err);
      setError('Failed to delete account. Please try again.');
    } finally {
      setDeleting(false);
    }
  }, [transactionToDelete]);

  const handlePageChange = useCallback((page) => setCurrentPage(page), []);

  const paginationButtons = useMemo(() => {
    const pages = [];
    if (totalPages <= 1) return pages;

    if (currentPage > 1) {
      pages.push(
        <button
          key="prev"
          onClick={() => handlePageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
        >
          <FaAngleLeft /> Prev
        </button>,
      );
    }

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
        pages.push(
          <button
            key={i}
            onClick={() => handlePageChange(i)}
            className={`min-w-[36px] rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
              i === currentPage
                ? 'bg-slate-900 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {i}
          </button>,
        );
      } else if (
        (i === currentPage - 2 && currentPage > 3) ||
        (i === currentPage + 2 && currentPage < totalPages - 2)
      ) {
        pages.push(
          <span key={`ellipsis-${i}`} className="px-1 text-slate-400">
            …
          </span>,
        );
      }
    }

    if (currentPage < totalPages) {
      pages.push(
        <button
          key="next"
          onClick={() => handlePageChange(currentPage + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
        >
          Next <FaAngleRight />
        </button>,
      );
    }
    return pages;
  }, [currentPage, totalPages, handlePageChange]);

  if (loading || userRole === null) {
    return <AppLoader label="Loading cash management accounts..." />;
  }

  if (userRole !== 'admin' && userRole !== 'manager') {
    return (
      <div className="ui-page">
        <Alert variant="danger" className="text-center">{error}</Alert>
      </div>
    );
  }

  return (
    <div className="ui-page page-enter">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-slate-900 text-amber-400 shadow-sm">
              <FaWallet className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 m-0 truncate">
                Cash Management
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 m-0">{totalDocs} accounts</p>
            </div>
          </div>
          <div className="md:hidden shrink-0">
            <AddComponent title="Add Cash" router={router} route="/account/add" />
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="ui-search w-full md:w-72">
            <FaSearch className="text-slate-400 shrink-0 text-xs" />
            <input
              type="text"
              placeholder="Search account name..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <div className="hidden md:block">
            <AddComponent title="Add Cash" router={router} route="/account/add" />
          </div>
        </div>
      </div>

      {/* Compact KPI Stat Cards (3-across even on mobile!) */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4">
        <div className="ui-stat-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div className="min-w-0">
            <p className="text-[9px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 m-0 truncate">
              Received
            </p>
            <p className="text-xs sm:text-2xl font-extrabold text-slate-900 mt-0.5 mb-0 truncate">
              ₹{formatINR(summary.received)}
            </p>
          </div>
          <div className="hidden sm:flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
            <FaArrowDown />
          </div>
        </div>

        <div className="ui-stat-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div className="min-w-0">
            <p className="text-[9px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 m-0 truncate">
              Used
            </p>
            <p className="text-xs sm:text-2xl font-extrabold text-slate-900 mt-0.5 mb-0 truncate">
              ₹{formatINR(summary.used)}
            </p>
          </div>
          <div className="hidden sm:flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 shrink-0">
            <FaArrowUp />
          </div>
        </div>

        <div className="ui-stat-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div className="min-w-0">
            <p className="text-[9px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 m-0 truncate">
              Remaining
            </p>
            <p className="text-xs sm:text-2xl font-extrabold text-indigo-700 mt-0.5 mb-0 truncate">
              ₹{formatINR(summary.remaining)}
            </p>
          </div>
          <div className="hidden sm:flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
            <FaCheckCircle />
          </div>
        </div>
      </div>

      {error && <Alert variant="danger" className="text-center mb-4">{error}</Alert>}

      {/* Mobile Card List */}
      <div className="md:hidden space-y-2.5">
        {currentItems.length > 0 ? (
          currentItems.map((expense) => (
            <div key={expense.id} className="ui-card p-3">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 m-0 truncate">{expense.nameOfAccount}</p>
                  <p className="text-[10px] text-slate-400 m-0">
                    {formatDate(expense.expenseCreatedAt)} · {formatTime(expense.expenseCreatedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleView(expense)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700"
                  >
                    <FaEye className="w-3 h-3" />
                  </button>
                  <EditComponent router={router} route="/account/edit" id={expense.id} />
                  <DeleteComponent confirmDelete={confirmDelete} transaction={expense} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center rounded-xl bg-slate-50 border border-slate-100 p-2">
                <div>
                  <p className="text-[9px] uppercase text-slate-400 m-0">Received</p>
                  <p className="text-[11px] font-bold text-emerald-700 m-0">₹{formatINR(expense.received)}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase text-slate-400 m-0">Used</p>
                  <p className="text-[11px] font-bold text-rose-700 m-0">₹{formatINR(expense.used)}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase text-slate-400 m-0">Left</p>
                  <p className="text-[11px] font-bold text-indigo-700 m-0">₹{formatINR(expense.remaining)}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="ui-card py-10 text-center text-xs text-slate-400">
            No cash management accounts found.
          </div>
        )}
      </div>

      {/* Desktop Table Card */}
      <div className="hidden md:block ui-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5 text-center">#</th>
                <th className="px-4 py-3.5">Account / Client</th>
                <th className="px-4 py-3.5">Date &amp; Time</th>
                <th className="px-4 py-3.5 text-right">Received</th>
                <th className="px-4 py-3.5 text-right">Used</th>
                <th className="px-4 py-3.5 text-right">Remaining</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {currentItems.length > 0 ? (
                currentItems.map((expense, index) => (
                  <tr key={expense.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 text-center text-slate-400 font-medium">
                      {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900 m-0">{expense.nameOfAccount}</p>
                      {expense.description && (
                        <p className="text-xs text-slate-500 truncate max-w-xs m-0">{expense.description}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="text-slate-700 font-medium">{formatDate(expense.expenseCreatedAt)}</span>
                      <span className="block text-xs text-slate-400">{formatTime(expense.expenseCreatedAt)}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <span className="ui-pill bg-emerald-50 text-emerald-700">₹{formatINR(expense.received)}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <span className="ui-pill bg-rose-50 text-rose-700">₹{formatINR(expense.used)}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <span className="ui-pill bg-indigo-50 text-indigo-700">₹{formatINR(expense.remaining)}</span>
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
                        <EditComponent router={router} route="/account/edit" id={expense.id} />
                        <DeleteComponent confirmDelete={confirmDelete} transaction={expense} />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                    No cash management accounts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(paginationButtons.length > 0 || serverPage > 1 || hasNextServerPage) && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
          {serverPage > 1 && (
            <button
              type="button"
              onClick={() => fetchExpenses(serverPage - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Prev 100
            </button>
          )}
          {paginationButtons}
          {hasNextServerPage && (
            <button
              type="button"
              onClick={() => fetchExpenses(serverPage + 1)}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
            >
              Next 100
            </button>
          )}
        </div>
      )}

      <Modal show={showDeleteModal} onHide={handleCancelDelete} centered>
        <Modal.Header closeButton>
          <Modal.Title className="text-base font-bold text-slate-900">Delete Account</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-sm text-slate-600 mb-3">Are you sure you want to permanently delete this account?</p>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-sm space-y-1">
            <div><strong className="text-slate-700">Account:</strong> {transactionToDelete?.nameOfAccount}</div>
            <div><strong className="text-slate-700">Received:</strong> ₹{formatINR(transactionToDelete?.received)}</div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={handleCancelDelete} disabled={deleting}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </Modal.Footer>
      </Modal>

      <ViewDetail showModal={showModal} setShowModal={setShowModal} selectedExpense={selectedExpense} />
    </div>
  );
};

export default ViewExpense;
