"use client"; 
import React, { useEffect, useState } from "react";
import { Container, Row, Col, Table, Button, Modal, Form, InputGroup, Spinner, Alert, Badge } from "react-bootstrap";
import { useRouter } from "next/navigation";
import { FaEye, FaSearch, FaRupeeSign, FaClipboard, FaWrench, FaFilePdf, FaUser, FaTrash, FaMapMarkerAlt, FaCalendarAlt, FaAngleLeft, FaAngleRight, FaCheckCircle, FaTimesCircle, FaPhone } from "react-icons/fa";
import axios from "axios"; 
import { DeleteComponent, EditComponent, AddComponent } from "../../components/button";
import AppLoader from "../../components/AppLoader";
import {formatDate, formatTime} from "../../components/dateformate";

const ViewVendorTransaction = () => {
  const router = useRouter();

  const [userRole, setUserRole] = useState(null);
  const [allVendorTransactions, setAllVendorTransactions] = useState([]); 
  const [filteredVendorTransactions, setFilteredVendorTransactions] = useState([]); 
  const [searchName, setSearchName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedVendorTransaction, setSelectedVendorTransaction] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(""); 

  const itemsPerPage = 10; 
  const [currentPage, setCurrentPage] = useState(1);
  const [serverPage, setServerPage] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);
  const [hasNextServerPage, setHasNextServerPage] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("user");

    if (userData) {
      try {
        const user = JSON.parse(userData);
        setUserRole(user.role);
        if (user.role !== "admin" && user.role !== "manager" && user.role !== "staff") {
          throw new Error("Unauthorized");
        }
      } catch {
        localStorage.clear();
        setError("Unauthorized access. Redirecting...");
        setTimeout(() => (window.location.href = "/api/logout"), 1500);
        return;
      }
    } else {
      setError("Session expired. Redirecting...");
      localStorage.clear();
      setTimeout(() => (window.location.href = "/api/logout"), 1500);
    }
    setIsLoading(false);
  }, []);

  const fetchData = async (pageToLoad = 1) => {
    if (userRole === "admin" || userRole === "manager" || userRole === "staff") {
      setIsLoading(true);
      try {
        const res = await axios.get(`/api/vendor-transaction?limit=100&page=${pageToLoad}&depth=1`);
        setAllVendorTransactions(res.data.docs || []);
        setFilteredVendorTransactions(res.data.docs || []);
        setTotalDocs(res.data.totalDocs ?? (res.data.docs?.length || 0));
        setHasNextServerPage(Boolean(res.data.hasNextPage));
        setServerPage(pageToLoad);
        setCurrentPage(1);
      } catch (err) {
        console.error("API Error:", err);
        setError("Error fetching vendor transactions. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    if (userRole) {
      fetchData(1);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userRole]);

  const applyFilters = (name, start, end) => {
    const searchTerm = name.toLowerCase();
    const startDateObj = start ? new Date(start) : null;
    const endDateObj = end ? new Date(end) : null;

    if (endDateObj) {
      endDateObj.setHours(23, 59, 59, 999);
    }

    const results = allVendorTransactions.filter(transaction => {
      const vendorName = transaction.vendorName?.vendorName?.toLowerCase() || "";
      const transactionDate = new Date(transaction.vendorCreatedAt);

      const matchesName = vendorName.includes(searchTerm);
      const afterStartDate = !startDateObj || transactionDate >= startDateObj;
      const beforeEndDate = !endDateObj || transactionDate <= endDateObj;

      return matchesName && afterStartDate && beforeEndDate;
    });

    setFilteredVendorTransactions(results);
    setCurrentPage(1); 
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchName(value);
    applyFilters(value, startDate, endDate);
  };

  const handleStartDateChange = (e) => {
    const value = e.target.value;
    setStartDate(value);
    applyFilters(searchName, value, endDate);
  };

  const handleEndDateChange = (e) => {
    const value = e.target.value;
    setEndDate(value);
    applyFilters(searchName, startDate, value);
  };

  // ... (downloadPDF and other functions remain the same) ...
  const downloadPDF = async () => {
    if (typeof window === "undefined" || !selectedVendorTransaction) return;
    try {
      // Step 1: Dynamically load jsPDF and autoTable plugin (your existing code is good)
      if (!window.jspdf) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        await new Promise((resolve, reject) => {
          script.onload = () => window.jspdf ? resolve() : reject(new Error('jsPDF failed to load'));
          script.onerror = () => reject(new Error('Failed to load jsPDF script'));
          document.head.appendChild(script);
        });
      }
      if (!window.jspdf.jsPDF.API.autoTable) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.31/jspdf.plugin.autotable.min.js';
        await new Promise((resolve, reject) => {
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Failed to load AutoTable plugin'));
          document.head.appendChild(script);
        });
      }

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 40;
      let startY = 0;

      // Step 2: Add main title and header (your existing code is good)
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text("Vendor Transaction Report", pageWidth / 2, startY + 50, { align: "center" });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(12);
      doc.setTextColor(100);
      doc.text(`For: ${selectedVendorTransaction.vendorName?.vendorName || "N/A"}`, pageWidth / 2, startY + 68, { align: "center" });
      doc.setDrawColor(200);
      doc.line(margin, startY + 85, pageWidth - margin, startY + 85);
      startY = 100;
      
      // Step 3: Prepare data for the tables
      const locationString = [
        selectedVendorTransaction.vendorName?.state,
        selectedVendorTransaction.vendorName?.district,
        selectedVendorTransaction.vendorName?.tehsil,
        selectedVendorTransaction.vendorName?.near_village
      ].filter(Boolean).join(' • ');

      // Step 4: Draw the LEFT-SIDE table for vendor details
      doc.autoTable({
        body: [
            [{ content: 'Vendor Name:', styles: { fontStyle: 'bold' } }, selectedVendorTransaction.vendorName?.vendorName || 'N/A'],
            [{ content: 'Phone:', styles: { fontStyle: 'bold' } }, selectedVendorTransaction.vendorName?.vendorMobile || 'N/A'],
            [{ content: 'Location:', styles: { fontStyle: 'bold' } }, locationString || 'N/A'],
            [{ content: "Payment Status:", styles: { fontStyle: 'bold' } }, selectedVendorTransaction.paymentstatus?.charAt(0).toUpperCase() + selectedVendorTransaction.paymentstatus?.slice(1) || "N/A"],
        ],
        startY: startY, 
        theme: 'plain', 
        styles: { fontSize: 10, cellPadding: 3 }, 
        tableWidth: (pageWidth / 2) - margin, 
        margin: { left: margin }, // Position on the left
      });

      // Step 5: Draw the RIGHT-SIDE table for transaction dates
      doc.autoTable({
        body: [
            [{ content: "Created At:", styles: { fontStyle: 'bold' } }, `${formatDate(selectedVendorTransaction.vendorCreatedAt)} ${formatTime(selectedVendorTransaction.vendorCreatedAt)}`],
            [{ content: "Last Updated At:", styles: { fontStyle: 'bold' } }, `${formatDate(selectedVendorTransaction.vendorUpdatedAt)} ${formatTime(selectedVendorTransaction.vendorUpdatedAt)}`],
            [{ content: "Description:", styles: { fontStyle: 'bold' } }, { content: selectedVendorTransaction.description || "N/A", styles: { cellWidth: 'wrap' } }],
        ],
        startY: startY, // Use the SAME startY to align it at the top
        theme: 'plain', 
        styles: { fontSize: 10, cellPadding: 3 }, 
        tableWidth: (pageWidth / 2) - margin, 
        margin: { left: pageWidth / 2 }, // Position on the right
      });

      // Step 6: Continue with the rest of the PDF (your existing code is good)
      startY = doc.autoTable.previous.finalY + 20;
      
      startY += 15;
      doc.autoTable({
        head: [['Total Amount', 'Received Amount', 'Remaining Amount']],
        body: [[
          `${(Number(selectedVendorTransaction.totalAmount) || 0).toFixed(2)}`,
          `${(Number(selectedVendorTransaction.totalAmountvendor) || 0).toFixed(2)}`,
          `${(
            Number(selectedVendorTransaction.remainingAmount) ||
            (Number(selectedVendorTransaction.totalAmount) - Number(selectedVendorTransaction.totalAmountvendor)) || 0
          ).toFixed(2)}`
        ]],
        startY: startY, theme: 'grid',
        headStyles: { fontStyle: 'bold', halign: 'center', fillColor: [230, 230, 230], textColor: 0 },
        bodyStyles: { fontSize: 11, halign: 'center' },
      });

      startY = doc.autoTable.previous.finalY + 30;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("Work Progress Stages", margin, startY);
      startY += 20;

      const tableColumns = [
        { header: "#", dataKey: "sn" },
        { header: "Company Stage", dataKey: "cStage" },
        { header: "Company Desc.", dataKey: "cDesc" },
        { header: "Status", dataKey: "status" },
        { header: "Vendor Stage", dataKey: "vStage" },
        { header: "Vendor Desc.", dataKey: "vDesc" },
        { header: "Date", dataKey: "date" },
      ];
      const tableRows = Array.from({ length: Math.max(selectedVendorTransaction.workingStage?.length || 0, selectedVendorTransaction.workingStagevendor?.length || 0) })
        .map((_, index) => ({
          sn: index + 1,
          cStage: selectedVendorTransaction.workingStage?.[index]?.workingStage || "N/A",
          cDesc: selectedVendorTransaction.workingStage?.[index]?.workingDescription || "N/A",
          status: selectedVendorTransaction.workingStage?.[index]?.workstatus || "incomplete",
          vStage: selectedVendorTransaction.workingStagevendor?.[index]?.workingStagevendor || "N/A",
          vDesc: selectedVendorTransaction.workingStagevendor?.[index]?.workingDescriptionvendor || "N/A",
          date: selectedVendorTransaction.workingStagevendor?.[index]?.stageDate ? formatDate(selectedVendorTransaction.workingStagevendor[index].stageDate) : "No date",
        }));
      doc.autoTable({
        columns: tableColumns,
        body: tableRows,
        startY: startY,
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: 'bold', fontSize: 9, halign: 'center' },
        bodyStyles: { fontSize: 9, cellPadding: 4, valign: 'middle' },
        alternateRowStyles: { fillColor: [245, 245, 245] },
        columnStyles: {
          sn: { cellWidth: 25, halign: 'center' },
          cStage: { cellWidth: 70 },
          vStage: { cellWidth: 70 },
          status: { cellWidth: 60, halign: 'center' },
          date: { cellWidth: 60, halign: 'center' },
        },
        didDrawCell: (data) => {
          if (data.column.dataKey === 'status' && data.cell.section === 'body') {
            const text = data.cell.text[0]?.toLowerCase();
            let fillColor;
            if (text === 'complete') fillColor = [211, 255, 211];
            else if (text === 'incomplete') fillColor = [255, 211, 211];
            if (fillColor) {
              doc.setFillColor(...fillColor);
              doc.rect(data.cell.x, data.cell.y, data.cell.width, data.cell.height, 'F');
              doc.setTextColor(0);
              doc.text(data.cell.text, data.cell.x + data.cell.padding('left'), data.cell.y + data.cell.height / 2, { baseline: 'middle' });
            }
          }
        },
        didDrawPage: (data) => {
          doc.setFontSize(10);
          doc.setTextColor(150);
          doc.text(
            `Page ${doc.internal.getCurrentPageInfo().pageNumber} of ${doc.internal.getNumberOfPages()}`,
            pageWidth / 2,
            doc.internal.pageSize.getHeight() - 20,
            { align: 'center' }
          );
        }
      });
      doc.save(`Vendor_Transaction_${selectedVendorTransaction.vendorName?.vendorName || "Details"}_${new Date().toISOString().slice(0,10)}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    }
  };
  

  const togglePaymentStatus = async (id) => {
    try {
      const transactionToUpdate = allVendorTransactions.find(txn => txn.id === id);
      if (!transactionToUpdate) return;

      const newStatus = transactionToUpdate.paymentstatus === "pending" ? "paid" : "pending";

      await fetch(`/api/vendor-transaction/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentstatus: newStatus }),
      });

      const updatedAllVendorTransactions = allVendorTransactions.map(txn =>
        txn.id === id ? { ...txn, paymentstatus: newStatus } : txn
      );
      const updatedFilteredVendorTransactions = filteredVendorTransactions.map(txn =>
        txn.id === id ? { ...txn, paymentstatus: newStatus } : txn
      );

      setAllVendorTransactions(updatedAllVendorTransactions);
      setFilteredVendorTransactions(updatedFilteredVendorTransactions);

      if (selectedVendorTransaction && selectedVendorTransaction.id === id) {
        setSelectedVendorTransaction({ ...selectedVendorTransaction, paymentstatus: newStatus });
      }

    } catch (error) {
      console.error("Error updating payment status:", error);
      setError("Failed to update payment status. Please try again.");
    }
  };

    const toggleWorkStatus = async (transactionId, stageIndex) => {
    try {
      const transactionToUpdate = allVendorTransactions.find(txn => txn.id === transactionId);
      if (!transactionToUpdate || !transactionToUpdate.workingStage) return;
      const updatedWorkingStage = [...transactionToUpdate.workingStage];

      const currentStatus = updatedWorkingStage[stageIndex]?.workstatus || "incomplete";
      const newStatus = currentStatus === "incomplete" ? "complete" : "incomplete";

      updatedWorkingStage[stageIndex] = {
        ...updatedWorkingStage[stageIndex],
        workstatus: newStatus
      };

      await fetch(`/api/vendor-transaction/${transactionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workingStage: updatedWorkingStage }),
      });

      const updatedAllVendorTransactions = allVendorTransactions.map(txn =>
        txn.id === transactionId ? { ...txn, workingStage: updatedWorkingStage } : txn
      );
      const updatedFilteredVendorTransactions = filteredVendorTransactions.map(txn =>
        txn.id === transactionId ? { ...txn, workingStage: updatedWorkingStage } : txn
      );

      setAllVendorTransactions(updatedAllVendorTransactions);
      setFilteredVendorTransactions(updatedFilteredVendorTransactions);

      if (selectedVendorTransaction && selectedVendorTransaction.id === transactionId) {
        setSelectedVendorTransaction({ ...selectedVendorTransaction, workingStage: updatedWorkingStage });
      }

    } catch (error) {
      console.error("Error updating work status:", error);
      setError("Failed to update work status. Please try again.");
    }
  };

  const handleDelete = async () => {
    try {
      setIsLoading(true);
      const response = await axios.delete(`/api/vendor-transaction/${transactionToDelete.id}`);
      if (response.status === 200) {
        setAllVendorTransactions(prev => prev.filter(txn => txn.id !== transactionToDelete.id));
        setFilteredVendorTransactions(prev => prev.filter(txn => txn.id !== transactionToDelete.id));
        setShowDeleteModal(false);
        setError("");
        setTransactionToDelete(null);
      }
    } catch (err) {
      console.error("Error deleting transaction:", err);
      setError("Failed to delete transaction. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setTransactionToDelete(null);
  };

  const confirmDelete = (txn) => {
    setTransactionToDelete(txn);
    setShowDeleteModal(true);
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentTransactions = filteredVendorTransactions.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredVendorTransactions.length / itemsPerPage);

  const renderPagination = () => {
    const pages = [];

    if (serverPage > 1) {
      pages.push(
        <Button key="srv-prev" variant="outline-dark" size="sm" onClick={() => fetchData(serverPage - 1)}>
          Prev 100
        </Button>
      );
    }

    if (currentPage > 1) {
      pages.push(
        <Button key="prev" onClick={() => setCurrentPage(currentPage - 1)}>
          <FaAngleLeft /> Prev
        </Button>
      );
    }

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
        pages.push(
          <Button
            key={i}
            variant={i === currentPage ? "dark" : "outline-primary"}
            onClick={() => setCurrentPage(i)}
          >
            {i}
          </Button>
        );
      } else if (
        (i === currentPage - 2 && currentPage > 3) ||
        (i === currentPage + 2 && currentPage < totalPages - 2)
      ) {
        pages.push(<span key={`ellipsis-${i}`} className="mx-2">...</span>);
      }
    }

    if (currentPage < totalPages) {
      pages.push(
        <Button key="next" onClick={() => setCurrentPage(currentPage + 1)}>
          Next <FaAngleRight />
        </Button>
      );
    }

    if (hasNextServerPage) {
      pages.push(
        <Button key="srv-next" variant="dark" size="sm" onClick={() => fetchData(serverPage + 1)}>
          Next 100
        </Button>
      );
    }

    return <div className="d-flex flex-wrap gap-2 justify-content-center align-items-center my-3">{pages}</div>;
  };

  if (isLoading || userRole === null) {
    return <AppLoader label="Loading vendor transactions..." />;
  }

  // ... (rest of component) ...

  return (
    <div className="ui-page page-enter">
      {/* Modern Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-amber-500 text-slate-950 shadow-sm">
              <FaClipboard className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 m-0 truncate">
                Vendor Transactions
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 m-0">
                {totalDocs} total · batch {serverPage}
              </p>
            </div>
          </div>
          <div className="md:hidden shrink-0">
            <AddComponent title="Add" router={router} route="/vendor/transaction/add" />
          </div>
        </div>

        <div className="hidden md:block">
          <AddComponent title="Add Vendor Transaction" router={router} route="/vendor/transaction/add" />
        </div>
      </div>

      {error && (
        <Alert variant="danger" className="text-center fw-semibold mb-3">
          {error}
        </Alert>
      )}

      {/* Filter Bar */}
      <div className="ui-card p-3 sm:p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3">
          <div className="md:col-span-6">
            <label className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Vendor Name
            </label>
            <div className="ui-search">
              <FaSearch className="text-slate-400 shrink-0 text-xs" />
              <input
                type="text"
                value={searchName}
                onChange={handleSearch}
                placeholder="Search vendor name..."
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

      {/* Mobile Card List */}
      <div className="md:hidden space-y-2.5 mb-3">
        {currentTransactions.length > 0 ? (
          currentTransactions.map((txn, index) => {
            const total = Number(txn.totalAmount) || 0;
            const paid = Number(txn.totalAmountvendor) || 0;
            const due = txn.remainingAmount !== undefined && txn.remainingAmount !== null
              ? Number(txn.remainingAmount)
              : total - paid;
            const isPending = txn.paymentstatus === "pending";
            return (
              <div key={txn.id} className="ui-card p-3">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 m-0 truncate">
                      {(currentPage - 1) * itemsPerPage + index + 1}. {txn.vendorName?.vendorName || "N/A"}
                    </p>
                    <p className="text-[10px] text-slate-400 m-0">
                      {formatDate(txn.vendorCreatedAt)} · {formatTime(txn.vendorCreatedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePaymentStatus(txn.id)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide shrink-0 border transition ${
                      isPending
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    {txn.paymentstatus}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-center rounded-xl bg-slate-50 border border-slate-100 p-2 mb-2">
                  <div>
                    <p className="text-[9px] uppercase text-slate-400 m-0">Total</p>
                    <p className="text-[11px] font-bold text-slate-800 m-0">₹{total.toFixed(0)}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase text-slate-400 m-0">Paid</p>
                    <p className="text-[11px] font-bold text-emerald-700 m-0">₹{paid.toFixed(0)}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase text-slate-400 m-0">Due</p>
                    <p className="text-[11px] font-bold text-indigo-700 m-0">₹{due.toFixed(0)}</p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => { setSelectedVendorTransaction(txn); setShowModal(true); }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white transition"
                    title="View"
                  >
                    <FaEye className="w-3.5 h-3.5" />
                  </button>
                  <EditComponent router={router} route="/vendor/transaction/edit" id={txn.id} />
                  <DeleteComponent confirmDelete={confirmDelete} transaction={txn} />
                </div>
              </div>
            );
          })
        ) : (
          <div className="ui-card py-10 text-center text-xs text-slate-400">
            No vendor transactions found.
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
                <th className="px-4 py-3.5">Vendor Name</th>
                <th className="px-4 py-3.5">Created</th>
                <th className="px-4 py-3.5 text-right">Total</th>
                <th className="px-4 py-3.5 text-right">Received</th>
                <th className="px-4 py-3.5 text-right">Remaining</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {currentTransactions.length > 0 ? (
                currentTransactions.map((txn, index) => {
                  const total = Number(txn.totalAmount) || 0;
                  const paid = Number(txn.totalAmountvendor) || 0;
                  const due = txn.remainingAmount !== undefined && txn.remainingAmount !== null
                    ? Number(txn.remainingAmount)
                    : total - paid;
                  const isPending = txn.paymentstatus === "pending";
                  return (
                    <tr key={txn.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5 text-center text-slate-400 font-medium">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {txn.vendorName?.vendorName || "N/A"}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="text-slate-700 font-medium">{formatDate(txn.vendorCreatedAt)}</span>
                        <span className="block text-xs text-slate-400">{formatTime(txn.vendorCreatedAt)}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <span className="ui-pill bg-slate-100 text-slate-800">₹{total.toFixed(2)}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <span className="ui-pill bg-emerald-50 text-emerald-700">₹{paid.toFixed(2)}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <span className="ui-pill bg-indigo-50 text-indigo-700">₹{due.toFixed(2)}</span>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => togglePaymentStatus(txn.id)}
                          className={`rounded-full px-3 py-1 text-xs font-bold capitalize border transition ${
                            isPending
                              ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-600 hover:text-white"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-600 hover:text-white"
                          }`}
                        >
                          {txn.paymentstatus}
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => { setSelectedVendorTransaction(txn); setShowModal(true); }}
                            title="View Details"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white transition"
                          >
                            <FaEye className="w-3.5 h-3.5" />
                          </button>
                          <EditComponent router={router} route="/vendor/transaction/edit" id={txn.id} />
                          <DeleteComponent confirmDelete={confirmDelete} transaction={txn} />
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                    No vendor transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {renderPagination()}

      <Container fluid className="px-0">
        <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered scrollable>
            <Modal.Header closeButton className="bg-light border-bottom">
                <Modal.Title className="d-flex align-items-center gap-2">
                    <FaClipboard className="text-primary" />
                    <span className="fs-5">Vendor Transaction Details</span>
                    <Button
                        variant="outline-warning"
                        size="sm"
                        className="ms-auto rounded-pill fw-bold fs-6 text-center justify-content-center align-items-center d-flex gap-1 text-dark"
                        onClick={downloadPDF}
                        title="Download as PDF"
                    >
                        <FaFilePdf className="me-1" />PDF
                    </Button>
                </Modal.Title>
            </Modal.Header>
            <Modal.Body id="pdf-content" className="px-3 py-2">
            {selectedVendorTransaction && (
              <div>
                <Row className="g-3 mb-3">
                  <Col xs={12} sm={6}>
                    <p>
                      <FaUser className="me-2 text-secondary" />
                      <strong>Vendor Name:</strong> {selectedVendorTransaction.vendorName?.vendorName || "N/A"}
                    </p>
                    <p>
                      <FaPhone className="me-2 text-secondary" />
                      <strong>Phone:</strong> {selectedVendorTransaction.vendorName?.vendorMobile || "N/A"}
                    </p>
                    <p>
                      <FaMapMarkerAlt className="me-2 text-secondary" />
                      <strong>Location:</strong>
                    </p>
                    <div className="fw-bold ms-4">
                      {[
                        selectedVendorTransaction.vendorName?.state,
                        selectedVendorTransaction.vendorName?.district,
                        selectedVendorTransaction.vendorName?.tehsil,
                        selectedVendorTransaction.vendorName?.near_village
                      ].filter(Boolean).join(' • ')}
                    </div>
                  </Col>
                  <Col xs={12} sm={6}>
                    <p>
                      <FaCalendarAlt className="me-2 text-secondary" />
                      <strong>Created At:</strong> {formatDate(selectedVendorTransaction.vendorCreatedAt)} {formatTime(selectedVendorTransaction.vendorCreatedAt)}
                    </p>
                    <p>
                      <FaCalendarAlt className="me-2 text-secondary" />
                      <strong>Last Updated At:</strong> {formatDate(selectedVendorTransaction.vendorUpdatedAt)} {formatTime(selectedVendorTransaction.vendorUpdatedAt)}
                    </p>
                  </Col>
                </Row>
                 {/* ... (rest of the modal body is correct) ... */}
                 <Row className="g-3 text-center mb-3">
                  <Col xs={12} md={4}>
                    <div className="bg-light rounded shadow-sm p-2">
                      <p className="mb-1 fw-bold text-dark">Total Amount</p>
                      <p className="text-success">
                        <FaRupeeSign /> {selectedVendorTransaction.totalAmount?.toFixed(2)}
                      </p>
                    </div>
                  </Col>
                  <Col xs={12} md={4}>
                    <div className="bg-light rounded shadow-sm p-2">
                      <p className="mb-1 fw-bold text-dark">Received Amount</p>
                      <p className="text-primary">
                        <FaRupeeSign /> {selectedVendorTransaction.totalAmountvendor?.toFixed(2)}
                      </p>
                    </div>
                  </Col>
                  <Col xs={12} md={4}>
                    <div className="bg-light rounded shadow-sm p-2">
                      <p className="mb-1 fw-bold text-dark">Remaining Amount</p>
                      <p className="text-danger">
                        <FaRupeeSign /> {selectedVendorTransaction.remainingAmount?.toFixed(2) || (selectedVendorTransaction.totalAmount - selectedVendorTransaction.totalAmountvendor).toFixed(2)}
                      </p>
                    </div>
                  </Col>
                </Row>

                {/* Payment Status & Description */}
                <Row className="mb-3">
                  <Col xs={12}>
                    <p>
                      <strong>Payment Status:</strong>{" "}
                      <Button
                        variant={selectedVendorTransaction.paymentstatus === "pending" ? "danger" : "success"}
                        onClick={() => togglePaymentStatus(selectedVendorTransaction.id)}
                        className="rounded-pill text-capitalize fw-bold fs-6 ms-2"
                        size="sm"
                      >
                        {selectedVendorTransaction.paymentstatus}
                      </Button>
                    </p>
                    <p>
                      <strong>Transaction Description:</strong> {selectedVendorTransaction.description || "N/A"}
                    </p>
                  </Col>
                </Row>

                {/* Working Stage Table */}
                <hr />
                <h6 className="text-secondary mb-3">
                  <FaWrench className="me-2" />Work Progress Stages
                </h6>
                <div className="table-responsive">
                  <Table bordered hover className="text-center align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>S.No</th>
                        <th>Company Stage</th>
                        <th>Company Description</th>
                        <th>Work Status</th>
                        <th>Vendor Stage</th>
                        <th>Vendor Description</th>
                        <th>Stage Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({
                        length: Math.max(
                          selectedVendorTransaction.workingStage?.length || 0,
                          selectedVendorTransaction.workingStagevendor?.length || 0
                        )
                      }).map((_, index) => {
                        const companyStage = selectedVendorTransaction.workingStage?.[index];
                        const vendorStage = selectedVendorTransaction.workingStagevendor?.[index];
                        const workStatus = companyStage?.workstatus || "incomplete";

                        return (
                          <tr key={index}>
                            <td>{index + 1}</td>
                            <td>{companyStage?.workingStage || "N/A"}</td>
                            <td>{companyStage?.workingDescription || "N/A"}</td>
                            <td>
                              <Button
                                variant={workStatus === "incomplete" ? "danger" : "success"}
                                onClick={() => toggleWorkStatus(selectedVendorTransaction.id, index)}
                                className="rounded-pill text-capitalize fw-bold"
                                size="sm"
                                disabled={!companyStage}
                              >
                                {workStatus === "incomplete" ? (
                                  <>
                                    <FaTimesCircle className="me-1" />
                                    Incomplete
                                  </>
                                ) : (
                                  <>
                                    <FaCheckCircle className="me-1" />
                                    Complete
                                  </>
                                )}
                              </Button>
                              {!companyStage && (
                                <small className="d-block text-muted mt-1">No stage data</small>
                              )}
                            </td>
                            <td>{vendorStage?.workingStagevendor || "N/A"}</td>
                            <td>{vendorStage?.workingDescriptionvendor || "N/A"}</td>
                            <td>
                              {vendorStage?.stageDate ? (
                                <div>
                                  <div className="fw-bold text-primary">
                                    {new Date(vendorStage.stageDate).toLocaleDateString('en-GB')}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-muted">No date</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>
              </div>
            )}
          </Modal.Body>
        </Modal>

        <Modal show={showDeleteModal} onHide={handleCancelDelete}>
          {/* ... (Delete modal is correct) ... */}
          <Modal.Header closeButton>
            <Modal.Title>Delete Transaction</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Are you sure you want to delete this transaction?
            <ul className="mt-3">
              <li><strong>Vendor:</strong> {transactionToDelete?.vendorName?.vendorName}</li>
              
              <li><strong>Amount:</strong> ₹{transactionToDelete?.totalAmount}</li>
            </ul>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCancelDelete}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </div>
  );
};

export default ViewVendorTransaction;