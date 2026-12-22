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
      const res = await fetch('/api/client-accounts?limit=100000');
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


    setSubmitting(true);

    const selectedClient = clients.find(client => client.id === parseInt(form.clientName));
    if (!selectedClient) {
      console.log('Clients:', clients);
      console.log('Form clientName:', form.clientName);
      console.log('Selected client:', selectedClient);
      setError("Please select a valid client.");
      return;
    }

    const validStages = workingStages.filter(stage => stage.workingDescription.trim() !== '' && (parseFloat(stage.workingDescription) || 0) > 0);
    if (validStages.length === 0) {
        setError("Please add at least one valid work stage with a description and an amount greater than zero.");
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
    <div className="pt-16">
      <Container className="mt-3 px-3 px-sm-4 px-md-5 py-4 bg-light rounded-4 shadow-sm mx-auto" style={{ maxWidth: '900px' }}>
        <h4 className="text-center mb-4 fs-3 fw-bold text-danger">
          <TbTransactionRupee className="fs-1 mb-1 me-2" /> Add Client Transaction
        </h4>
        <hr className="mb-4" />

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

            <Card className="mb-4 border-0 shadow-sm">
              <Card.Header className="bg-primary text-white fw-bold fs-5 d-flex align-items-center justify-content-between">
                <div>
                  <FontAwesomeIcon icon={faScrewdriverWrench} className="me-2" /> Our Working Stages
                </div>
                <Button
                  variant="light"
                  onClick={addStage}
                  className="fw-bold text-dark d-flex align-items-center px-3 py-1 rounded-pill"
                >
                  <TbPlus className="me-1" size={25} /> Add Stage
                </Button>
              </Card.Header>
              <Card.Body>
                {workingStages.map((stage, idx) => (
                  <div key={idx} className="mb-4 p-3 border rounded bg-light">
                    <Row className="mb-3 align-items-center g-2">
                      <Col xs={12} md={5}>
                        <Form.Label className="fw-bold small">Work Description</Form.Label>
                        <Form.Control
                          type="text"
                          value={stage.workingStage}
                          onChange={e => updateStage(idx, 'workingStage', e.target.value)}
                          placeholder="Enter work stage"
                          required
                        />
                      </Col>
                      <Col xs={8} md={4}>
                        <Form.Label className="fw-bold small">Amount</Form.Label>
                        <Form.Control
                          type="number"
                          value={stage.workingDescription}
                          onChange={e => updateStage(idx, 'workingDescription', e.target.value)}
                          placeholder="Enter amount"
                          required
                        />
                      </Col>
                      <Col xs={4} md={3}>
                        <Form.Label className="fw-bold small">Work Status</Form.Label>
                        <div className="d-flex align-items-center">
                          <Badge 
                            bg="warning" 
                            className="me-2 p-2 d-flex align-items-center"
                            style={{ fontSize: '0.85rem' }}
                          >
                            <FaClock className="me-1" />
                            {stage.workstatus.charAt(0).toUpperCase() + stage.workstatus.slice(1)}
                          </Badge>
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col xs={12} className="d-flex justify-content-end">
                        <Button
                          variant="danger"
                          onClick={() => removeStage(idx)}
                          disabled={workingStages.length === 1}
                          className="fw-bold d-flex align-items-center justify-content-center"
                          size="sm"
                        >
                          <TbTrashFilled className="me-1" /> Remove Stage
                        </Button>
                      </Col>
                    </Row>
                  </div>
                ))}
              </Card.Body>
            </Card>

            <Card className="mb-4 border-0 shadow-sm">
  <Card.Header className="bg-success text-white fw-bold fs-5 d-flex align-items-center justify-content-between">
    <div>
      <FontAwesomeIcon icon={faMoneyCheckDollar} className="me-2" /> Client's Stages
    </div>
    <Button
      variant="light"
      onClick={addStageClient}
      className="fw-bold text-dark d-flex align-items-center px-3 py-1 rounded-pill"
    >
      <TbPlus className="me-1" size={25} /> Add Stage
    </Button>
  </Card.Header>
  <Card.Body>
    {workingStagesClient.map((stage, index) => (
      <Row key={`client-stage-${index}`} className="mb-3 align-items-center g-2">
        <Col xs={12} md={4}>
          <Form.Control
            placeholder="Client Payment Description (e.g., Advance, Installment)"
            value={stage.workingStageclient}
            onChange={(e) => updateStageClient(index, 'workingStageclient', e.target.value)}
            className="p-2"
          />
        </Col>
        <Col xs={8} md={3}>
          <Form.Control
            type="number"
            placeholder="₹ Client Paid Amount"
            value={stage.workingDescriptionclient}
            onChange={(e) => updateStageClient(index, 'workingDescriptionclient', e.target.value)}
            className="p-2"
          />
        </Col>
        <Col xs={8} md={3}>
          <Form.Control
            type="date"
            placeholder="Stage Date"
            value={stage.stageDate}
            onChange={(e) => updateStageClient(index, 'stageDate', e.target.value)}
            className="p-2"
            required
          />
        </Col>
        <Col xs={4} md={2} className="d-flex justify-content-end">
          <Button
            variant="danger"
            onClick={() => removeStageClient(index)}
            disabled={workingStagesClient.length === 1}
            className="w-100 fw-bold d-flex align-items-center justify-content-center"
          >
            <TbTrashFilled className="d-none d-md-inline me-1" /> Remove
          </Button>
        </Col>
      </Row>
    ))}
  </Card.Body>
</Card>


            <Card className="mb-4 border-0 shadow-sm bg-light">
              <Card.Header className="bg-dark text-white fw-bold fs-5 d-flex align-items-center">
                <FaCoins className="me-2" /> Transaction Summary
              </Card.Header>
              <Card.Body>
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="fw-bold fs-5">
                        Total Amount Our Side (<FontAwesomeIcon icon={faIndianRupeeSign} />)
                      </Form.Label>
                      <Form.Control
                        value={getTotalAmount().toFixed(2)}
                        readOnly
                        className="bg-white fw-bold p-2 text-danger"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="fw-bold fs-5">
                        Total Client Paid Amount (<FontAwesomeIcon icon={faIndianRupeeSign} />)
                      </Form.Label>
                      <Form.Control
                        value={getTotalAmountClient().toFixed(2)}
                        readOnly
                        className="bg-white fw-bold p-2 text-success"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-4">
                  <Form.Label className="fw-bold fs-5">
                    Remaining Amount (<FontAwesomeIcon icon={faIndianRupeeSign} />)
                  </Form.Label>
                  <Form.Control
                    value={getRemainingAmount().toFixed(2)}
                    readOnly
                    className="bg-white fw-bold p-2 text-primary"
                  />
                </Form.Group>
              </Card.Body>
            </Card>

            <Form.Group className="mb-4">
              <Form.Label className="fw-bold fs-5">
                <FaPencilAlt className="me-1" /> Description (Optional)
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

            <div className="text-center mt-5">
              <Button
                type="submit"
                variant="success"
                className="fw-bold px-4 py-2 me-3 rounded-pill d-inline-flex align-items-center justify-content-center"
                disabled={submitting || loadingClients || clients.length === 0}
              >
                {submitting ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <FaSave className="me-2 fs-5" /> Save Transaction
                  </>
                )}
              </Button>
              <Button
                variant="secondary"
                className="px-4 py-2 fw-bold rounded-pill d-inline-flex align-items-center justify-content-center"
                onClick={handleReset}
                disabled={submitting}
              >
                <FaUndo className="me-2 fs-5" /> Reset Form
              </Button>
            </div>
          </Form>
        )}
      </Container></div>
    );
};
//build

export default AddClientTransaction;
