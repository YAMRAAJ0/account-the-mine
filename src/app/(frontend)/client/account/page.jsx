'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { FaEye, FaSearch, FaUsers, FaAngleLeft, FaAngleRight, FaTimes } from 'react-icons/fa';
import { DeleteComponent, EditComponent, AddComponent } from '../../components/button';
import { formatDate, formatTime } from '../../components/dateformate';
import AppLoader from '../../components/AppLoader';

const ITEMS_PER_PAGE = 10;

const ViewClientAccount = () => {
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);
  const [allAccounts, setAllAccounts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [serverPage, setServerPage] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);
  const [hasNextServerPage, setHasNextServerPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accountToConfirmDelete, setAccountToConfirmDelete] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        setUserRole(parsed.role);
        if (!['admin', 'manager', 'staff'].includes(parsed.role)) {
          setError('You do not have permission. Redirecting...');
          setTimeout(() => {
            localStorage.clear();
            router.push('/api/logout');
          }, 1500);
        }
      } catch {
        setError('Login again.');
      }
    } else {
      setUserRole('unauthorized');
      setLoading(false);
    }
  }, [router]);

  const fetchAccounts = useCallback(async (pageToLoad = 1) => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/client-accounts?limit=100&page=${pageToLoad}`);
      setAllAccounts(res.data.docs || []);
      setTotalDocs(res.data.totalDocs ?? (res.data.docs?.length || 0));
      setHasNextServerPage(Boolean(res.data.hasNextPage));
      setServerPage(pageToLoad);
      setCurrentPage(1);
    } catch {
      setError('Failed to fetch client accounts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (['admin', 'manager', 'staff'].includes(userRole)) {
      fetchAccounts();
    }
  }, [userRole, fetchAccounts]);

  const filteredAccounts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return allAccounts;
    return allAccounts.filter(
      (acc) =>
        acc.clientName?.toLowerCase().includes(query) ||
        acc.clientMobile?.toLowerCase().includes(query) ||
        acc.query_license?.toLowerCase().includes(query),
    );
  }, [allAccounts, searchTerm]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredAccounts.length / ITEMS_PER_PAGE)),
    [filteredAccounts.length],
  );

  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAccounts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredAccounts, currentPage]);

  const handleSearch = useCallback((e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }, []);

  const deleteAccount = useCallback(async (id) => {
    try {
      await axios.delete(`/api/client-accounts/${id}`);
      setAllAccounts((prev) => prev.filter((acc) => acc.id !== id));
      setMessage('Account deleted successfully.');
    } catch {
      setMessage('Failed to delete account.');
    } finally {
      setAccountToConfirmDelete(null);
      setTimeout(() => setMessage(''), 3000);
    }
  }, []);

  const confirmDelete = useCallback((acc) => {
    setAccountToConfirmDelete(acc);
    setMessage(`Are you sure you want to delete "${acc.clientName}"?`);
  }, []);

  const cancelDelete = useCallback(() => {
    setAccountToConfirmDelete(null);
    setMessage('');
  }, []);

  const handleView = useCallback((acc) => {
    setSelectedAccount(acc);
    setShowModal(true);
  }, []);

  const closeModal = useCallback(() => setShowModal(false), []);

  const paginationButtons = useMemo(() => {
    const pages = [];
    if (totalPages <= 1) return pages;
    if (currentPage > 1) {
      pages.push(
        <button
          key="prev"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          onClick={() => setCurrentPage((p) => p - 1)}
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
            className={`min-w-[36px] rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
              i === currentPage
                ? 'bg-slate-900 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
            onClick={() => setCurrentPage(i)}
          >
            {i}
          </button>,
        );
      }
    }
    if (currentPage < totalPages) {
      pages.push(
        <button
          key="next"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          onClick={() => setCurrentPage((p) => p + 1)}
        >
          Next <FaAngleRight />
        </button>,
      );
    }
    return pages;
  }, [currentPage, totalPages]);

  if (loading || userRole === null) {
    return <AppLoader label="Loading client accounts..." />;
  }

  if (!['admin', 'manager', 'staff'].includes(userRole)) {
    return (
      <div className="ui-page">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center font-semibold text-red-700">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="ui-page page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-indigo-600 text-white shadow-sm">
              <FaUsers className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 m-0 truncate">Client Accounts</h1>
              <p className="text-[11px] sm:text-xs text-slate-500 m-0">{totalDocs} clients</p>
            </div>
          </div>
          <div className="md:hidden shrink-0">
            <AddComponent router={router} route="/client/account/add" title="Add" />
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="ui-search w-full md:w-72">
            <FaSearch className="text-slate-400 shrink-0 text-xs" />
            <input
              type="text"
              placeholder="Search name, mobile, license..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <div className="hidden md:block">
            <AddComponent router={router} route="/client/account/add" title="Add Client" />
          </div>
        </div>
      </div>

      {/* Inline Alert */}
      {message && (
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4 mb-5 text-sm font-medium ${
            accountToConfirmDelete
              ? 'border-amber-200 bg-amber-50 text-amber-800'
              : message.includes('success')
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <span>{message}</span>
          {accountToConfirmDelete && (
            <div className="flex gap-2 shrink-0">
              <button
                className="rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition"
                onClick={() => deleteAccount(accountToConfirmDelete.id)}
              >
                Confirm Delete
              </button>
              <button
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                onClick={cancelDelete}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {/* Mobile Card List */}
      <div className="md:hidden space-y-2.5">
        {currentItems.length > 0 ? (
          currentItems.map((acc) => (
            <div key={acc.id} className="ui-card p-3">
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 m-0 truncate capitalize">{acc.clientName}</p>
                  <p className="text-[11px] text-slate-500 m-0">{acc.clientMobile || 'No mobile'}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleView(acc)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700"
                    title="View"
                  >
                    <FaEye className="w-3 h-3" />
                  </button>
                  <EditComponent router={router} route="/client/account/edit" id={acc.id} />
                  <DeleteComponent confirmDelete={confirmDelete} transaction={acc} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500">
                {acc.query_license && (
                  <span className="ui-pill bg-slate-100 text-slate-700">Lic: {acc.query_license}</span>
                )}
                {acc.near_village && (
                  <span className="ui-pill bg-indigo-50 text-indigo-700 capitalize">{acc.near_village}</span>
                )}
                <span className="ml-auto text-slate-400">{formatDate(acc.clientCreatedAt)}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="ui-card py-10 text-center text-xs text-slate-400">
            No client accounts found.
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
                <th className="px-4 py-3.5">Client Name</th>
                <th className="px-4 py-3.5">Mobile</th>
                <th className="px-4 py-3.5">Query License</th>
                <th className="px-4 py-3.5">Village</th>
                <th className="px-4 py-3.5">Created</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {currentItems.length > 0 ? (
                currentItems.map((acc, i) => (
                  <tr key={acc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 text-center text-slate-400 font-medium">
                      {(currentPage - 1) * ITEMS_PER_PAGE + i + 1}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 capitalize">{acc.clientName}</td>
                    <td className="px-4 py-3.5 text-slate-600">{acc.clientMobile || '—'}</td>
                    <td className="px-4 py-3.5">
                      {acc.query_license ? (
                        <span className="ui-pill bg-slate-100 text-slate-700">{acc.query_license}</span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 capitalize">{acc.near_village || '—'}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="text-slate-700 font-medium">{formatDate(acc.clientCreatedAt)}</span>
                      <span className="block text-xs text-slate-400">{formatTime(acc.clientCreatedAt)}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleView(acc)}
                          title="View Details"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white hover:border-sky-600 transition-all duration-150"
                        >
                          <FaEye className="w-3.5 h-3.5" />
                        </button>
                        <EditComponent router={router} route="/client/account/edit" id={acc.id} />
                        <DeleteComponent confirmDelete={confirmDelete} transaction={acc} />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                    No client accounts found.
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
              onClick={() => fetchAccounts(serverPage - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Prev 100
            </button>
          )}
          {paginationButtons}
          {hasNextServerPage && (
            <button
              type="button"
              onClick={() => fetchAccounts(serverPage + 1)}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
            >
              Next 100
            </button>
          )}
        </div>
      )}

      {/* Details Modal */}
      {showModal && selectedAccount && (
        <div
          className="fixed inset-0 z-[1100] bg-slate-950/60 backdrop-blur-xs flex justify-center items-center p-3"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col page-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 bg-slate-900 text-white px-3.5 py-2.5 shrink-0">
              <h2 className="text-sm sm:text-base font-bold m-0 truncate">Client Account Details</h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white transition shrink-0"
              >
                <FaTimes className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-3 overflow-y-auto space-y-2.5 bg-slate-50">
              {/* Primary Client Identity Card */}
              <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-extrabold text-slate-900 m-0 capitalize truncate">
                    {selectedAccount.clientName || 'N/A'}
                  </p>
                  <p className="text-[11px] text-slate-500 m-0 mt-0.5">
                    {selectedAccount.clientMobile || 'No mobile'}
                  </p>
                </div>
                <span className="rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 px-2.5 py-0.5 text-[10px] font-bold shrink-0">
                  {formatDate(selectedAccount.clientCreatedAt)}
                </span>
              </div>

              {/* Compact 2-Column Metadata Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  ['Query License', selectedAccount.query_license || 'N/A'],
                  ['Mining License', selectedAccount.mining_license || 'N/A'],
                  ['Village', selectedAccount.near_village || 'N/A'],
                  ['Tehsil', selectedAccount.tehsil || 'N/A'],
                  ['District', selectedAccount.district || 'N/A'],
                  ['State', selectedAccount.state || 'N/A'],
                  ['Country', selectedAccount.country || 'N/A'],
                  ['Created Time', formatTime(selectedAccount.clientCreatedAt)],
                ].map(([label, val]) => (
                  <div key={label} className="rounded-xl bg-white border border-slate-200/80 p-2.5 min-w-0">
                    <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-slate-400 m-0">{label}</p>
                    <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5 mb-0 capitalize truncate">{val}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewClientAccount;
