'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FaEye, FaSearch, FaTruck, FaAngleLeft, FaAngleRight, FaTimes } from 'react-icons/fa';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { DeleteComponent, EditComponent, AddComponent } from '../../components/button';
import { formatDate, formatTime } from '../../components/dateformate';
import AppLoader from '../../components/AppLoader';

const ITEMS_PER_PAGE = 10;

const ViewVendorAccount = () => {
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);
  const [allVendorAccounts, setAllVendorAccounts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedVendorAccount, setSelectedVendorAccount] = useState(null);
  const [vendorToConfirmDelete, setVendorToConfirmDelete] = useState(null);
  const [message, setMessage] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [serverPage, setServerPage] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);
  const [hasNextServerPage, setHasNextServerPage] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        setUserRole(parsed.role);
        if (!['admin', 'manager', 'staff'].includes(parsed.role)) {
          setError('You do not have permission to access this page. Redirecting...');
          setTimeout(() => {
            localStorage.clear();
            router.push('/api/logout');
          }, 1500);
        }
      } catch {
        setError('Login again.');
      }
    } else {
      setLoading(false);
    }
  }, [router]);

  const fetchVendors = useCallback(async (pageToLoad = 1) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/vendor?limit=100&page=${pageToLoad}`);
      setAllVendorAccounts(response.data.docs || []);
      setTotalDocs(response.data.totalDocs ?? (response.data.docs?.length || 0));
      setHasNextServerPage(Boolean(response.data.hasNextPage));
      setServerPage(pageToLoad);
      setCurrentPage(1);
    } catch {
      setError('Failed to load vendor accounts. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (['admin', 'manager', 'staff'].includes(userRole)) {
      fetchVendors();
    }
  }, [userRole, fetchVendors]);

  const filteredVendorAccounts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return allVendorAccounts;
    return allVendorAccounts.filter(
      (vendor) =>
        vendor.vendorName?.toLowerCase().includes(query) ||
        vendor.vendorMobile?.includes(query) ||
        vendor.query_license?.toLowerCase().includes(query) ||
        vendor.mining_license?.toLowerCase().includes(query),
    );
  }, [allVendorAccounts, searchTerm]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredVendorAccounts.length / ITEMS_PER_PAGE)),
    [filteredVendorAccounts.length],
  );

  const currentVendors = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredVendorAccounts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredVendorAccounts, currentPage]);

  const handleSearch = useCallback((e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  }, []);

  const confirmDelete = useCallback((vendor) => {
    setVendorToConfirmDelete(vendor);
    setMessage(`Are you sure you want to delete "${vendor.vendorName}"?`);
  }, []);

  const cancelDelete = useCallback(() => {
    setVendorToConfirmDelete(null);
    setMessage('');
  }, []);

  const deleteVendorAccount = useCallback(async (vendorId) => {
    try {
      await axios.delete(`/api/vendor/${vendorId}`);
      setAllVendorAccounts((prev) => prev.filter((v) => v.id !== vendorId));
      setMessage('Vendor account deleted successfully.');
    } catch (err) {
      console.error('Error deleting vendor:', err);
      setMessage('Failed to delete vendor account. Please try again.');
    } finally {
      setVendorToConfirmDelete(null);
      setTimeout(() => setMessage(''), 3000);
    }
  }, []);

  const handleView = useCallback((vendor) => {
    setSelectedVendorAccount(vendor);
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
          onClick={() => setCurrentPage((p) => p - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
        >
          <FaAngleLeft /> Prev
        </button>,
      );
    }
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) {
        pages.push(
          <button
            key={i}
            onClick={() => setCurrentPage(i)}
            className={`min-w-[36px] rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
              i === currentPage
                ? 'bg-slate-900 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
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
          onClick={() => setCurrentPage((p) => p + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
        >
          Next <FaAngleRight />
        </button>,
      );
    }
    return pages;
  }, [currentPage, totalPages]);

  if (loading || userRole === null) {
    return <AppLoader label="Loading vendor accounts..." />;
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
            <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-amber-500 text-slate-950 shadow-sm">
              <FaTruck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 m-0 truncate">Vendor Accounts</h1>
              <p className="text-[11px] sm:text-xs text-slate-500 m-0">{totalDocs} vendors</p>
            </div>
          </div>
          <div className="md:hidden shrink-0">
            <AddComponent title="Add" router={router} route="/vendor/account/add" />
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
            <AddComponent title="Add Vendor" router={router} route="/vendor/account/add" />
          </div>
        </div>
      </div>

      {/* Inline Alert */}
      {message && (
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4 mb-5 text-sm font-medium ${
            vendorToConfirmDelete
              ? 'border-amber-200 bg-amber-50 text-amber-800'
              : message.toLowerCase().includes('success')
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <span>{message}</span>
          {vendorToConfirmDelete && (
            <div className="flex gap-2 shrink-0">
              <button
                className="rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition"
                onClick={() => deleteVendorAccount(vendorToConfirmDelete.id)}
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
        {currentVendors.length > 0 ? (
          currentVendors.map((vendor) => (
            <div key={vendor.id} className="ui-card p-3">
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 m-0 truncate capitalize">{vendor.vendorName || 'N/A'}</p>
                  <p className="text-[11px] text-slate-500 m-0">{vendor.vendorMobile || 'No mobile'}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleView(vendor)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700"
                    title="View"
                  >
                    <FaEye className="w-3 h-3" />
                  </button>
                  <EditComponent router={router} route="/vendor/account/edit" id={vendor.id} />
                  <DeleteComponent confirmDelete={confirmDelete} transaction={vendor} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500">
                {vendor.near_village && (
                  <span className="ui-pill bg-amber-50 text-amber-700 capitalize">{vendor.near_village}</span>
                )}
                <span className="ml-auto text-slate-400">{formatDate(vendor.createdAt)}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="ui-card py-10 text-center text-xs text-slate-400">
            No vendor accounts found.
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
                <th className="px-4 py-3.5">Vendor Name</th>
                <th className="px-4 py-3.5">Mobile</th>
                <th className="px-4 py-3.5">Nearby Village</th>
                <th className="px-4 py-3.5">Created</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {currentVendors.length > 0 ? (
                currentVendors.map((vendor, index) => (
                  <tr key={vendor.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 text-center text-slate-400 font-medium">
                      {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 capitalize">{vendor.vendorName || 'N/A'}</td>
                    <td className="px-4 py-3.5 text-slate-600">{vendor.vendorMobile || 'N/A'}</td>
                    <td className="px-4 py-3.5 text-slate-600 capitalize">{vendor.near_village || 'NA'}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="text-slate-700 font-medium">{formatDate(vendor.createdAt)}</span>
                      <span className="block text-xs text-slate-400">{formatTime(vendor.createdAt)}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleView(vendor)}
                          title="View Details"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white hover:border-sky-600 transition-all duration-150"
                        >
                          <FaEye className="w-3.5 h-3.5" />
                        </button>
                        <EditComponent router={router} route="/vendor/account/edit" id={vendor.id} />
                        <DeleteComponent confirmDelete={confirmDelete} transaction={vendor} />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-400">
                    No vendor accounts found.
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
              onClick={() => fetchVendors(serverPage - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Prev 100
            </button>
          )}
          {paginationButtons}
          {hasNextServerPage && (
            <button
              type="button"
              onClick={() => fetchVendors(serverPage + 1)}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
            >
              Next 100
            </button>
          )}
        </div>
      )}

      {/* Details Modal */}
      {showModal && selectedVendorAccount && (
        <div
          className="fixed inset-0 z-[1100] bg-slate-950/60 backdrop-blur-xs flex justify-center items-center p-3"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col page-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 bg-slate-900 text-white px-3.5 py-2.5 shrink-0">
              <h3 className="font-bold text-sm sm:text-base m-0 truncate">Vendor Account Details</h3>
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
              {/* Primary Vendor Identity Card */}
              <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-extrabold text-slate-900 m-0 capitalize truncate">
                    {selectedVendorAccount.vendorName || 'N/A'}
                  </p>
                  <p className="text-[11px] text-slate-500 m-0 mt-0.5">
                    {selectedVendorAccount.vendorMobile || 'No mobile'}
                  </p>
                </div>
                <span className="rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 px-2.5 py-0.5 text-[10px] font-bold shrink-0">
                  {formatDate(selectedVendorAccount.createdAt)}
                </span>
              </div>

              {/* Compact 2-Column Metadata Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  ['Village', selectedVendorAccount.near_village || 'N/A'],
                  ['District', selectedVendorAccount.district || 'N/A'],
                  ['State', selectedVendorAccount.state || 'N/A'],
                  ['Country', selectedVendorAccount.country || 'N/A'],
                  ['Created Time', formatTime(selectedVendorAccount.createdAt)],
                  ['Updated', formatDate(selectedVendorAccount.updatedAt || selectedVendorAccount.createdAt)],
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

export default ViewVendorAccount;
