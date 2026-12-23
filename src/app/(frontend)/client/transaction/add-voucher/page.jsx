"use client";
 
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ClientDetails from './clientDetails';
import { Container, Form, Button, Row, Col, Alert, Spinner, Card, Badge, Modal } from 'react-bootstrap';
import { TbTransactionRupee, TbPlus } from 'react-icons/tb';
import { FaSave, FaCoins, FaPencilAlt, FaUndo, FaClock } from 'react-icons/fa';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faIndianRupeeSign, faScrewdriverWrench } from '@fortawesome/free-solid-svg-icons';
import { formatDate, formatTime } from "../../../components/dateformate";
import { loadJsPDF, loadAutoTable } from "../../../components/function";
import { downloadPDF } from "./components/PDF";

const AddClientVoucher = () => {
  const router = useRouter();

  // State variables
  const [clients, setClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showPdfPopup, setShowPdfPopup] = useState(false);

  // Form state
  const [form, setForm] = useState({
    clientName: '',
    query_license: '',
    mining_license: '',
    state: '',
    district: '',
    tehsil: '',
    near_village: '',
    description: '',
  });

  const [workingStages, setWorkingStages] = useState([{
    workDescription: '',
    amount: '',
    workstatus: 'incomplete'
  }]);


  const handleFormChange = (e) => {
    const { name, value } = e.target;
    if (name === 'clientName') {
      setForm(prev => ({ ...prev, [name]: value }));
    } else {
      const titleCase = value.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
      setForm(prev => ({ ...prev, [name]: titleCase }));
    }
  };
  
  const addStage = () => {
    setWorkingStages(prev => [{ workDescription: '', amount: '', workstatus: 'incomplete' }, ...prev]);
  };

  const removeStage = (index) => {
    if (workingStages.length > 1) {
      setWorkingStages(prev => prev.filter((_, i) => i !== index));
    }
  };

  const updateStage = (index, field, value) => {
    const updated = [...workingStages];
    updated[index] = { ...updated[index], [field]: value };
    setWorkingStages(updated);
  };


  useEffect(() => {
    fetchClients();
  }, [router]);

  const fetchClients = async () => {
    setLoadingClients(true);
    try {
      const res = await fetch('/api/client-accounts?limit=100');
      if (res.ok) {
        setClients((await res.json()).docs || []);
      } else {
        setError('Failed to load client data.');
      }
    } catch (err) {
      setError('Network error while fetching clients.');
    } finally {
      setLoadingClients(false);
    }
  };

  const getTotalAmount = () => {
    return workingStages.reduce((total, stage) => total + (parseFloat(stage.amount) || 0), 0);
  };

  const handleReset = () => {
    setForm({ clientName: '', query_license: '', mining_license: '', state: '', district: '', tehsil: '', near_village: '', description: '' });
    setWorkingStages([{ workDescription: '', amount: '', workstatus: 'incomplete' }]);
    setError('');
    setSuccess('');
    setIsOtherDistrict(false);
    setDistricts([]);
    setTehsils([]);
    setVillages([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
  

    const selectedClient = clients.find(client => String(client.id) === String(form.clientName));
    if (!selectedClient) {
      console.log('Clients:', clients);
      console.log('Form clientName:', form.clientName);
      console.log('Selected client:', selectedClient);
      setError("Please select a valid client.");
      return;
    }

    const validStages = workingStages.filter(stage => stage.workDescription.trim() !== '' && (parseFloat(stage.amount) || 0) > 0);
    if (validStages.length === 0) {
        setError("Please add at least one valid work stage with a description and an amount greater than zero.");
        return;
    }

    setSubmitting(true);
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userRole = user?.role || 'guest';
    const now = new Date();
    const totalAmount = getTotalAmount();

    const payload = {
      clientName: selectedClient.id,
      query_license: selectedClient.id,
      mining_license: selectedClient.id,
      state: selectedClient.id,
      district: selectedClient.id,
      tehsil: selectedClient.id,
      near_village: selectedClient.id,
      workingStage: validStages.map(stage => ({
        workingStage: stage.workDescription,
        workingDescription: stage.amount.toString(),
        workstatus: 'incomplete'
      })),
      workingStageclient: [],
      totalAmount: totalAmount,
      totalAmountclient: 0,
      remainingAmount: totalAmount,
      description: form.description || '',
      paymentstatus: 'pending',
      source: userRole,
      clientCreatedAt: now.toISOString(),
      clientUpdatedAt: now.toISOString()
    };
  
    try {
      const res = await fetch("/api/client-transaction", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(payload),
      });
  
      const responseData = await res.json();
  
      if (!res.ok) {
        console.error('Server responded with error:', responseData);
        const errorMessage = responseData.errors ? 
          Object.values(responseData.errors).map(err => err.msg || err).join('. ') : 
          (responseData.message || 'Failed to create voucher');
        throw new Error(errorMessage);
      }
  
      setSuccess("Voucher created successfully!");
      setShowPdfPopup(true); 
      setSelectedTransaction(responseData.doc); 

    } catch (err) {
      console.error("Error:", err);
      setError(err.message || "An error occurred while creating the voucher.");
    } finally {
      setSubmitting(false);
    }
  };
  

const downloadPDF = async () => {
  if (!selectedTransaction) return;

  try {
    // Load jsPDF and AutoTable
    await loadJsPDF();
    await loadAutoTable();
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 40;
    let startY = margin;

    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(33, 37, 41);
    doc.text("Client Voucher", pageWidth / 2, startY, { align: "center" });
    startY += 30;

    // Add user info section
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userInfo = [
      ["Generated By", user?.role || "N/A"],
      ["Role", user?.role || "N/A"],
      ["Date & Time", `${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`]
    ];

    doc.autoTable({
      startY,
      body: userInfo,
      theme: 'grid',
      head: [],
      styles: { fontSize: 10, cellPadding: 4 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 150 } }
    });
    startY = doc.lastAutoTable.finalY + 20;

    // Client Info Table
    const clientInfo = [
      ["Client Name", selectedTransaction.clientName?.clientName || "N/A"],
      ["Mobile", selectedTransaction.clientName?.clientMobile || "N/A"],
      ["Voucher No", selectedTransaction.voucherNo || "N/A"],
      ["Query License", selectedTransaction.clientName?.query_license || "N/A"],
      ["Mining License", selectedTransaction.clientName?.mining_license || "N/A"],   
      ["Description", selectedTransaction.description || "N/A"],     
      ["Created At", `${formatDate(selectedTransaction.clientCreatedAt)} ${formatTime(selectedTransaction.clientCreatedAt)}`],
      ["Complete Location", [
        selectedTransaction.clientName?.state || 'N/A',
        selectedTransaction.clientName?.district || 'N/A', 
        selectedTransaction.clientName?.tehsil || 'N/A',
        selectedTransaction.clientName?.near_village || 'N/A'
      ].join(' • ')]
    ];


    doc.autoTable({
      startY,
      body: clientInfo,
      theme: 'grid',
      styles: { fontSize: 10, cellPadding: 4 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 150 } }
    });
    startY = doc.lastAutoTable.finalY + 20;

    // Work Details
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(33, 37, 41);
    doc.text("Work & Payment Summary", margin, startY);
    startY += 10;

    doc.autoTable({
      startY,
      head: [['Work Description', 'Amount', 'Status']],
      body: selectedTransaction.workingStage?.map(stage => [
        stage.workingStage || "N/A",
        parseFloat(stage.workingDescription || 0).toFixed(2),
        stage.workstatus === "complete" ? "Complete" : "Incomplete",
      ]) || [],
      foot: [[
        { content: 'Total Amount', colSpan: 2, styles: { halign: 'right', fontStyle: 'bold' } },
        { content: selectedTransaction.totalAmount?.toFixed(2) || '0.00', styles: { halign: 'right', fontStyle: 'bold' } }
      ]],
      theme: 'striped',
      headStyles: { fillColor: [52, 58, 64], textColor: 255 },
      footStyles: { fillColor: [222, 226, 230], textColor: 0 },
      columnStyles: { 1: { halign: 'right' } },
    });

    // Footer
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text(`Page ${doc.internal.getCurrentPageInfo().pageNumber}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 20, { align: 'center' });

    // Save with user name and date
    const fileName = `Voucher-${selectedTransaction.voucherNo || 'details'}-${user?.name || 'user'}-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);

  } catch (error) {
    console.error("Error generating PDF:", error);
    setError("Failed to generate PDF. Please try again.");
  }
};


  return (
    <div className="pt-16">
    <Container className="mt-3 px-3 px-sm-4 py-4 bg-light rounded-4 shadow-sm mx-auto" style={{ maxWidth: '900px' }}>
      <h4 className="text-center mb-4 fs-3 fw-bold text-danger">
        <TbTransactionRupee className="fs-1 mb-1 me-2" /> Add Client Voucher
      </h4>
      <hr className="mb-4" />

      {loadingClients && <div className="text-center my-4"><Spinner /><p>Loading Clients...</p></div>}
      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

      {!loadingClients && (

        <Form onSubmit={handleSubmit}>
          <ClientDetails 
            clients={clients} 
            loadingClients={loadingClients} 
            handleFormChange={handleFormChange} 
            form={form} 
          />
          <Card className="mb-4 border-0 shadow-sm">
            <Card.Header className="bg-primary text-white fw-bold fs-5 d-flex justify-content-between align-items-center">
              <span><FontAwesomeIcon icon={faScrewdriverWrench} className="me-2" /> Our Working Stages</span>
              <Button variant="light" onClick={addStage} size="sm" className="fw-bold text-primary">
                <TbPlus className="me-1" /> Add Stage
              </Button>
            </Card.Header>
            <Card.Body>
              {workingStages.map((stage, index) => (
                <div key={index} className="p-3 border rounded bg-light mb-3">
                  <Row className="align-items-end g-3">
                    <Col xs={12} md={5}>
                      <Form.Label className="fw-bold">Work Description <span className="text-danger">*</span></Form.Label>
                      <Form.Control type="text" value={stage.workDescription} onChange={e => updateStage(index, 'workDescription', e.target.value)} placeholder="Enter work stage description" required />
                    </Col>
                    <Col xs={12} md={3}>
                      <Form.Label className="fw-bold">Amount <span className="text-danger">*</span></Form.Label>
                      <Form.Control type="number" min="0" value={stage.amount} onChange={e => updateStage(index, 'amount', e.target.value)} placeholder="Enter amount" required />
                    </Col>
                    <Col xs={6} md={2}>
                      <Form.Label className="fw-bold">Status</Form.Label>
                      <div><Badge bg="warning" className="p-2 fs-6 w-100"><FaClock className="me-1" /> Incomplete</Badge></div>
                    </Col>
                    <Col xs={6} md={2}>
                      <Button variant="danger" className="w-100" onClick={() => removeStage(index)} disabled={workingStages.length === 1}>
                        Remove
                      </Button>
                    </Col>
                  </Row>
                </div>
              ))}
            </Card.Body>
          </Card>


          <Card className="mb-4 border-0 shadow-sm bg-light">
            <Card.Header className="bg-dark text-white fw-bold fs-5"><FaCoins className="me-2" /> Transaction Summary</Card.Header>
            <Card.Body>
              <Form.Group>
                <Form.Label className="fw-bold fs-5">Total Amount (<FontAwesomeIcon icon={faIndianRupeeSign} />)</Form.Label>
                <Form.Control value={getTotalAmount().toFixed(2)} readOnly className="bg-white fw-bold p-2 text-danger fs-5" />
              </Form.Group>
            </Card.Body>
          </Card>

          <Form.Group className="mb-4">
            <Form.Label className="fw-bold fs-5"><FaPencilAlt className="me-1" /> Description (Optional)</Form.Label>
            <Form.Control as="textarea" rows={3} name="description" value={form.description} onChange={handleFormChange} placeholder="Add any additional notes or details about this transaction..." />
          </Form.Group>

          <div className="text-center mt-5">
            <Button type="submit" variant="success" className="fw-bold px-4 py-2 me-3 rounded-pill" disabled={submitting || loadingClients}>
              {submitting ? <><Spinner size="sm" /> Saving...</> : <><FaSave /> Save Transaction</>}
            </Button>
            <Button variant="secondary" className="fw-bold px-4 py-2 rounded-pill" onClick={handleReset} disabled={submitting}>
              <FaUndo /> Reset Form
            </Button>
          </div>
        </Form>
      )}
    </Container>

    <Modal show={showPdfPopup} onHide={() => setShowPdfPopup(false)} centered>
  <Modal.Header closeButton>
    <Modal.Title>Voucher Created</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    <p>Your voucher has been created successfully.</p>
    <p>Would you like to download it as a PDF?</p>
  </Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={() => setShowPdfPopup(false)}>
      Close
    </Button>
    <Button variant="primary" onClick={() => {
      downloadPDF();
      setShowPdfPopup(false);
    }}>
      Download PDF
    </Button>
  </Modal.Footer>
</Modal>

    </div>
  );
};

export default AddClientVoucher;