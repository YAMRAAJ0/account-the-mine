"use client";

import React, { useEffect, useState, useRef } from "react";
import { Container, Row, Col, Table, Button, Modal, Form, InputGroup, Spinner, Alert, Badge, Card } from "react-bootstrap";
import axios from "axios";
import { FaEye, FaSearch, FaRupeeSign, FaClipboard, FaWrench, FaFilePdf, FaUser, FaMapMarkerAlt, FaCalendarAlt, FaAngleLeft, FaAngleRight, FaCheckCircle, FaTimesCircle, FaTrash } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { DeleteComponent, EditComponent ,AddComponent} from "../../components/button";
import AppLoader from "../../components/AppLoader";
import {formatDate, formatTime} from "../../components/dateformate";

const ViewClientTransaction = () => {
  const router = useRouter();

  const [userRole, setUserRole] = useState(null);
  const [allTransactions, setAllTransactions] = useState([]); 
  const [filteredTransactions, setFilteredTransactions] = useState([]); 
  const [searchName, setSearchName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(""); 
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);

  const [paymentStatusLoadingId, setPaymentStatusLoadingId] = useState(null);
  const [workStatusLoadingId, setWorkStatusLoadingId] = useState(null); 

  const itemsPerPage = 10;
  const [currentPage, setCurrentPage] = useState(1);
  const [serverPage, setServerPage] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);
  const [hasNextServerPage, setHasNextServerPage] = useState(false);

  // Function to load jsPDF dynamically
  const loadJsPDF = async () => {
    return new Promise((resolve, reject) => {
      if (typeof window !== "undefined" && window.jspdf) {
        resolve(window.jspdf);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      script.onload = () => window.jspdf ? resolve(window.jspdf) : reject(new Error('jsPDF failed to load'));
      script.onerror = () => reject(new Error('Failed to load jsPDF script'));
      document.head.appendChild(script);
    });
  };

  // Function to load jsPDF AutoTable plugin
  const loadAutoTable = async () => {
    return new Promise((resolve, reject) => {
      if (typeof window !== "undefined" && window.jspdf?.jsPDF?.API?.autoTable) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.31/jspdf.plugin.autotable.min.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load AutoTable plugin'));
      document.head.appendChild(script);
    });
  };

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
      setError("");
      try {
        const res = await axios.get(`/api/client-transaction?limit=100&page=${pageToLoad}&where[source][equals]=manager`);
        if (!res.data || !Array.isArray(res.data.docs)) {
          throw new Error("Invalid response format from server");
        }
        setAllTransactions(res.data.docs);
        setFilteredTransactions(res.data.docs);
        setTotalDocs(res.data.totalDocs ?? res.data.docs.length);
        setHasNextServerPage(Boolean(res.data.hasNextPage));
        setServerPage(pageToLoad);
        setCurrentPage(1);
      } catch (err) {
        console.error("API Error:", err);
        setError(`Failed to load transactions: ${err.message}.`);
      } finally {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    if (userRole) fetchData(1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userRole]);

  const applyFilters = (name, start, end) => {
    const searchTerm = name.toLowerCase();
    const startDateObj = start ? new Date(start) : null;
    const endDateObj = end ? new Date(end) : null;

    if (endDateObj) {
      endDateObj.setHours(23, 59, 59, 999);
    }

    const results = allTransactions.filter((transaction) => {
      const clientName = transaction.clientName?.clientName?.toLowerCase() || "";
      const transactionDate = new Date(transaction.clientCreatedAt);
      const matchesName = clientName.includes(searchTerm);
      const afterStartDate = !startDateObj || transactionDate >= startDateObj;
      const beforeEndDate = !endDateObj || transactionDate <= endDateObj;
      return matchesName && afterStartDate && beforeEndDate;
    });

    setFilteredTransactions(results);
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

  // Replace your existing downloadPDF function with this complete, corrected version.

  const downloadPDF = async () => {
  if (typeof window === "undefined" || !selectedTransaction) return;

  setIsPdfLoading(true);
  try {
    // Load the PDF generation libraries
    await loadJsPDF();
    await loadAutoTable();

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 40;
    let startY = 0;

    // ===== 1. Document Header =====
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Client Transaction Report", pageWidth / 2, startY + 50, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(`For: ${selectedTransaction.clientName?.clientName || "N/A"}`, pageWidth / 2, startY + 68, { align: "center" });
    doc.setDrawColor(200);
    doc.line(margin, startY + 85, pageWidth - margin, startY + 85);
    startY = 100;

    // ===== 2. Client & Transaction Info (Two-column Layout) =====
    doc.autoTable({
      body: [
        [{ content: "Query License:", styles: { fontStyle: 'bold' } }, selectedTransaction.query_license?.query_license || "N/A"],
        [{ content: "Mining License:", styles: { fontStyle: 'bold' } }, selectedTransaction.mining_license?.mining_license || "N/A"],
        [{ content: "Nearby Village:", styles: { fontStyle: 'bold' } }, selectedTransaction.near_village?.near_village || "N/A"],
        [{ content: "Payment Status:", styles: { fontStyle: 'bold' } }, selectedTransaction.paymentstatus?.charAt(0).toUpperCase() + selectedTransaction.paymentstatus?.slice(1) || "N/A"],
      ],
      startY: startY, theme: 'plain', styles: { fontSize: 10, cellPadding: 3 }, tableWidth: (pageWidth / 2) - margin, margin: { left: margin },
    });
    doc.autoTable({
      body: [
        [{ content: "Created At:", styles: { fontStyle: 'bold' } }, `${formatDate(selectedTransaction.clientCreatedAt)}`],
        [{ content: "Last Updated At:", styles: { fontStyle: 'bold' } }, `${formatDate(selectedTransaction.clientUpdatedAt)}`],
        [{ content: "Transaction Desc:", styles: { fontStyle: 'bold' } }, selectedTransaction.description || "N/A"],
      ],
      startY: startY, theme: 'plain', styles: { fontSize: 10, cellPadding: 3 }, tableWidth: (pageWidth / 2) - margin, margin: { left: pageWidth / 2 },
    });
    startY = doc.autoTable.previous.finalY + 20;

    // ===== 3. Financial Summary =====
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Financial Summary", margin, startY);
    startY += 15;
    doc.autoTable({
      head: [['Total Amount', 'Received Amount', 'Remaining Amount']],
      body: [[
        `${(Number(selectedTransaction.totalAmount) || 0).toFixed(2)}`,
        `${(Number(selectedTransaction.totalAmountclient) || 0).toFixed(2)}`,
        `${(
          Number(selectedTransaction.remainingAmount) ||
          (Number(selectedTransaction.totalAmount) - Number(selectedTransaction.totalAmountclient)) || 0
        ).toFixed(2)}`
      ]],
      startY: startY, theme: 'grid',
      headStyles: { fontStyle: 'bold', halign: 'center', fillColor: [230, 230, 230], textColor: 0 },
      bodyStyles: { fontSize: 11, halign: 'center' },
    });
    startY = doc.autoTable.previous.finalY + 30;

    // ===== 4. Work Progress Stages Table =====
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Work Progress Stages", margin, startY);
    startY += 20;

    const tableColumns = [
        { header: "#", dataKey: "sn" }, { header: "Company Stage", dataKey: "cStage" }, { header: "Company Desc.", dataKey: "cDesc" },
        { header: "Status", dataKey: "status" }, { header: "Client Stage", dataKey: "clStage" }, { header: "Client Desc.", dataKey: "clDesc" }, { header: "Date", dataKey: "date" },
    ];
    const tableRows = Array.from({ length: Math.max(selectedTransaction.workingStage?.length || 0, selectedTransaction.workingStageclient?.length || 0) })
        .map((_, index) => ({
            sn: index + 1,
            cStage: selectedTransaction.workingStage?.[index]?.workingStage || "N/A",
            cDesc: selectedTransaction.workingStage?.[index]?.workingDescription || "N/A",
            status: selectedTransaction.workingStage?.[index]?.workstatus || "incomplete",
            clStage: selectedTransaction.workingStageclient?.[index]?.workingStageclient || "N/A",
            clDesc: selectedTransaction.workingStageclient?.[index]?.workingDescriptionclient || "N/A",
            date: selectedTransaction.workingStageclient?.[index]?.stageDate ? formatDate(selectedTransaction.workingStageclient[index].stageDate) : "No date",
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
            clStage: { cellWidth: 70 },
            status: { cellWidth: 60, halign: 'center' },
            date: { cellWidth: 60, halign: 'center' },
        },
        didDrawCell: (data) => {

            if (data.column.dataKey === 'status' && data.cell.section === 'body') {
                const text = data.cell.text[0]?.toLowerCase();
                let fillColor;
                if (text === 'complete') {
                    fillColor = [211, 255, 211]; // Light green
                } else if (text === 'incomplete') {
                    fillColor = [255, 211, 211]; // Light red
                }
                
                if (fillColor) {
                    doc.setFillColor(fillColor[0], fillColor[1], fillColor[2]);
                    doc.rect(data.cell.x, data.cell.y, data.cell.width, data.cell.height, 'F');
                    doc.setTextColor(0); // Reset text color to black for readability
                    doc.text(data.cell.text, data.cell.x + data.cell.padding('left'), data.cell.y + data.cell.height / 2, {
                        baseline: 'middle'
                    });
                }
            }
        },
        didDrawPage: (data) => {
            // Add a footer to each page
            doc.setFontSize(10);
            doc.setTextColor(150);
            doc.text(`Page ${doc.internal.getCurrentPageInfo().pageNumber} of ${doc.internal.getNumberOfPages()}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 20, { align: 'center' });
        }
    });

    // Save the PDF
    doc.save(`Transaction_${selectedTransaction.clientName?.clientName || "Details"}_${new Date().toISOString().slice(0,10)}.pdf`);

  } catch (error) {
      console.error("Error generating PDF:", error);
      setError("Failed to generate PDF. Please check the console.");
  } finally {
      setIsPdfLoading(false);
  }
};

  const togglePaymentStatus = async (id) => {
    setPaymentStatusLoadingId(id); 
    try {
      const transactionToUpdate = allTransactions.find((txn) => txn.id === id);
      if (!transactionToUpdate) return;
      const newStatus = transactionToUpdate.paymentstatus === "pending" ? "Received" : "pending";
      await fetch(`/api/client-transaction/${id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentstatus: newStatus }),
      });
      const updateTxns = (txns) => txns.map((txn) => txn.id === id ? { ...txn, paymentstatus: newStatus } : txn);
      setAllTransactions(updateTxns(allTransactions));
      setFilteredTransactions(updateTxns(filteredTransactions));
      if (selectedTransaction && selectedTransaction.id === id) {
        setSelectedTransaction({ ...selectedTransaction, paymentstatus: newStatus });
      }
    } catch (error) {
      console.error("Error updating payment status:", error);
      setError("Failed to update payment status. Please try again.");
    } finally {
      setPaymentStatusLoadingId(null); 
    }
  };

  const toggleWorkStatus = async (transactionId, stageIndex) => {
    setWorkStatusLoadingId({ transactionId, stageIndex }); 
    try {
      const transactionToUpdate = allTransactions.find((txn) => txn.id === transactionId);
      if (!transactionToUpdate || !transactionToUpdate.workingStage) return;
      const updatedWorkingStage = [...transactionToUpdate.workingStage];
      const currentStatus = updatedWorkingStage[stageIndex]?.workstatus || "incomplete";
      const newStatus = currentStatus === "incomplete" ? "complete" : "incomplete";
      updatedWorkingStage[stageIndex] = { ...updatedWorkingStage[stageIndex], workstatus: newStatus };
      await fetch(`/api/client-transaction/${transactionId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workingStage: updatedWorkingStage }),
      });
      const updateTxns = (txns) => txns.map((txn) => txn.id === transactionId ? { ...txn, workingStage: updatedWorkingStage } : txn);
      setAllTransactions(updateTxns(allTransactions));
      setFilteredTransactions(updateTxns(filteredTransactions));
      if (selectedTransaction && selectedTransaction.id === transactionId) {
        setSelectedTransaction({ ...selectedTransaction, workingStage: updatedWorkingStage });
      }
    } catch (error) {
      console.error("Error updating work status:", error);
      setError("Failed to update work status. Please try again.");
    } finally {
      setWorkStatusLoadingId(null); 
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentTransactions = filteredTransactions.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

  const renderPagination = () => {
    const pages = [];
    if (serverPage > 1) {
      pages.push(<Button key="srv-prev" variant="outline-dark" size="sm" onClick={() => fetchData(serverPage - 1)}>Prev 100</Button>);
    }
    if (currentPage > 1) {
      pages.push(<Button key="prev" onClick={() => setCurrentPage(currentPage - 1)}><FaAngleLeft /> Prev</Button>);
    }
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
        pages.push(<Button key={i} variant={i === currentPage ? "dark" : "outline-primary"} onClick={() => setCurrentPage(i)}>{i}</Button>);
      } else if ((i === currentPage - 2 && currentPage > 3) || (i === currentPage + 2 && currentPage < totalPages - 2)) {
        pages.push(<span key={`ellipsis-${i}`} className="mx-2">...</span>);
      }
    }
    if (currentPage < totalPages) {
      pages.push(<Button key="next" onClick={() => setCurrentPage(currentPage + 1)}>Next <FaAngleRight /></Button>);
    }
    if (hasNextServerPage) {
      pages.push(<Button key="srv-next" variant="dark" size="sm" onClick={() => fetchData(serverPage + 1)}>Next 100</Button>);
    }
    return <div className="d-flex flex-wrap gap-2 justify-content-center align-items-center my-3">{pages}</div>;
  };

  if (isLoading || userRole === null) {
    return <AppLoader label="Loading client transactions..." />;
  }

  if (userRole !== "admin" && userRole !== "manager" && userRole !== "staff") {
    return (
      <Container className="text-center mt-5">
        <Alert variant="danger"><FaClipboard className="me-2" /> {error}</Alert>
      </Container>
    );
  }



      const handleDelete = async () => {
        try {
          setIsLoading(true);
          const response = await axios.delete(`/api/client-transaction/${transactionToDelete.id}`);
          if (response.status === 200) {
            setAllTransactions(prev => prev.filter(txn => txn.id !== transactionToDelete.id));
            setFilteredTransactions(prev => prev.filter(txn => txn.id !== transactionToDelete.id));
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
  



  return (
    <div className="ui-page page-enter">
      <Container fluid className="mb-5">
      <Row className="align-items-center mb-4 text-center text-md-start">
  {/* Title */}
  <Col xs={12} md={4} className="mb-3 mb-md-0">
    <h4 className="fw-bold d-flex justify-content-center justify-content-md-start align-items-center mb-0">
      <FaClipboard className="me-2" />
      Client Transactions
    </h4>
    <small className="text-muted">{totalDocs} total (batch {serverPage}, 100/request)</small>
  </Col>



  {/* Add Vendor Button */}
  <Col xs={12} md={4}>
    <AddComponent title="Add Client Transaction" router={router} route="/client/transaction/add" />
  </Col>
<div className="py-1 md:hidden"></div>
  <Col xs={12} md={4}>
    <AddComponent title="View Voucher" router={router} route="/client/transaction/voucher" />
  </Col>
</Row>

        {error && <Alert variant="danger" className="text-center fw-semibold">{error}</Alert>}
        <Form className="mb-4">
          <Row className="gy-3">
            <Col xs={12} md={4}>
              <Form.Label>Client Name</Form.Label>
              <InputGroup>
                <Form.Control type="text" value={searchName} onChange={handleSearch} placeholder="Search by client name..." />
                <InputGroup.Text><FaSearch /></InputGroup.Text>
              </InputGroup>
            </Col>
            <Col xs={6} md={4}>
              <Form.Label>Start Date</Form.Label>
              <Form.Control type="date" value={startDate} onChange={handleStartDateChange} />
            </Col>
            <Col xs={6} md={4}>
              <Form.Label>End Date</Form.Label>
              <Form.Control type="date" value={endDate} onChange={handleEndDateChange} />
            </Col>
          </Row>
        </Form>
        <div className="table-responsive">
          <Table className="table-bordered table-hover text-center align-middle">
            <thead className="table-dark">
              <tr>
                <th>S.No</th><th>Client Name</th><th>Created At</th><th>Total Amount</th>
                <th>Received Amount</th><th>Remaining Amount</th>
                <th>Payment Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentTransactions.length > 0 ? (
                currentTransactions.map((txn, index) => (
                  <tr key={txn.id}>
                    <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                    <td>{txn.clientName?.clientName || "N/A"}</td>
                    <td>{formatDate(txn.clientCreatedAt)}<br /><small><span className="fw-semibold">{formatTime(txn.clientCreatedAt)}</span></small></td>
                    <td>
                       <div className="flex items-center justify-center gap-1">
                                        <FaRupeeSign />
                                        {txn.totalAmount?.toFixed(2) || "0.00"}
                                      </div>
                    </td>           
                    <td>
                       <div className="flex items-center justify-center gap-1">
                                        <FaRupeeSign />
                                        {txn.totalAmountclient?.toFixed(2) || "0.00"}
                                      </div>
                    </td>
                    <td>
                       <div className="flex items-center justify-center gap-1">
                                        <FaRupeeSign />
                                        {(txn.remainingAmount || (txn.totalAmount - txn.totalAmountclient)).toFixed(2)}
                                      </div>
                    </td>
                    <td>
                      <Button variant={txn.paymentstatus === "pending" ? "danger" : "success"} onClick={() => togglePaymentStatus(txn.id)}
                        className="rounded-pill text-capitalize fw-bold fs-6" disabled={paymentStatusLoadingId === txn.id}>
                        {paymentStatusLoadingId === txn.id ? <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" /> : txn.paymentstatus}
                      </Button>
                    </td>
                    <td>
                    <div className="d-flex justify-content-center gap-2">
                      <EditComponent router={router} route="/client/transaction/edit" id={txn.id} />
                        <Button variant="info" onClick={() => { setSelectedTransaction(txn); setShowModal(true); }}><FaEye /></Button>
                          <DeleteComponent confirmDelete={confirmDelete} transaction={txn} />

                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={8} className="fw-semibold text-secondary">No client transactions found.</td></tr>
              )}
            </tbody>
          </Table>
        </div>
        {renderPagination()}
        <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered scrollable>
          <Modal.Header closeButton className="bg-light border-bottom">
            <Modal.Title className="d-flex align-items-center gap-2">
              <FaClipboard className="text-primary" /><span className="fs-5">Client Transaction Details</span>
              <Button variant="outline-warning" size="sm" className="ms-auto rounded-pill fw-bold fs-6 text-center justify-content-center align-items-center d-flex gap-1 text-dark"
                onClick={downloadPDF} disabled={isPdfLoading} title="Download as PDF">
                {isPdfLoading ? <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" /> : <FaFilePdf className="me-1" />}PDF
              </Button>
            </Modal.Title>
          </Modal.Header>
          <Modal.Body id="pdf-content" className="px-3 py-2">
            {selectedTransaction && (
              <div>
                <Row className="g-3 mb-3">
                  <Col xs={12} sm={6}>
                    <p><FaUser className="me-2 text-secondary" /><strong>Client Name:</strong> {selectedTransaction.clientName?.clientName || "N/A"}</p>
                    <p><FaWrench className="me-2 text-secondary" /><strong>Query License:</strong> {selectedTransaction.query_license?.query_license || "N/A"}</p>
                    <p><FaWrench className="me-2 text-secondary" /><strong>Mining License:</strong> {selectedTransaction.mining_license?.mining_license || "N/A"}</p>
                    <p><FaMapMarkerAlt className="me-2 text-secondary" /><strong>Nearby Village:</strong> {selectedTransaction.near_village?.near_village || "N/A"}</p>
                  </Col>
                  <Col xs={12} sm={6}>
                    <p><FaCalendarAlt className="me-2 text-secondary" /><strong>Created At:</strong> {formatDate(selectedTransaction.clientCreatedAt)} {formatTime(selectedTransaction.clientCreatedAt)}</p>
                    <p><FaCalendarAlt className="me-2 text-secondary" /><strong>Last Updated At:</strong> {formatDate(selectedTransaction.clientUpdatedAt)} {formatTime(selectedTransaction.clientUpdatedAt)}</p>
                  </Col>
                </Row>
                <Row className="g-3 text-center mb-3">
                  <Col xs={12} md={4}><div className="bg-light rounded shadow-sm p-2"><p className="mb-1 fw-bold text-dark">Total Amount</p><p className="text-success"><FaRupeeSign /> {selectedTransaction.totalAmount?.toFixed(2)}</p></div></Col>
                  <Col xs={12} md={4}><div className="bg-light rounded shadow-sm p-2"><p className="mb-1 fw-bold text-dark">Received Amount</p><p className="text-primary"><FaRupeeSign /> {selectedTransaction.totalAmountclient?.toFixed(2)}</p></div></Col>
                  <Col xs={12} md={4}><div className="bg-light rounded shadow-sm p-2"><p className="mb-1 fw-bold text-dark">Remaining Amount</p><p className="text-danger"><FaRupeeSign /> {(selectedTransaction.remainingAmount || (selectedTransaction.totalAmount - selectedTransaction.totalAmountclient)).toFixed(2)}</p></div></Col>
                </Row>
                <Row className="mb-3">
                  <Col xs={12}>
                    <p><strong>Payment Status:</strong> <Button variant={selectedTransaction.paymentstatus === "pending" ? "danger" : "success"} onClick={() => togglePaymentStatus(selectedTransaction.id)}
                      className="rounded-pill text-capitalize fw-bold fs-6 ms-2" size="sm" disabled={paymentStatusLoadingId === selectedTransaction.id}>
                      {paymentStatusLoadingId === selectedTransaction.id ? <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" /> : selectedTransaction.paymentstatus}
                    </Button></p>
                    <p><strong>Transaction Description:</strong> {selectedTransaction.description || "N/A"}</p>
                  </Col>
                </Row>
                <hr />
                <h6 className="text-secondary mb-3"><FaWrench className="me-2" />Work Progress Stages</h6>
                <div className="table-responsive">
                  <Table bordered hover className="text-center align-middle">
                    <thead className="table-light">
                      <tr><th>S.No</th><th>Company Stage</th><th>Company Description</th><th>Work Status</th><th>Client Stage</th><th>Client Description</th><th>Stage Date</th></tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: Math.max(selectedTransaction.workingStage?.length || 0, selectedTransaction.workingStageclient?.length || 0) }).map((_, index) => {
                        const companyStage = selectedTransaction.workingStage?.[index];
                        const clientStage = selectedTransaction.workingStageclient?.[index];
                        const workStatus = companyStage?.workstatus || "incomplete";
                        const isStageLoading = workStatusLoadingId && workStatusLoadingId.transactionId === selectedTransaction.id && workStatusLoadingId.stageIndex === index;
                        return (
                          <tr key={index}>
                            <td>{index + 1}</td>
                            <td>{companyStage?.workingStage || "N/A"}</td>
                            <td>{companyStage?.workingDescription || "N/A"}</td>
                            <td>{companyStage ? (<Button variant={workStatus === "incomplete" ? "danger" : "success"} onClick={() => toggleWorkStatus(selectedTransaction.id, index)}
                              className="rounded-pill text-capitalize fw-bold d-flex align-items-center justify-content-center mx-auto" size="sm" disabled={isStageLoading} style={{ minWidth: '120px' }}>
                              {isStageLoading ? <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" /> : (workStatus === "incomplete" ? <><FaTimesCircle className="me-1" />Incomplete</> : <><FaCheckCircle className="me-1" />Complete</>)}
                            </Button>) : ("N/A")}</td>
                            <td>{clientStage?.workingStageclient || "N/A"}</td>
                            <td>{clientStage?.workingDescriptionclient || "N/A"}</td>
                            <td>{clientStage?.stageDate ? (<div><div className="fw-bold text-primary">{formatDate(clientStage.stageDate)}</div><small className="text-muted">{formatTime(clientStage.stageDate)}</small></div>) : (<span className="text-muted">No date</span>)}</td>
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

        {/* Delete Modal */}
        <Modal show={showDeleteModal} onHide={handleCancelDelete}>
          <Modal.Header closeButton>
            <Modal.Title>Delete Transaction</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <p>Are you sure you want to delete this transaction?</p>
            <ul>
              <li><strong>Client:</strong> {transactionToDelete?.clientName?.clientName}</li>
              <li><strong>Query License:</strong> {transactionToDelete?.query_license?.query_license}</li>
              <li><strong>Mining License:</strong> {transactionToDelete?.mining_license?.mining_license}</li>
              <li><strong>Amount:</strong> ₹{transactionToDelete?.totalAmount}</li>
            </ul>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCancelDelete}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </Modal.Footer>
        </Modal>
      </Container></div>
    );
};

export default ViewClientTransaction;