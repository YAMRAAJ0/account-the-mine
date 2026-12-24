'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  FaUsers,
  FaSearch,
  FaPlus,
  FaEye,
  FaEdit,
  FaTrash,
  FaTimes,
  FaTruck,
  FaUserTie,
  FaAngleLeft,
  FaAngleRight,
} from 'react-icons/fa';
import { formatDate, formatTime } from '../components/dateformate';
import AppLoader from '../components/AppLoader';

const ITEMS_PER_PAGE = 15;

const AllAccountsPage = () => {
  const [userRole, setUserRole] = useState(null);
  const [clients, setClients] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all' | 'client' | 'vendor'
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cRes, vRes] = await Promise.all([
        fetch('/api/client-accounts?limit=200'),
        fetch('/api/vendor?limit=200'),
      ]);
      const cData = cRes.ok ? await cRes.json() : { docs: [] };
      const vData = vRes.ok ? await vRes.json() : { docs: [] };
      setClients(Array.isArray(cData.docs) ? cData.docs : []);
      setVendors(Array.isArray(vData.docs) ? vData.docs : []);
    } catch {
      setError('Failed to load accounts.');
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
    const mappedClients = clients.map((c) => ({
      id: c.id,
      type: 'client',
      name: c.clientName || 'N/A',
      mobile: c.clientMobile || '',
      email: c.email || '',
      query_license: c.query_license || '',
      mining_license: c.mining_license || '',
      village: c.near_village || '',
      tehsil: c.tehsil || '',
      district: c.district || '',
      state: c.state || '',
      country: c.country || '',
      createdAt: c.clientCreatedAt || c.createdAt,
      updatedAt: c.clientUpdatedAt || c.updatedAt || c.clientCreatedAt || c.createdAt,
      editHref: `/client/account/edit/${c.id}`,
      deleteUrl: `/api/client-accounts/${c.id}`,
    }));
    const mappedVendors = vendors.map((v) => ({
      id: v.id,
      type: 'vendor',
      name: v.vendorName || 'N/A',
      mobile: v.vendorMobile || '',
      email: v.email || '',
      query_license: v.query_license || '',
      mining_license: v.mining_license || '',
      village: v.near_village || '',
      tehsil: v.tehsil || '',
      district: v.district || '',
      state: v.state || '',
      country: v.country || '',
      createdAt: v.vendorCreatedAt || v.createdAt,
      updatedAt: v.vendorUpdatedAt || v.updatedAt || v.vendorCreatedAt || v.createdAt,
      editHref: `/vendor/account/edit/${v.id}`,
      deleteUrl: `/api/vendor/${v.id}`,
    }));
    return [...mappedClients, ...mappedVendors].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
    );
  }, [clients, vendors]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return combined.filter((item) => {
      if (filter !== 'all' && item.type !== filter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.mobile.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.village.toLowerCase().includes(q) ||
        item.query_license.toLowerCase().includes(q)
      );
    });
  }, [combined, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, currentPage]);

  const handleConfirmDelete = useCallback(async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setError('');
    try {
      const res = await fetch(pendingDelete.deleteUrl, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || data.error || 'Failed to delete account.');
      }
      if (pendingDelete.type === 'client') {
        setClients((prev) => prev.filter((c) => c.id !== pendingDelete.id));
      } else {
        setVendors((prev) => prev.filter((v) => v.id !== pendingDelete.id));
      }
      setMessage(`Deleted ${pendingDelete.type} account "${pendingDelete.name}" successfully.`);
      setPendingDelete(null);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.message || 'Could not delete account.');
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }, [pendingDelete]);

  if (loading || userRole === null) {
    return <AppLoader label="Loading accounts..." />;
  }

  return (
    <div className="ui-page page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-slate-900 text-amber-400 shadow-sm">
            <FaUsers className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 m-0 truncate">
              Accounts
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-500 m-0">
              {clients.length} clients · {vendors.length} vendors
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:flex gap-2">
          <Link
            href="/client/account/add"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 text-xs font-semibold no-underline whitespace-nowrap transition"
          >
            <FaPlus className="w-2.5 h-2.5" /> Add Client
          </Link>
          <Link
            href="/vendor/account/add"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 px-3 py-2 text-xs font-semibold no-underline whitespace-nowrap transition"
          >
            <FaPlus className="w-2.5 h-2.5" /> Add Vendor
          </Link>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="ui-card p-3 mb-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="grid grid-cols-3 sm:flex gap-1.5">
          {[
            ['all', `All (${combined.length})`],
            ['client', `Clients (${clients.length})`],
            ['vendor', `Vendors (${vendors.length})`],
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
            placeholder="Search name, email, mobile..."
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
            Delete {pendingDelete.type} account &ldquo;{pendingDelete.name}&rdquo;?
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
            <div key={`${item.type}-${item.id}`} className="ui-card p-3">
              <div className="flex items-start justify-between gap-2 mb-1.5">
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
                  <p className="text-[11px] text-slate-500 m-0 mt-0.5">{item.mobile || 'No mobile'}</p>
                  {item.email && <p className="text-[10px] text-indigo-600 m-0 truncate">{item.email}</p>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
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
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span className="truncate capitalize">
                  {[item.village, item.district].filter(Boolean).join(', ') || '—'}
                </span>
                <span className="shrink-0">{formatDate(item.createdAt)}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="ui-card py-10 text-center text-xs text-slate-400">No accounts found.</div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block ui-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Name</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Mobile</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Created</th>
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
                    <td className="px-4 py-3.5 text-indigo-600 text-xs">{item.email || '—'}</td>
                    <td className="px-4 py-3.5 text-slate-600">{item.mobile || '—'}</td>
                    <td className="px-4 py-3.5 text-slate-600 capitalize">
                      {[item.village, item.district].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">{formatDate(item.createdAt)}</td>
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
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                    No accounts found.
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
      {selected && (
        <div
          className="fixed inset-0 z-[1100] bg-slate-950/60 backdrop-blur-xs flex justify-center items-center p-3"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col page-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 bg-slate-900 text-white px-3.5 py-2.5 shrink-0">
              <h2 className="text-sm sm:text-base font-bold m-0 truncate capitalize">
                {selected.type} Account Details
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
              <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-extrabold text-slate-900 m-0 capitalize truncate">
                    {selected.name}
                  </p>
                  <p className="text-[11px] text-slate-500 m-0 mt-0.5">{selected.mobile || 'No mobile'}</p>
                  {selected.email && (
                    <p className="text-[11px] text-indigo-600 m-0 truncate">{selected.email}</p>
                  )}
                </div>
                <span className="rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 px-2.5 py-0.5 text-[10px] font-bold shrink-0">
                  {formatDate(selected.createdAt)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  ...(selected.type === 'client'
                    ? [
                        ['Query License', selected.query_license || 'N/A'],
                        ['Mining License', selected.mining_license || 'N/A'],
                      ]
                    : []),
                  ['Village', selected.village || 'N/A'],
                  ...(selected.type === 'client' ? [['Tehsil', selected.tehsil || 'N/A']] : []),
                  ['District', selected.district || 'N/A'],
                  ['State', selected.state || 'N/A'],
                  ['Country', selected.country || 'N/A'],
                  ['Created Time', formatTime(selected.createdAt)],
                ].map(([label, val]) => (
                  <div key={label} className="rounded-xl bg-white border border-slate-200/80 p-2.5 min-w-0">
                    <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-slate-400 m-0">
                      {label}
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5 mb-0 capitalize truncate">
                      {val}
                    </p>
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

export default AllAccountsPage;
