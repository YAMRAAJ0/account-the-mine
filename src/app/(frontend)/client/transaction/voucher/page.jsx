'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Container, Row, Col, Table, Button, Modal, Form, Spinner, Alert, Badge, Card } from 'react-bootstrap';
import { useRouter } from 'next/navigation';
import {
  FaEye,
  FaSearch,
  FaRupeeSign,
  FaClipboard,
  FaWrench,
  FaFilePdf,
  FaUser,
  FaMapMarkerAlt,
  FaAngleLeft,
  FaAngleRight,
  FaCheckCircle,
  FaTimesCircle,
  FaHashtag,
  FaPhoneAlt,
  FaReceipt,
} from 'react-icons/fa';
import { EditComponent, DeleteComponent } from '../../../components/button';
import AppLoader from '../../../components/AppLoader';
import { loadJsPDF, loadAutoTable } from '../../../components/function';
import axios from 'axios';
import { formatDate, formatTime } from '../../../components/dateformate';

const ITEMS_PER_PAGE = 10;

const VoucherClientTransaction = () => {
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);
  const [allTransactions, setAllTransactions] = useState([]);
  const [searchName, setSearchName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentStatusLoadingId, setPaymentStatusLoadingId] = useState(null);
  const [workStatusLoadingId, setWorkStatusLoadingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [serverPage, setServerPage] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);
  const [hasNextServerPage, setHasNextServerPage] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fetchData = useCallback(async (pageToLoad = 1) => {
    setIsLoading(true);
    setError('');
    try {
      const res = await axios.get(
        `/api/client-transaction?limit=100&page=${pageToLoad}&where[source][equals]=guest`,
      );
      if (!res.data || !Array.isArray(res.data.docs)) {
        throw new Error('Invalid response format from server');
      }

      const normalized = res.data.docs.map((tx) => {
        const clientData =
          typeof tx.clientName === 'object' && tx.clientName !== null
            ? tx.clientName
            : { id: tx.clientName, clientName: tx.clientName, clientMobile: 'N/A' };

        return {
          ...tx,
          clientName: clientData,
          clientMobile: clientData.clientMobile,
          query_license: typeof tx.query_license === 'object' ? tx.query_license : clientData,
          state: typeof tx.state === 'object' ? tx.state : clientData,
          district: typeof tx.district === 'object' ? tx.district : clientData,
          tehsil: typeof tx.tehsil === 'object' ? tx.tehsil : clientData,
          near_village: typeof tx.near_village === 'object' ? tx.near_village : clientData,
        };
      });

      setAllTransactions(normalized);
      setTotalDocs(res.data.totalDocs ?? normalized.length);
      setHasNextServerPage(Boolean(res.data.hasNextPage));
      setServerPage(pageToLoad);
      setCurrentPage(1);
    } catch (err) {
      console.error('API Error (voucher):', err);
      setError(`Failed to load voucher transactions: ${err.message}.`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const role = JSON.parse(localStorage.getItem('user') || '{}')?.role;
      setUserRole(role);
      if (!['admin', 'manager', 'staff'].includes(role)) {
        setError('Unauthorized access. Redirecting...');
        setIsLoading(false);
        setTimeout(() => (window.location.href = '/api/logout'), 1500);
        return;
      }
      fetchData(1);
    } catch {
      setError('Session expired. Redirecting...');
      setIsLoading(false);
      setTimeout(() => (window.location.href = '/api/logout'), 1500);
    }
  }, [fetchData]);

  const filteredTransactions = useMemo(() => {
    const searchTerm = searchName.trim().toLowerCase();
    const startDateObj = startDate ? new Date(startDate) : null;
    const endDateObj = endDate ? new Date(endDate) : null;
    if (endDateObj) endDateObj.setHours(23, 59, 59, 999);

    return allTransactions.filter((transaction) => {
      const clientName = transaction.clientName?.clientName?.toLowerCase() || '';
      const voucherNo = (transaction.voucherNo || '').toLowerCase();
      const transactionDate = new Date(transaction.clientCreatedAt);
      const matchesName = !searchTerm || clientName.includes(searchTerm) || voucherNo.includes(searchTerm);
      const afterStartDate = !startDateObj || transactionDate >= startDateObj;
      const beforeEndDate = !endDateObj || transactionDate <= endDateObj;
      return matchesName && afterStartDate && beforeEndDate;
    });
  }, [allTransactions, searchName, startDate, endDate]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE)),
    [filteredTransactions.length],
  );

  const currentTransactions = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredTransactions.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredTransactions, currentPage]);

  const handleSearch = useCallback((e) => {
    setSearchName(e.target.value);
    setCurrentPage(1);
  }, []);

  const handleStartDateChange = useCallback((e) => {
    setStartDate(e.target.value);
    setCurrentPage(1);
  }, []);

  const handleEndDateChange = useCallback((e) => {
    setEndDate(e.target.value);
    setCurrentPage(1);
  }, []);

  const togglePaymentStatus = useCallback(
    async (id) => {
      setPaymentStatusLoadingId(id);
      try {
        const txToUpdate = allTransactions.find((tx) => tx.id === id);
        if (!txToUpdate) return;
        const newStatus = txToUpdate.paymentstatus === 'pending' ? 'received' : 'pending';
        await fetch(`/api/client-transaction/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paymentstatus: newStatus }),
        });
        setAllTransactions((prev) =>
          prev.map((tx) => (tx.id === id ? { ...tx, paymentstatus: newStatus } : tx)),
        );
        setSelectedTransaction((prev) =>
          prev?.id === id ? { ...prev, paymentstatus: newStatus } : prev,
        );
      } catch {
        setError('Failed to update payment status.');
      } finally {
        setPaymentStatusLoadingId(null);
      }
    },
    [allTransactions],
  );

  const toggleWorkStatus = useCallback(
    async (transactionId, stageIndex) => {
      setWorkStatusLoadingId({ transactionId, stageIndex });
      try {
        const txToUpdate = allTransactions.find((tx) => tx.id === transactionId);
        if (!txToUpdate || !txToUpdate.workingStage) return;
        const updatedWorkingStage = [...txToUpdate.workingStage];
        const newStatus =
          updatedWorkingStage[stageIndex].workstatus === 'incomplete' ? 'complete' : 'incomplete';
        updatedWorkingStage[stageIndex] = {
          ...updatedWorkingStage[stageIndex],
          workstatus: newStatus,
        };
        await fetch(`/api/client-transaction/${transactionId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ workingStage: updatedWorkingStage }),
        });
        setAllTransactions((prev) =>
          prev.map((tx) =>
            tx.id === transactionId ? { ...tx, workingStage: updatedWorkingStage } : tx,
          ),
        );
        setSelectedTransaction((prev) =>
          prev?.id === transactionId ? { ...prev, workingStage: updatedWorkingStage } : prev,
        );
      } catch {
        setError('Failed to update work status.');
      } finally {
        setWorkStatusLoadingId(null);
      }
    },
    [allTransactions],
  );

  const downloadPDF = useCallback(async () => {
    if (!selectedTransaction) return;
    setIsPdfLoading(true);
    try {
      await loadJsPDF();
      await loadAutoTable();
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 40;
      let startY = margin;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.setTextColor(33, 37, 41);
      doc.text('Client Voucher', pageWidth / 2, startY, { align: 'center' });
      startY += 30;

      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth - margin, startY, {
        align: 'right',
      });
      startY += 10;

      doc.setDrawColor(180);
      doc.line(margin, startY, pageWidth - margin, startY);
      startY += 20;

      const location = [
        selectedTransaction.state?.state || 'N/A',
        selectedTransaction.district?.district || 'N/A',
        selectedTransaction.tehsil?.tehsil || 'N/A',
        selectedTransaction.near_village?.near_village || 'N/A',
      ].join(' • ');

      const clientInfo = [
        ['Client Name', selectedTransaction.clientName?.clientName || 'N/A'],
        ['Mobile', selectedTransaction.clientMobile || 'N/A'],
        ['Voucher No', selectedTransaction.voucherNo || 'N/A'],
        ['Query License', selectedTransaction.query_license?.query_license || 'N/A'],
        ['Mining License', selectedTransaction.mining_license?.mining_license || 'N/A'],
        ['Complete Location', location],
        ['Description', selectedTransaction.description || 'N/A'],
        [
          'Created At',
          `${formatDate(selectedTransaction.clientCreatedAt)} ${formatTime(selectedTransaction.clientCreatedAt)}`,
        ],
      ];

      doc.autoTable({
        startY,
        body: clientInfo,
        theme: 'grid',
        head: [],
        styles: { fontSize: 10, cellPadding: 4 },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 150 } },
      });

      startY = doc.lastAutoTable.finalY + 20;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(33, 37, 41);
      doc.text('Work & Payment Summary', margin, startY);
      startY += 10;

      doc.autoTable({
        startY,
        head: [['Work Description', 'Status', 'Amount']],
        body:
          selectedTransaction.workingStage?.map((stage) => [
            stage.workingStage || 'N/A',
            stage.workstatus === 'complete' ? 'Complete' : 'Incomplete',
            parseFloat(stage.workingDescription || 0).toFixed(2),
          ]) || [],
        foot: [
          [
            { content: 'Total Amount', colSpan: 2, styles: { halign: 'right', fontStyle: 'bold' } },
            {
              content: Number(selectedTransaction.totalAmount || 0).toFixed(2),
              styles: { halign: 'right', fontStyle: 'bold' },
            },
          ],
        ],
        theme: 'striped',
        headStyles: { fillColor: [15, 23, 42], textColor: 255 },
        footStyles: { fillColor: [241, 245, 249], textColor: 15 },
        columnStyles: { 2: { halign: 'right' } },
      });

      doc.save(`Voucher-${selectedTransaction.voucherNo || 'details'}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
      setError('Failed to generate PDF. Please try again.');
    } finally {
      setIsPdfLoading(false);
    }
  }, [selectedTransaction]);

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
      setIsLoading(true);
      const response = await axios.delete(`/api/client-transaction/${transactionToDelete.id}`);
      if (response.status === 200) {
        const deletedId = transactionToDelete.id;
        setAllTransactions((prev) => prev.filter((txn) => txn.id !== deletedId));
        setShowDeleteModal(false);
        setTransactionToDelete(null);
        setError('');
      }
    } catch (err) {
      console.error('Error deleting transaction:', err);
      setError('Failed to delete transaction. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [transactionToDelete]);

  if (isLoading) return <AppLoader label="Loading vouchers..." />;

  if (userRole && !['admin', 'manager', 'staff'].includes(userRole)) {
    return (
      <div className="ui-page">
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
      </div>
    );
  }

  return (
    <div className="ui-page page-enter">
      {/* Header */}
      <div className="flex items-center justify-between gap-2.5 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-indigo-600 text-white shadow-sm">
            <FaReceipt className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 m-0 truncate">
              Client Vouchers
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-500 m-0">
              {totalDocs} total · batch {serverPage}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')} className="text-center fw-semibold mb-3">
          {error}
        </Alert>
      )}

      {/* Filter Bar */}
      <div className="ui-card p-3 sm:p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3">
          <div className="md:col-span-6">
            <label className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Client or Voucher No
            </label>
            <div className="ui-search">
              <FaSearch className="text-slate-400 shrink-0 text-xs" />
              <input
                type="text"
                value={searchName}
                onChange={handleSearch}
                placeholder="Search client or V-2026..."
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 md:col-span-6">
            <div>
              <label className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Start Date
              </label>
              <Form.Control type="date" value={startDate} onChange={handleStartDateChange} />
            </div>
            <div>
              <label className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                End Date
              </label>
              <Form.Control type="date" value={endDate} onChange={handleEndDateChange} />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Voucher Cards */}
      <div className="md:hidden space-y-2.5 mb-3">
        {currentTransactions.length > 0 ? (
          currentTransactions.map((txn) => {
            const isPending = txn.paymentstatus === 'pending';
            return (
              <div key={txn.id} className="ui-card p-3">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <span className="ui-pill bg-slate-100 text-slate-700 font-mono mb-1">
                      {txn.voucherNo || 'N/A'}
                    </span>
                    <p className="text-sm font-bold text-slate-900 m-0 truncate">
                      {txn.clientName?.clientName || 'N/A'}
                    </p>
                    <p className="text-[10px] text-slate-400 m-0">
                      {formatDate(txn.clientCreatedAt)} · {formatTime(txn.clientCreatedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePaymentStatus(txn.id)}
                    disabled={paymentStatusLoadingId === txn.id}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide shrink-0 border transition ${
                      isPending
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    {paymentStatusLoadingId === txn.id ? '...' : txn.paymentstatus}
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-100 px-3 py-2">
                  <div>
                    <p className="text-[9px] uppercase text-slate-400 m-0">Amount</p>
                    <p className="text-sm font-extrabold text-slate-900 m-0">
                      ₹{Number(txn.totalAmount || 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTransaction(txn);
                        setShowModal(true);
                      }}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700"
                      title="View"
                    >
                      <FaEye className="w-3.5 h-3.5" />
                    </button>
                    <EditComponent router={router} route="/client/transaction/edit" id={txn.id} />
                    <DeleteComponent confirmDelete={confirmDelete} transaction={txn} />
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="ui-card py-10 text-center text-xs text-slate-400">
            No voucher transactions found.
          </div>
        )}
      </div>

      {/* Desktop Modern Table */}
      <div className="hidden md:block ui-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5 text-center">#</th>
                <th className="px-4 py-3.5">Voucher No</th>
                <th className="px-4 py-3.5">Client Name</th>
                <th className="px-4 py-3.5">Created</th>
                <th className="px-4 py-3.5 text-right">Total Amount</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {currentTransactions.length > 0 ? (
                currentTransactions.map((txn, index) => {
                  const isPending = txn.paymentstatus === 'pending';
                  return (
                    <tr key={txn.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5 text-center text-slate-400 font-medium">
                        {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="ui-pill bg-slate-100 text-slate-700 font-mono">
                          {txn.voucherNo || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {txn.clientName?.clientName || 'N/A'}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="text-slate-700 font-medium">{formatDate(txn.clientCreatedAt)}</span>
                        <span className="block text-xs text-slate-400">{formatTime(txn.clientCreatedAt)}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <span className="ui-pill bg-indigo-50 text-indigo-700">
                          ₹{Number(txn.totalAmount || 0).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => togglePaymentStatus(txn.id)}
                          disabled={paymentStatusLoadingId === txn.id}
                          className={`rounded-full px-3 py-1 text-xs font-bold capitalize border transition ${
                            isPending
                              ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-600 hover:text-white'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-600 hover:text-white'
                          }`}
                        >
                          {paymentStatusLoadingId === txn.id ? '...' : txn.paymentstatus}
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTransaction(txn);
                              setShowModal(true);
                            }}
                            title="View Details"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white transition"
                          >
                            <FaEye className="w-3.5 h-3.5" />
                          </button>
                          <EditComponent router={router} route="/client/transaction/edit" id={txn.id} />
                          <DeleteComponent confirmDelete={confirmDelete} transaction={txn} />
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                    No voucher transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {(totalPages > 1 || serverPage > 1 || hasNextServerPage) && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
          {serverPage > 1 && (
            <button
              type="button"
              onClick={() => fetchData(serverPage - 1)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Prev 100
            </button>
          )}
          {currentPage > 1 && (
            <button
              type="button"
              onClick={() => setCurrentPage((p) => p - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <FaAngleLeft /> Prev
            </button>
          )}
          <span className="text-xs font-semibold text-slate-500 px-2">
            Page {currentPage} / {totalPages}
          </span>
          {currentPage < totalPages && (
            <button
              type="button"
              onClick={() => setCurrentPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Next <FaAngleRight />
            </button>
          )}
          {hasNextServerPage && (
            <button
              type="button"
              onClick={() => fetchData(serverPage + 1)}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
            >
              Next 100
            </button>
          )}
        </div>
      )}

      {/* Details Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered scrollable>
        <Modal.Header closeButton className="bg-dark text-white">
          <Modal.Title className="d-flex align-items-center fs-6">
            <FaClipboard className="me-2" />
            Voucher Details
          </Modal.Title>
          <Button
            variant="outline-light"
            size="sm"
            className="ms-auto"
            onClick={downloadPDF}
            disabled={isPdfLoading}
          >
            {isPdfLoading ? (
              <Spinner animation="border" size="sm" />
            ) : (
              <>
                <FaFilePdf className="me-1" /> PDF
              </>
            )}
          </Button>
        </Modal.Header>
        <Modal.Body className="bg-light">
          {selectedTransaction && (
            <>
              <Card className="mb-3 shadow-sm">
                <Card.Body>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
                    <div>
                      <h5 className="card-title text-primary mb-1 flex items-center gap-1.5">
                        <FaUser /> {selectedTransaction.clientName?.clientName || 'N/A'}
                      </h5>
                      <div className="text-muted small flex items-center gap-1">
                        <FaPhoneAlt /> {selectedTransaction.clientMobile || 'N/A'}
                      </div>
                    </div>
                    <div className="flex gap-3 text-xs">
                      <div>
                        <div className="text-muted">Query Lic.</div>
                        <div className="fw-bold">{selectedTransaction.query_license?.query_license || 'N/A'}</div>
                      </div>
                      <div>
                        <div className="text-muted">Mining Lic.</div>
                        <div className="fw-bold">{selectedTransaction.mining_license?.mining_license || 'N/A'}</div>
                      </div>
                    </div>
                  </div>
                  <hr className="my-2" />
                  <Row className="gy-2 small">
                    <Col xs={6} md={4}>
                      <div className="text-muted flex items-center gap-1"><FaHashtag /> Voucher No</div>
                      <div className="fw-bold">{selectedTransaction.voucherNo || 'N/A'}</div>
                    </Col>
                    <Col xs={6} md={4}>
                      <div className="text-muted">Created</div>
                      <div className="fw-bold">{formatDate(selectedTransaction.clientCreatedAt)}</div>
                    </Col>
                    <Col xs={12} md={4}>
                      <div className="text-muted">Status</div>
                      <Badge bg={selectedTransaction.paymentstatus === 'pending' ? 'danger' : 'success'}>
                        {selectedTransaction.paymentstatus}
                      </Badge>
                    </Col>
                    <Col xs={12}>
                      <div className="text-muted flex items-center gap-1"><FaMapMarkerAlt /> Location</div>
                      <div className="fw-bold">
                        {[
                          selectedTransaction.state?.state || 'N/A',
                          selectedTransaction.district?.district || 'N/A',
                          selectedTransaction.tehsil?.tehsil || 'N/A',
                          selectedTransaction.near_village?.near_village || 'N/A',
                        ].join(' • ')}
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              <Card>
                <Card.Header className="fw-bold small">Transaction Summary</Card.Header>
                <Card.Body>
                  <h6 className="text-secondary mb-2 flex items-center gap-1.5">
                    <FaWrench /> Work Stage
                  </h6>
                  <Table bordered responsive size="sm">
                    <thead className="table-light">
                      <tr>
                        <th>Work Description</th>
                        <th className="text-end">Amount (₹)</th>
                        <th className="text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedTransaction.workingStage?.map((stage, index) => (
                        <tr key={index}>
                          <td>{stage.workingStage || 'N/A'}</td>
                          <td className="text-end">
                            {parseFloat(stage.workingDescription || 0).toFixed(2)}
                          </td>
                          <td className="text-center">
                            <Button
                              variant={stage.workstatus === 'incomplete' ? 'danger' : 'success'}
                              size="sm"
                              className="rounded-pill text-capitalize fw-bold"
                              onClick={() => toggleWorkStatus(selectedTransaction.id, index)}
                              disabled={workStatusLoadingId?.transactionId === selectedTransaction.id}
                            >
                              {workStatusLoadingId?.transactionId === selectedTransaction.id &&
                              workStatusLoadingId?.stageIndex === index ? (
                                <Spinner size="sm" />
                              ) : (
                                <>
                                  {stage.workstatus === 'incomplete' ? (
                                    <FaTimesCircle className="me-1" />
                                  ) : (
                                    <FaCheckCircle className="me-1" />
                                  )}
                                  {stage.workstatus}
                                </>
                              )}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                  <div className="flex items-center justify-between bg-white p-2.5 rounded-xl mt-2 border">
                    <span className="fw-bold small text-dark">TOTAL AMOUNT</span>
                    <span className="fs-5 fw-bolder text-danger flex items-center">
                      <FaRupeeSign className="me-1" />
                      {Number(selectedTransaction.totalAmount || 0).toFixed(2)}
                    </span>
                  </div>
                  {selectedTransaction.description && (
                    <div className="mt-2">
                      <strong className="text-muted small">Description:</strong>
                      <p className="border-start border-3 border-secondary ps-2 fst-italic bg-white p-2 rounded small mb-0">
                        {selectedTransaction.description}
                      </p>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </>
          )}
        </Modal.Body>
      </Modal>

      {/* Delete Modal */}
      <Modal show={showDeleteModal} onHide={handleCancelDelete} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fs-6 fw-bold">Delete Voucher</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small">
          Are you sure you want to delete this voucher?
          <ul className="mt-2 mb-0">
            <li>
              <strong>Client:</strong> {transactionToDelete?.clientName?.clientName}
            </li>
            <li>
              <strong>Amount:</strong> ₹{transactionToDelete?.totalAmount}
            </li>
          </ul>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" size="sm" onClick={handleCancelDelete}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={handleDelete}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default VoucherClientTransaction;
