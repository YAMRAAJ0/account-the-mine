"use client";
 
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ClientDetails from '../add-voucher/clientDetails';
import { Container, Form, Button, Row, Col, Alert, Spinner, Card, Badge } from 'react-bootstrap';
import { TbTransactionRupee, TbPlus, TbTrashFilled } from 'react-icons/tb';
import { FaSave, FaExclamationTriangle, FaCoins, FaPencilAlt, FaUndo, FaClock } from 'react-icons/fa';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faIndianRupeeSign, faScrewdriverWrench, faMoneyCheckDollar } from '@fortawesome/free-solid-svg-icons';


const AddClientTransaction = () => {
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);
  const [clients, setClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    clientName: '',
    query_license: '',
    mining_license: '', 
    state: '',
    district: '',
    tehsil: '',
    near_village: '',
    description: '',
    paymentstatus: 'pending',
  });



  const [workingStages, setWorkingStages] = useState([{ 
    workingStage: '', 
    workingDescription: '', 
    workstatus: 'incomplete',
  }]);

  const [workingStagesClient, setWorkingStagesClient] = useState([{ 
    workingStageclient: '', 
    workingDescriptionclient: '', 
    stageDate: ''
  }]);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');


  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user');
      let role = null;
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData);
          role = parsedUser.role;
          setUserRole(role);
        } catch (error) {
          console.error('Error parsing user data from localStorage:', error);
        }
      }

      if (role !== 'admin' && role !== 'manager' && role !== 'guest' && role !== 'staff') {
        setTimeout(() => {
          localStorage.clear();
          window.location.href = '/api/logout';
        }, 1500);
      }
    }
  }, [router]);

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

  

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    if (name === 'clientName') {
      setForm(prev => ({ ...prev, [name]: value }));
    } else {
      const titleCase = value.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
      setForm(prev => ({ ...prev, [name]: titleCase }));
    }
  };

  // Updated to match collection schema field names
  const updateStage = (index, field, value) => {
    const updated = [...workingStages];
    updated[index][field] = value;
    setWorkingStages(updated);
  };

  const updateStageClient = (index, field, value) => {
    const updated = [...workingStagesClient];
    updated[index][field] = value;
    setWorkingStagesClient(updated);
  };

  const addStage = () => {
    setWorkingStages([ { 
      workingStage: '', 
      workingDescription: '', 
      workstatus: 'incomplete',
    },...workingStages]);
  };

  const addStageClient = () => {
    setWorkingStagesClient([
      { 
        workingStageclient: '', 
        workingDescriptionclient: '', 
        stageDate: '' 
      },
      ...workingStagesClient,
    ]);
  };
  

  const removeStage = (index) => {
    if (workingStages.length > 1) {
      setWorkingStages(workingStages.filter((_, i) => i !== index));
    }
  };

  const removeStageClient = (index) => {
    if (workingStagesClient.length > 1) {
      setWorkingStagesClient(workingStagesClient.filter((_, i) => i !== index));
    }
  };

  // Calculation Functions - Updated to use correct field names
  const getTotalAmount = () => {
    return workingStages.reduce((sum, s) => sum + (parseFloat(s.workingDescription) || 0), 0);
  };

  const getTotalAmountClient = () => {
    return workingStagesClient.reduce((sum, s) => sum + (parseFloat(s.workingDescriptionclient) || 0), 0);
  };

  const getRemainingAmount = () => {
    return getTotalAmount() - getTotalAmountClient();
  };

  const handleReset = () => {
    setForm({
      clientName: '',
      query_license: '',
      mining_license: '', 
      state: '',
      district: '',
      tehsil: '',
      near_village: '',
      description: '',
      paymentstatus: 'pending',
    });
    setWorkingStages([{ 
      workingStage: '', 
      workingDescription: '', 
      workstatus: 'incomplete',
    }]);
    setWorkingStagesClient([{ 
      workingStageclient: '', 
      workingDescriptionclient: '', 
      stageDate: ''
    }]);
    setError('');
    setSuccess('');
  };

  // Form Submission Handler - Updated payload structure
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const selectedClient = clients.find(client => String(client.id) === String(form.clientName));
    if (!selectedClient) {
      setError("Please select a valid client.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const validStages = workingStages.filter(stage => stage.workingDescription.trim() !== '' && (parseFloat(stage.workingDescription) || 0) > 0);
    if (validStages.length === 0) {
      setError("Please add at least one valid work stage with a description and an amount greater than zero.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);

    const payload = {
      clientName: selectedClient.id,
      query_license: selectedClient.id,
      mining_license: selectedClient.id,
      state: selectedClient.id,
      district: selectedClient.id,
      tehsil: selectedClient.id,
      near_village: selectedClient.id,
      totalAmount: getTotalAmount(),
      totalAmountclient: getTotalAmountClient(),
      remainingAmount: getRemainingAmount(),
      workingStage: workingStages.filter(s => s.workingStage).map((s) => ({
        workingStage: s.workingStage,
        workingDescription: s.workingDescription,
        workstatus: s.workstatus,
      })),
      workingStageclient: workingStagesClient.filter(s => s.workingStageclient).map((s) => ({
        workingStageclient: s.workingStageclient,
        workingDescriptionclient: s.workingDescriptionclient,
        stageDate: s.stageDate
      })),
      description: form.description,
      clientCreatedAt: new Date().toISOString(),
      clientUpdatedAt: new Date().toISOString(),
      paymentstatus: "pending",
      createdBy: userRole,
      source: 'manager'
    };

    try {
      const res = await fetch("/api/client-transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSuccess("Client transaction saved successfully!");
        setTimeout(() => {
          handleReset();
          router.push("/client/transaction");
        }, 1000);
      } else {
        const result = await res.json();
        console.error("API Error:", result);
        setError(result.message || "Failed to save transaction. Please check your inputs.");
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      setError("An unexpected error occurred. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  // Conditional Rendering
  if (userRole === null) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="fw-semibold mt-2">Checking authorization...</p>
      </div>
    );
  }

  if (userRole !== 'admin' && userRole !== 'manager' && userRole !== 'guest' && userRole !== 'staff') {
    return (
      <Container className="mt-5 text-center">
        <Alert variant="danger" className="fw-semibold">
          <FaExclamationTriangle className="me-2" />
          You do not have permission to access this page. Redirecting...
        </Alert>
      </Container>
    );
  }

  return (
    <div className="ui-page page-enter">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-3.5">
          <h4 className="text-base sm:text-xl font-extrabold text-slate-900 m-0 inline-flex items-center gap-2">
            <TbTransactionRupee className="text-amber-500 w-5 h-5" /> Add Client Transaction
          </h4>
        </div>

        {loadingClients && (
          <div className="text-center my-4">
            <Spinner animation="border" variant="primary" />
            <div className="fw-semibold mt-2">Loading Client List...</div>
          </div>
        )}

        {!loadingClients && clients.length === 0 && (
          <Alert variant="info" className="text-center fw-semibold">
            <FaExclamationTriangle className="me-2" />
            No client accounts found. Please add a client first to create a transaction.
            <Button variant="info" className="ms-2 btn-sm" onClick={() => router.push('/client/account/add')}>
              Add Client Now
            </Button>
          </Alert>
        )}

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError('')} className="text-center fw-semibold">
            <FaExclamationTriangle className="me-2" /> {error}
          </Alert>
        )}

        {success && (
          <Alert variant="success" dismissible onClose={() => setSuccess('')} className="text-center fw-semibold">
            {success}
          </Alert>
        )}

        {!loadingClients && clients.length > 0 && (
          <Form onSubmit={handleSubmit}>
          <ClientDetails
            clients={clients}
            loadingClients={loadingClients}
            handleFormChange={handleFormChange}
            form={form}
          />

            <Card className="mb-3 border-0 shadow-sm">
              <Card.Header className="bg-primary text-white fw-bold d-flex align-items-center justify-content-between gap-2 py-2.5 px-3">
                <div className="text-sm sm:text-base text-truncate">
                  <FontAwesomeIcon icon={faScrewdriverWrench} className="me-1.5" /> Working Stages
                </div>
                <Button
                  variant="light"
                  size="sm"
                  onClick={addStage}
                  className="fw-bold text-dark d-inline-flex align-items-center px-2.5 py-1 rounded-pill text-nowrap shrink-0"
                >
                  <TbPlus className="me-1" size={16} /> Add Stage
                </Button>
              </Card.Header>
              <Card.Body className="p-2.5 sm:p-3">
                {workingStages.map((stage, idx) => (
                  <div key={idx} className="mb-2.5 last:mb-0 p-2.5 border border-slate-200 rounded-xl bg-slate-50">
                    <Row className="g-2 align-items-end">
                      <Col xs={12} md={5}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Work Description</Form.Label>
                        <Form.Control
                          type="text"
                          value={stage.workingStage}
                          onChange={e => updateStage(idx, 'workingStage', e.target.value)}
                          placeholder="Enter work stage"
                          required
                        />
                      </Col>
                      <Col xs={7} md={3}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Amount (₹)</Form.Label>
                        <Form.Control
                          type="number"
                          value={stage.workingDescription}
                          onChange={e => updateStage(idx, 'workingDescription', e.target.value)}
                          placeholder="0"
                          required
                        />
                      </Col>
                      <Col xs={5} md={2}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Status</Form.Label>
                        <span className="flex w-full items-center justify-center gap-1 rounded-lg bg-amber-100 border border-amber-200 px-2 py-2 text-[11px] font-bold text-amber-800 whitespace-nowrap">
                          <FaClock className="w-3 h-3 shrink-0" />
                          {stage.workstatus.charAt(0).toUpperCase() + stage.workstatus.slice(1)}
                        </span>
                      </Col>
                      <Col xs={12} md={2}>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeStage(idx)}
                          disabled={workingStages.length === 1}
                          className="w-100 fw-semibold d-flex align-items-center justify-center gap-1"
                        >
                          <TbTrashFilled /> Remove
                        </Button>
                      </Col>
                    </Row>
                  </div>
                ))}
              </Card.Body>
            </Card>

            <Card className="mb-3 border-0 shadow-sm">
              <Card.Header className="bg-success text-white fw-bold d-flex align-items-center justify-content-between gap-2 py-2.5 px-3">
                <div className="text-sm sm:text-base text-truncate">
                  <FontAwesomeIcon icon={faMoneyCheckDollar} className="me-1.5" /> Client&apos;s Stages
                </div>
                <Button
                  variant="light"
                  size="sm"
                  onClick={addStageClient}
                  className="fw-bold text-dark d-inline-flex align-items-center px-2.5 py-1 rounded-pill text-nowrap shrink-0"
                >
                  <TbPlus className="me-1" size={16} /> Add Stage
                </Button>
              </Card.Header>
              <Card.Body className="p-2.5 sm:p-3">
                {workingStagesClient.map((stage, index) => (
                  <div key={`client-stage-${index}`} className="mb-2.5 last:mb-0 p-2.5 border border-slate-200 rounded-xl bg-slate-50">
                    <Row className="g-2 align-items-end">
                      <Col xs={12} md={4}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Description</Form.Label>
                        <Form.Control
                          placeholder="Advance, Installment..."
                          value={stage.workingStageclient}
                          onChange={(e) => updateStageClient(index, 'workingStageclient', e.target.value)}
                        />
                      </Col>
                      <Col xs={6} md={3}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Paid Amount (₹)</Form.Label>
                        <Form.Control
                          type="number"
                          placeholder="0"
                          value={stage.workingDescriptionclient}
                          onChange={(e) => updateStageClient(index, 'workingDescriptionclient', e.target.value)}
                        />
                      </Col>
                      <Col xs={6} md={3}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Date</Form.Label>
                        <Form.Control
                          type="date"
                          value={stage.stageDate}
                          onChange={(e) => updateStageClient(index, 'stageDate', e.target.value)}
                          required
                        />
                      </Col>
                      <Col xs={12} md={2} className="d-flex justify-content-end">
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeStageClient(index)}
                          disabled={workingStagesClient.length === 1}
                          className="w-100 fw-semibold d-flex align-items-center justify-content-center gap-1"
                        >
                          <TbTrashFilled /> Remove
                        </Button>
                      </Col>
                    </Row>
                  </div>
                ))}
              </Card.Body>
            </Card>

            <div className="ui-card overflow-hidden mb-3.5">
              <div className="flex items-center gap-2 bg-slate-900 px-3.5 py-2.5 text-white">
                <FaCoins className="text-amber-400 w-3.5 h-3.5" />
                <h6 className="text-sm font-bold m-0">Transaction Summary</h6>
              </div>
              <div className="p-3">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-rose-50 border border-rose-100 p-2">
                    <p className="text-[9px] sm:text-[11px] font-semibold uppercase tracking-wide text-rose-500 m-0">
                      Our Side
                    </p>
                    <p className="text-xs sm:text-base font-extrabold text-rose-700 mt-0.5 mb-0 truncate">
                      ₹{getTotalAmount().toFixed(2)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-2">
                    <p className="text-[9px] sm:text-[11px] font-semibold uppercase tracking-wide text-emerald-600 m-0">
                      Paid
                    </p>
                    <p className="text-xs sm:text-base font-extrabold text-emerald-700 mt-0.5 mb-0 truncate">
                      ₹{getTotalAmountClient().toFixed(2)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-2">
                    <p className="text-[9px] sm:text-[11px] font-semibold uppercase tracking-wide text-indigo-600 m-0">
                      Remaining
                    </p>
                    <p className="text-xs sm:text-base font-extrabold text-indigo-700 mt-0.5 mb-0 truncate">
                      ₹{getRemainingAmount().toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold small text-secondary d-flex align-items-center gap-1.5">
                <FaPencilAlt /> Description (Optional)
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={form.description}
                onChange={handleFormChange}
                placeholder="Add any additional notes or details about this transaction..."
                className="p-2"
              />
            </Form.Group>

            <div className="grid grid-cols-2 sm:flex sm:justify-center gap-2.5 mt-4">
              <Button
                type="submit"
                variant="success"
                className="fw-semibold px-3 py-2 rounded-xl d-inline-flex align-items-center justify-content-center gap-1.5 text-nowrap"
                disabled={submitting || loadingClients || clients.length === 0}
              >
                {submitting ? (
                  <>
                    <Spinner animation="border" size="sm" />
                    Saving...
                  </>
                ) : (
                  <>
                    <FaSave /> Save
                  </>
                )}
              </Button>
              <Button
                variant="secondary"
                className="px-3 py-2 fw-semibold rounded-xl d-inline-flex align-items-center justify-content-center gap-1.5 text-nowrap"
                onClick={handleReset}
                disabled={submitting}
              >
                <FaUndo /> Reset
              </Button>
            </div>
          </Form>
        )}
      </div></div>
    );
};
//build

export default AddClientTransaction;
