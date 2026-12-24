'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  FaExchangeAlt,
  FaSearch,
  FaPlus,
  FaEye,
  FaEdit,
  FaTrash,
  FaTimes,
  FaTruck,
  FaUserTie,
  FaFileInvoice,
  FaCheckCircle,
  FaTimesCircle,
  FaWrench,
  FaAngleLeft,
  FaAngleRight,
} from 'react-icons/fa';
import { formatDate, formatTime } from '../components/dateformate';
import AppLoader from '../components/AppLoader';

const ITEMS_PER_PAGE = 15;

const AllTransactionsPage = () => {
  const [userRole, setUserRole] = useState(null);
  const [clientTx, setClientTx] = useState([]);
  const [vendorTx, setVendorTx] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all' | 'client' | 'vendor'
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);
  const [stageLoadingKey, setStageLoadingKey] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cRes, vRes] = await Promise.all([
        fetch('/api/client-transaction?limit=200'),
        fetch('/api/vendor-transaction?limit=200'),
      ]);
      const cData = cRes.ok ? await cRes.json() : { docs: [] };
      const vData = vRes.ok ? await vRes.json() : { docs: [] };
      setClientTx(Array.isArray(cData.docs) ? cData.docs : []);
      setVendorTx(Array.isArray(vData.docs) ? vData.docs : []);
    } catch {
      setError('Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem('user');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setUserRole(parsed.role);
        if (['admin', 'manager', 'staff'].includes(parsed.role)) {
          fetchAll();
        } else {
          setLoading(false);
        }
      } catch {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [fetchAll]);

  const combined = useMemo(() => {
    const mappedClients = clientTx.map((tx) => {
      const total = Number(tx.totalAmount) || 0;
      const paid = Number(tx.totalAmountclient) || 0;
      const due =
        tx.remainingAmount !== undefined && tx.remainingAmount !== null
          ? Number(tx.remainingAmount)
          : total - paid;
      return {
        id: tx.id,
        type: 'client',
        raw: tx,
        name: tx.clientName?.clientName || 'N/A',
        mobile: tx.clientName?.clientMobile || '',
        email: tx.clientName?.email || '',
        voucherNo: tx.voucherNo || '',
        description: tx.description || '',
        total,
        paid,
        due,
        status: tx.paymentstatus || 'pending',
        createdAt: tx.clientCreatedAt || tx.createdAt,
        updatedAt: tx.clientUpdatedAt || tx.updatedAt || tx.clientCreatedAt || tx.createdAt,
        editHref: `/client/transaction/edit/${tx.id}`,
        apiUrl: `/api/client-transaction/${tx.id}`,
        workingStage: tx.workingStage || [],
        partyStage: (tx.workingStageclient || []).map((s) => ({
          label: s.workingStageclient || '—',
          amount: s.workingDescriptionclient || '',
          date: s.stageDate || '',
        })),
      };
    });
    const mappedVendors = vendorTx.map((tx) => {
      const total = Number(tx.totalAmount) || 0;
      const paid = Number(tx.totalAmountvendor) || 0;
      const due =
        tx.remainingAmount !== undefined && tx.remainingAmount !== null
          ? Number(tx.remainingAmount)
          : total - paid;
      return {
        id: tx.id,
        type: 'vendor',
        raw: tx,
        name: tx.vendorName?.vendorName || 'N/A',
        mobile: tx.vendorName?.vendorMobile || '',
        email: tx.vendorName?.email || '',
        voucherNo: '',
        description: tx.description || '',
        total,
        paid,
        due,
        status: tx.paymentstatus || 'pending',
        createdAt: tx.vendorCreatedAt || tx.createdAt,
        updatedAt: tx.vendorUpdatedAt || tx.updatedAt || tx.vendorCreatedAt || tx.createdAt,
        editHref: `/vendor/transaction/edit/${tx.id}`,
        apiUrl: `/api/vendor-transaction/${tx.id}`,
        workingStage: tx.workingStage || [],
        partyStage: (tx.workingStagevendor || []).map((s) => ({
          label: s.workingStagevendor || '—',
          amount: s.workingDescriptionvendor || '',
          date: s.stageDate || '',
        })),
      };
    });
    return [...mappedClients, ...mappedVendors].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
    );
  }, [clientTx, vendorTx]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return combined.filter((item) => {
      if (filter !== 'all' && item.type !== filter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.voucherNo.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
      );
    });
  }, [combined, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, currentPage]);

  const totals = useMemo(
    () =>
      filtered.reduce(
        (acc, t) => ({
          total: acc.total + t.total,
          paid: acc.paid + t.paid,
          due: acc.due + t.due,
        }),
        { total: 0, paid: 0, due: 0 },
      ),
    [filtered],
  );

  const togglePaymentStatus = useCallback(async (item) => {
    const nextStatus = item.status === 'pending' ? 'received' : 'pending';
    setStatusLoadingId(`${item.type}-${item.id}`);
    try {
      const res = await fetch(item.apiUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentstatus: nextStatus }),
      });
      if (!res.ok) throw new Error('Failed to update payment status.');
      const updater = (list) =>
        list.map((t) => (t.id === item.id ? { ...t, paymentstatus: nextStatus } : t));
      if (item.type === 'client') setClientTx(updater);
      else setVendorTx(updater);
      setSelected((prev) =>
        prev && prev.id === item.id && prev.type === item.type
          ? { ...prev, status: nextStatus }
          : prev,
      );
    } catch (err) {
      setError(err.message || 'Status update failed.');
    } finally {
      setStatusLoadingId(null);
    }
  }, []);

  const toggleWorkStatus = useCallback(async (item, stageIndex) => {
    const stages = [...(item.workingStage || [])];
    if (!stages[stageIndex]) return;
    const nextWork = stages[stageIndex].workstatus === 'incomplete' ? 'complete' : 'incomplete';
    stages[stageIndex] = { ...stages[stageIndex], workstatus: nextWork };
    const key = `${item.type}-${item.id}-${stageIndex}`;
    setStageLoadingKey(key);
    try {
      const res = await fetch(item.apiUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workingStage: stages }),
      });
      if (!res.ok) throw new Error('Failed to update stage status.');
      const updater = (list) =>
        list.map((t) => (t.id === item.id ? { ...t, workingStage: stages } : t));
      if (item.type === 'client') setClientTx(updater);
      else setVendorTx(updater);
      setSelected((prev) =>
        prev && prev.id === item.id && prev.type === item.type
          ? { ...prev, workingStage: stages }
          : prev,
      );
    } catch (err) {
      setError(err.message || 'Stage update failed.');
    } finally {
      setStageLoadingKey(null);
    }
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setError('');
    try {
      const res = await fetch(pendingDelete.apiUrl, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || data.error || 'Failed to delete transaction.');
      }
      if (pendingDelete.type === 'client') {
        setClientTx((prev) => prev.filter((t) => t.id !== pendingDelete.id));
      } else {
        setVendorTx((prev) => prev.filter((t) => t.id !== pendingDelete.id));
      }
      setMessage(`Deleted ${pendingDelete.type} transaction for "${pendingDelete.name}".`);
      setPendingDelete(null);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.message || 'Could not delete transaction.');
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }, [pendingDelete]);

  if (loading || userRole === null) {
    return <AppLoader label="Loading transactions..." />;
  }

  return (
    <div className="ui-page page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-slate-900 text-amber-400 shadow-sm">
            <FaExchangeAlt className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 m-0 truncate">
              Transactions
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-500 m-0">
              {clientTx.length} client · {vendorTx.length} vendor
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 md:flex gap-1.5 sm:gap-2">
          <Link
            href="/client/transaction/add"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-2 text-[11px] sm:text-xs font-semibold no-underline whitespace-nowrap transition"
          >
            <FaPlus className="w-2.5 h-2.5" /> Client Tx
          </Link>
          <Link
            href="/vendor/transaction/add"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 px-2.5 py-2 text-[11px] sm:text-xs font-semibold no-underline whitespace-nowrap transition"
          >
            <FaPlus className="w-2.5 h-2.5" /> Vendor Tx
          </Link>
          <Link
            href="/client/transaction/voucher"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-800 hover:bg-slate-900 text-white px-2.5 py-2 text-[11px] sm:text-xs font-semibold no-underline whitespace-nowrap transition"
          >
            <FaFileInvoice className="w-2.5 h-2.5" /> Vouchers
          </Link>
        </div>
      </div>

      {/* 3-Column KPI Summary */}
      <div className="grid grid-cols-3 gap-2 text-center mb-3.5">
        <div className="ui-stat-card py-2.5 px-2">
          <p className="text-[9px] sm:text-[10px] font-semibold uppercase text-slate-400 m-0">Total</p>
          <p className="text-xs sm:text-base font-extrabold text-slate-900 mt-0.5 mb-0 truncate">
            ₹{totals.total.toFixed(0)}
          </p>
        </div>
        <div className="ui-stat-card py-2.5 px-2">
          <p className="text-[9px] sm:text-[10px] font-semibold uppercase text-emerald-600 m-0">Paid</p>
          <p className="text-xs sm:text-base font-extrabold text-emerald-700 mt-0.5 mb-0 truncate">
            ₹{totals.paid.toFixed(0)}
          </p>
        </div>
        <div className="ui-stat-card py-2.5 px-2">
          <p className="text-[9px] sm:text-[10px] font-semibold uppercase text-indigo-600 m-0">Remaining</p>
          <p className="text-xs sm:text-base font-extrabold text-indigo-700 mt-0.5 mb-0 truncate">
            ₹{totals.due.toFixed(0)}
          </p>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="ui-card p-3 mb-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="grid grid-cols-3 sm:flex gap-1.5">
          {[
            ['all', `All (${combined.length})`],
            ['client', `Clients (${clientTx.length})`],
            ['vendor', `Vendors (${vendorTx.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setFilter(key);
                setCurrentPage(1);
              }}
              className={`rounded-xl px-2.5 py-1.5 text-[11px] sm:text-xs font-bold whitespace-nowrap transition ${
                filter === key
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="ui-search w-full sm:w-72">
          <FaSearch className="text-slate-400 shrink-0 text-xs" />
          <input
            type="text"
            placeholder="Search name, voucher, status..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      {/* Alerts / Delete Confirmation */}
      {error && (
        <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}
      {message && (
        <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
          {message}
        </div>
      )}
      {pendingDelete && (
        <div className="mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-800">
          <span>
            Delete {pendingDelete.type} transaction for &ldquo;{pendingDelete.name}&rdquo;?
          </span>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 text-xs font-bold disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Confirm'}
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => setPendingDelete(null)}
              className="rounded-lg border border-slate-300 bg-white text-slate-700 px-3 py-1.5 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2.5">
        {paginated.length > 0 ? (
          paginated.map((item) => (
            <div key={`${item.type}-${item.id}`} className="ui-card p-3 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase shrink-0 ${
                        item.type === 'client'
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {item.type === 'client' ? <FaUserTie className="w-2.5 h-2.5" /> : <FaTruck className="w-2.5 h-2.5" />}
                      {item.type}
                    </span>
                    <p className="text-sm font-bold text-slate-900 m-0 truncate capitalize">{item.name}</p>
                  </div>
                  <p className="text-[10px] text-slate-400 m-0 mt-0.5">
                    {formatDate(item.createdAt)}
                    {item.voucherNo ? ` · ${item.voucherNo}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={statusLoadingId === `${item.type}-${item.id}`}
                  onClick={() => togglePaymentStatus(item)}
                  className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase border shrink-0 transition ${
                    item.status === 'pending'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  {statusLoadingId === `${item.type}-${item.id}` ? '...' : item.status}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center rounded-xl bg-slate-50 border border-slate-100 p-2">
                <div>
                  <p className="text-[9px] uppercase text-slate-400 m-0">Total</p>
                  <p className="text-[11px] font-bold text-slate-800 m-0">₹{item.total.toFixed(0)}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase text-slate-400 m-0">Paid</p>
                  <p className="text-[11px] font-bold text-emerald-700 m-0">₹{item.paid.toFixed(0)}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase text-slate-400 m-0">Due</p>
                  <p className="text-[11px] font-bold text-indigo-700 m-0">₹{item.due.toFixed(0)}</p>
                </div>
              </div>

              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700"
                  title="View"
                >
                  <FaEye className="w-3 h-3" />
                </button>
                <Link
                  href={item.editHref}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700"
                  title="Edit"
                >
                  <FaEdit className="w-3 h-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => setPendingDelete(item)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600"
                  title="Delete"
                >
                  <FaTrash className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="ui-card py-10 text-center text-xs text-slate-400">No transactions found.</div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block ui-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Party</th>
                <th className="px-4 py-3.5">Voucher</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5 text-right">Total</th>
                <th className="px-4 py-3.5 text-right">Paid</th>
                <th className="px-4 py-3.5 text-right">Due</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {paginated.length > 0 ? (
                paginated.map((item) => (
                  <tr key={`${item.type}-${item.id}`} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5">
                      <span
                        className={`ui-pill capitalize ${
                          item.type === 'client'
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {item.type}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 capitalize">{item.name}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 font-mono">{item.voucherNo || '—'}</td>
                    <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">{formatDate(item.createdAt)}</td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-800 whitespace-nowrap">
                      ₹{item.total.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-emerald-700 whitespace-nowrap">
                      ₹{item.paid.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-indigo-700 whitespace-nowrap">
                      ₹{item.due.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        disabled={statusLoadingId === `${item.type}-${item.id}`}
                        onClick={() => togglePaymentStatus(item)}
                        className={`ui-pill uppercase border transition ${
                          item.status === 'pending'
                            ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-600 hover:text-white'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-600 hover:text-white'
                        }`}
                      >
                        {statusLoadingId === `${item.type}-${item.id}` ? '...' : item.status}
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white transition"
                          title="View Details"
                        >
                          <FaEye className="w-3.5 h-3.5" />
                        </button>
                        <Link
                          href={item.editHref}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-500 hover:text-white transition"
                          title="Edit"
                        >
                          <FaEdit className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(item)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                          title="Delete"
                        >
                          <FaTrash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-slate-400">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-5">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-40"
          >
            <FaAngleLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs font-semibold text-slate-600 px-2">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-40"
          >
            <FaAngleRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Details Modal */}
      {selected && (() => {
        const stageCount = Math.max(
          selected.workingStage?.length || 0,
          selected.partyStage?.length || 0,
        );
        return (
          <div
            className="fixed inset-0 z-[1100] bg-slate-950/60 backdrop-blur-xs flex justify-center items-center p-3"
            onClick={() => setSelected(null)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col page-enter"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 bg-slate-900 text-white px-3.5 py-2.5 shrink-0">
                <h2 className="text-sm sm:text-base font-bold m-0 truncate capitalize">
                  {selected.type} Transaction Details
                </h2>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white transition shrink-0"
                >
                  <FaTimes className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-3 overflow-y-auto space-y-2.5 bg-slate-50">
                <div className="rounded-xl bg-white border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-extrabold text-slate-900 m-0 capitalize truncate">
                        {selected.name}
                      </p>
                      <p className="text-[11px] text-slate-400 m-0 mt-0.5 truncate">
                        {formatDate(selected.createdAt)}
                        <span className="hidden sm:inline"> · {formatTime(selected.createdAt)}</span>
                        {selected.voucherNo ? ` · ${selected.voucherNo}` : ''}
                      </p>
                      {selected.email && (
                        <p className="text-[11px] text-indigo-600 m-0 truncate">{selected.email}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={statusLoadingId === `${selected.type}-${selected.id}`}
                      onClick={() => togglePaymentStatus(selected)}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase border shrink-0 transition ${
                        selected.status === 'pending'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {statusLoadingId === `${selected.type}-${selected.id}` ? '...' : selected.status}
                    </button>
                  </div>
                  {selected.description && (
                    <p className="mt-2 mb-0 text-xs text-slate-600 rounded-lg bg-amber-50/70 border border-amber-100 px-2.5 py-1.5">
                      <strong>Note:</strong> {selected.description}
                    </p>
                  )}
                </div>

                {/* 3-Column KPI Row */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white border border-slate-200 p-2">
                    <p className="text-[9px] font-semibold uppercase text-slate-400 m-0">Total</p>
                    <p className="text-xs sm:text-sm font-extrabold text-slate-900 mt-0.5 mb-0 truncate">
                      ₹{selected.total.toFixed(2)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2">
                    <p className="text-[9px] font-semibold uppercase text-emerald-600 m-0">Paid</p>
                    <p className="text-xs sm:text-sm font-extrabold text-emerald-700 mt-0.5 mb-0 truncate">
                      ₹{selected.paid.toFixed(2)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-2">
                    <p className="text-[9px] font-semibold uppercase text-indigo-600 m-0">Remaining</p>
                    <p className="text-xs sm:text-sm font-extrabold text-indigo-700 mt-0.5 mb-0 truncate">
                      ₹{selected.due.toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Work Progress Stages */}
                <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                  <div className="flex items-center gap-1.5 bg-slate-100 border-b border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">
                    <FaWrench className="w-3 h-3 text-slate-500" /> Work Progress Stages
                  </div>
                  <div className="divide-y divide-slate-100">
                    {stageCount > 0 ? (
                      Array.from({ length: stageCount }).map((_, idx) => {
                        const company = selected.workingStage?.[idx];
                        const party = selected.partyStage?.[idx];
                        const ws = company?.workstatus || 'incomplete';
                        const isStageLoading =
                          stageLoadingKey === `${selected.type}-${selected.id}-${idx}`;
                        return (
                          <div key={idx} className="p-2.5 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-slate-500">Stage #{idx + 1}</span>
                              {company && (
                                <button
                                  type="button"
                                  disabled={isStageLoading}
                                  onClick={() => toggleWorkStatus(selected, idx)}
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize border transition ${
                                    ws === 'incomplete'
                                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  }`}
                                >
                                  {isStageLoading ? (
                                    '...'
                                  ) : ws === 'incomplete' ? (
                                    <><FaTimesCircle /> Incomplete</>
                                  ) : (
                                    <><FaCheckCircle /> Complete</>
                                  )}
                                </button>
                              )}
                            </div>
                            <div className="grid grid-cols-2 gap-1.5 text-xs">
                              <div className="rounded-lg bg-slate-50 border border-slate-100 p-2">
                                <span className="block text-[9px] uppercase text-slate-400">Company</span>
                                <span className="block font-semibold text-slate-800 truncate">
                                  {company?.workingStage || '—'}
                                </span>
                                <span className="block text-[11px] font-bold text-rose-600">
                                  {company?.workingDescription ? `₹${company.workingDescription}` : ''}
                                </span>
                              </div>
                              <div className="rounded-lg bg-slate-50 border border-slate-100 p-2">
                                <span className="block text-[9px] uppercase text-slate-400 capitalize">
                                  {selected.type} Paid
                                </span>
                                <span className="block font-semibold text-slate-800 truncate">
                                  {party?.label || '—'}
                                </span>
                                <span className="block text-[11px] font-bold text-emerald-600">
                                  {party?.amount ? `₹${party.amount}` : ''}
                                  {party?.date ? ` · ${formatDate(party.date)}` : ''}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="py-6 text-center text-xs text-slate-400">No stages added.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default AllTransactionsPage;
