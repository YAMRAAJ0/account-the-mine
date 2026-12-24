'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Select from 'react-select';
import { Container, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { TbTransactionRupee, TbPlus, TbTrashFilled } from 'react-icons/tb';
import { FaSave, FaExclamationTriangle, FaUser, FaUndo, FaClock, FaPlus, FaTimes } from 'react-icons/fa';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faScrewdriverWrench, faMoneyCheckDollar } from '@fortawesome/free-solid-svg-icons';
import AppLoader from '../../../components/AppLoader';

const selectStyles = {
  control: (base, state) => ({
    ...base,
    borderRadius: '0.75rem',
    borderColor: state.isFocused ? '#0f172a' : '#e2e8f0',
    boxShadow: state.isFocused ? '0 0 0 3px rgba(15, 23, 42, 0.08)' : 'none',
    backgroundColor: state.isFocused ? '#ffffff' : '#f8fafc',
    minHeight: '42px',
    fontSize: '0.875rem',
    '&:hover': { borderColor: '#cbd5e1' },
  }),
  menu: (base) => ({
    ...base,
    borderRadius: '0.75rem',
    overflow: 'hidden',
    zIndex: 40,
    boxShadow: '0 10px 30px rgba(15, 23, 42, 0.12)',
  }),
  option: (base, state) => ({
    ...base,
    fontSize: '0.85rem',
    backgroundColor: state.isSelected
      ? '#0f172a'
      : state.isFocused
      ? '#fef3c7'
      : '#ffffff',
    color: state.isSelected ? '#ffffff' : '#0f172a',
  }),
};

const emptyNewClient = {
  clientName: '',
  clientMobile: '',
  email: '',
  query_license: '',
  mining_license: '',
  state: '',
  district: '',
  tehsil: '',
  near_village: '',
  country: 'India',
};

const AddClientTransaction = () => {
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);
  const [clients, setClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedClientId, setSelectedClientId] = useState('');
  const [description, setDescription] = useState('');

  const [workingStages, setWorkingStages] = useState([
    { workingStage: '', workingDescription: '', workstatus: 'incomplete' },
  ]);
  const [workingStagesClient, setWorkingStagesClient] = useState([
    { workingStageclient: '', workingDescriptionclient: '', stageDate: '' },
  ]);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Quick-add New Client modal state
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [newClient, setNewClient] = useState(emptyNewClient);
  const [creatingClient, setCreatingClient] = useState(false);
  const [newClientError, setNewClientError] = useState('');

  const [allStates, setAllStates] = useState([]);
  const [modalDistricts, setModalDistricts] = useState([]);

  useEffect(() => {
    if (!showNewClientModal || allStates.length > 0) return;
    fetch('/api/locations')
      .then((r) => r.json())
      .then((d) => setAllStates(d.states || []))
      .catch(() => setAllStates([]));
  }, [showNewClientModal, allStates.length]);

  useEffect(() => {
    if (!newClient.state) {
      setModalDistricts([]);
      return;
    }
    fetch(`/api/locations?state=${encodeURIComponent(newClient.state)}`)
      .then((r) => r.json())
      .then((d) => setModalDistricts([...(d.districts || []), 'Other']))
      .catch(() => setModalDistricts(['Other']));
  }, [newClient.state]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const userData = localStorage.getItem('user');
    let role = null;
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        role = parsed?.role ?? null;
        setUserRole(role);
      } catch (err) {
        console.error('Error parsing user:', err);
      }
    }
    if (role !== 'admin' && role !== 'manager' && role !== 'guest' && role !== 'staff') {
      setTimeout(() => {
        localStorage.clear();
        window.location.href = '/api/logout';
      }, 1500);
    }
  }, [router]);

  const fetchClients = useCallback(async () => {
    setLoadingClients(true);
    try {
      const res = await fetch('/api/client-accounts?limit=200');
      if (!res.ok) throw new Error('Failed to load client data.');
      const data = await res.json();
      setClients(Array.isArray(data?.docs) ? data.docs : []);
    } catch (err) {
      console.error(err);
      setError('Failed to load client list. Please try again.');
    } finally {
      setLoadingClients(false);
    }
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const clientOptions = useMemo(
    () =>
      clients.map((c) => ({
        value: String(c.id),
        label: [c.clientName, c.near_village, c.district, c.state].filter(Boolean).join(' · '),
      })),
    [clients],
  );

  const selectedClient = useMemo(
    () => clients.find((c) => String(c.id) === String(selectedClientId)) || null,
    [clients, selectedClientId],
  );

  const selectedOption = useMemo(
    () => clientOptions.find((opt) => opt.value === String(selectedClientId)) || null,
    [clientOptions, selectedClientId],
  );

  const updateStage = (index, field, value) => {
    setWorkingStages((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
  };

  const updateStageClient = (index, field, value) => {
    setWorkingStagesClient((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
    );
  };

  const addStage = () => {
    setWorkingStages((prev) => [
      { workingStage: '', workingDescription: '', workstatus: 'incomplete' },
      ...prev,
    ]);
  };

  const addStageClient = () => {
    setWorkingStagesClient((prev) => [
      { workingStageclient: '', workingDescriptionclient: '', stageDate: '' },
      ...prev,
    ]);
  };

  const removeStage = (index) => {
    if (workingStages.length > 1) {
      setWorkingStages((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const removeStageClient = (index) => {
    if (workingStagesClient.length > 1) {
      setWorkingStagesClient((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const totalAmount = useMemo(
    () => workingStages.reduce((sum, s) => sum + (parseFloat(s.workingDescription) || 0), 0),
    [workingStages],
  );

  const totalAmountClient = useMemo(
    () =>
      workingStagesClient.reduce(
        (sum, s) => sum + (parseFloat(s.workingDescriptionclient) || 0),
        0,
      ),
    [workingStagesClient],
  );

  const remainingAmount = totalAmount - totalAmountClient;

  const handleReset = () => {
    setSelectedClientId('');
    setDescription('');
    setWorkingStages([{ workingStage: '', workingDescription: '', workstatus: 'incomplete' }]);
    setWorkingStagesClient([
      { workingStageclient: '', workingDescriptionclient: '', stageDate: '' },
    ]);
    setError('');
    setSuccess('');
  };

  const handleCreateClient = async (e) => {
    e.preventDefault();
    setNewClientError('');
    const name = newClient.clientName.trim();
    const mobile = newClient.clientMobile.trim();
    const email = newClient.email.trim().toLowerCase();

    if (!name || !mobile || !email || !newClient.state || !newClient.district) {
      setNewClientError('Please fill Client Name, Mobile, Email, State, and District.');
      return;
    }

    setCreatingClient(true);
    try {
      const now = new Date().toISOString();
      const res = await fetch('/api/client-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newClient,
          clientName: name,
          clientMobile: mobile,
          email,
          clientCreatedAt: now,
          clientUpdatedAt: now,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Failed to create client.');
      }
      const created = data.doc || data;
      setClients((prev) => [created, ...prev]);
      setSelectedClientId(String(created.id));
      setNewClient(emptyNewClient);
      setShowNewClientModal(false);
      setSuccess(`Client "${created.clientName}" added and selected.`);
    } catch (err) {
      setNewClientError(err.message || 'Could not create client.');
    } finally {
      setCreatingClient(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedClient) {
      setError('Please select a valid client or click "+ New Client" to add one.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const validStages = workingStages.filter(
      (stage) => stage.workingDescription.trim() !== '' && (parseFloat(stage.workingDescription) || 0) > 0,
    );
    if (validStages.length === 0) {
      setError('Please add at least one work stage with an amount greater than zero.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    const now = new Date().toISOString();
    const payload = {
      clientName: selectedClient.id,
      query_license: selectedClient.id,
      mining_license: selectedClient.id,
      state: selectedClient.id,
      district: selectedClient.id,
      tehsil: selectedClient.id,
      near_village: selectedClient.id,
      totalAmount,
      totalAmountclient: totalAmountClient,
      remainingAmount,
      workingStage: workingStages
        .filter((s) => s.workingStage)
        .map((s) => ({
          workingStage: s.workingStage,
          workingDescription: s.workingDescription,
          workstatus: s.workstatus,
        })),
      workingStageclient: workingStagesClient
        .filter((s) => s.workingStageclient)
        .map((s) => ({
          workingStageclient: s.workingStageclient,
          workingDescriptionclient: s.workingDescriptionclient,
          stageDate: s.stageDate,
        })),
      description,
      clientCreatedAt: now,
      clientUpdatedAt: now,
      paymentstatus: 'pending',
      createdBy: userRole,
      source: 'manager',
    };

    try {
      const res = await fetch('/api/client-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSuccess('Client transaction saved successfully!');
        setTimeout(() => {
          handleReset();
          router.push('/transactions');
        }, 900);
      } else {
        const result = await res.json().catch(() => ({}));
        setError(result.message || result.error || 'Failed to save transaction.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred. Please try again later.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (userRole === null) {
    return <AppLoader label="Checking authorization..." />;
  }

  if (!['admin', 'manager', 'guest', 'staff'].includes(userRole)) {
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
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 mb-0">
            Select a client to auto-fill details, or add a new client inline
          </p>
        </div>

        {loadingClients && <AppLoader label="Loading clients..." />}

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError('')} className="text-center text-xs sm:text-sm fw-semibold py-2">
            <FaExclamationTriangle className="me-1" /> {error}
          </Alert>
        )}

        {success && (
          <Alert variant="success" dismissible onClose={() => setSuccess('')} className="text-center text-xs sm:text-sm fw-semibold py-2">
            {success}
          </Alert>
        )}

        {!loadingClients && (
          <Form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Client Details Card */}
            <div className="ui-card overflow-visible">
              <div className="flex items-center justify-between gap-2 bg-slate-900 px-3 py-2.5 text-white rounded-t-2xl">
                <span className="text-sm font-bold inline-flex items-center gap-2 truncate">
                  <FaUser className="text-amber-400 shrink-0 w-3.5 h-3.5" /> Client Details
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNewClientError('');
                    setShowNewClientModal(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 transition"
                >
                  <FaPlus className="w-2.5 h-2.5" /> New Client
                </button>
              </div>

              <div className="p-3 space-y-3">
                <div>
                  <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">
                    Select Client <span className="text-danger">*</span>
                  </Form.Label>
                  <Select
                    instanceId="client-select"
                    options={clientOptions}
                    value={selectedOption}
                    onChange={(opt) => {
                      setSelectedClientId(opt ? String(opt.value) : '');
                      setError('');
                    }}
                    placeholder="Search client by name, village, or district..."
                    isClearable
                    isSearchable
                    styles={selectStyles}
                    noOptionsMessage={() => (
                      <div className="text-xs text-slate-500 py-1">
                        No matching client found.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setNewClientError('');
                            setShowNewClientModal(true);
                          }}
                          className="font-bold text-amber-600 underline"
                        >
                          + Add New Client
                        </button>
                      </div>
                    )}
                  />
                </div>

                {selectedClient ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    {[
                      ['Name', selectedClient.clientName || '—'],
                      ['Mobile', selectedClient.clientMobile || '—'],
                      ['Email', selectedClient.email || '—'],
                      ['Village', selectedClient.near_village || '—'],
                      ['District', selectedClient.district || '—'],
                      ['State', selectedClient.state || '—'],
                      ['Query Lic.', selectedClient.query_license || '—'],
                      ['Mining Lic.', selectedClient.mining_license || '—'],
                    ].map(([label, val]) => (
                      <div key={label} className="rounded-xl bg-slate-50 border border-slate-200/80 p-2 min-w-0">
                        <span className="block text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                          {label}
                        </span>
                        <span className="block font-semibold text-slate-800 truncate mt-0.5">
                          {val}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-3 text-center text-xs text-slate-400">
                    Pick a client above to view details, or tap{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setNewClientError('');
                        setShowNewClientModal(true);
                      }}
                      className="font-bold text-slate-800 underline"
                    >
                      + New Client
                    </button>{' '}
                    to create one.
                  </div>
                )}
              </div>
            </div>

            {/* Working Stages */}
            <div className="ui-card overflow-hidden">
              <div className="flex items-center justify-between gap-2 bg-slate-800 px-3 py-2.5 text-white">
                <span className="text-sm font-bold inline-flex items-center gap-2 truncate">
                  <FontAwesomeIcon icon={faScrewdriverWrench} className="text-amber-400" /> Working Stages
                </span>
                <button
                  type="button"
                  onClick={addStage}
                  className="inline-flex items-center gap-1 rounded-full bg-white hover:bg-slate-100 text-slate-900 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 transition"
                >
                  <TbPlus size={14} /> Add Stage
                </button>
              </div>
              <div className="p-2.5 sm:p-3 space-y-2.5">
                {workingStages.map((stage, idx) => (
                  <div key={idx} className="border border-slate-200 border-l-4 border-l-indigo-500 rounded-xl p-2.5 bg-slate-50">
                    <Row className="g-2 align-items-end">
                      <Col xs={12} md={5}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Work Description</Form.Label>
                        <Form.Control
                          type="text"
                          value={stage.workingStage}
                          onChange={(e) => updateStage(idx, 'workingStage', e.target.value)}
                          placeholder="Enter work stage"
                          required
                        />
                      </Col>
                      <Col xs={7} md={3}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Amount (₹)</Form.Label>
                        <Form.Control
                          type="number"
                          value={stage.workingDescription}
                          onChange={(e) => updateStage(idx, 'workingDescription', e.target.value)}
                          placeholder="0"
                          required
                        />
                      </Col>
                      <Col xs={5} md={2}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Status</Form.Label>
                        <span className="flex w-full items-center justify-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2 py-2 text-[10px] font-bold uppercase text-amber-700 whitespace-nowrap">
                          <FaClock /> {stage.workstatus}
                        </span>
                      </Col>
                      <Col xs={12} md={2}>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeStage(idx)}
                          disabled={workingStages.length === 1}
                          className="w-100 fw-semibold d-inline-flex align-items-center justify-content-center gap-1"
                        >
                          <TbTrashFilled /> Remove
                        </Button>
                      </Col>
                    </Row>
                  </div>
                ))}
              </div>
            </div>

            {/* Client's Stages */}
            <div className="ui-card overflow-hidden">
              <div className="flex items-center justify-between gap-2 bg-slate-900 px-3 py-2.5 text-white">
                <span className="text-sm font-bold inline-flex items-center gap-2 truncate">
                  <FontAwesomeIcon icon={faMoneyCheckDollar} className="text-emerald-400" /> Client&apos;s Stages
                </span>
                <button
                  type="button"
                  onClick={addStageClient}
                  className="inline-flex items-center gap-1 rounded-full bg-white hover:bg-slate-100 text-slate-900 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 transition"
                >
                  <TbPlus size={14} /> Add Stage
                </button>
              </div>
              <div className="p-2.5 sm:p-3 space-y-2.5">
                {workingStagesClient.map((stage, index) => (
                  <div key={`client-stage-${index}`} className="border border-slate-200 border-l-4 border-l-emerald-500 rounded-xl p-2.5 bg-slate-50">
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
                      <Col xs={12} md={2}>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeStageClient(index)}
                          disabled={workingStagesClient.length === 1}
                          className="w-100 fw-semibold d-inline-flex align-items-center justify-content-center gap-1"
                        >
                          <TbTrashFilled /> Remove
                        </Button>
                      </Col>
                    </Row>
                  </div>
                ))}
              </div>
            </div>

            {/* 3-Column Transaction Summary */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="ui-stat-card py-2.5 px-1.5">
                <p className="text-[9px] font-semibold uppercase text-slate-500 m-0">Our Side</p>
                <p className="text-xs sm:text-base font-extrabold text-slate-900 mt-0.5 mb-0 truncate">₹{totalAmount.toFixed(2)}</p>
              </div>
              <div className="ui-stat-card py-2.5 px-1.5">
                <p className="text-[9px] font-semibold uppercase text-emerald-600 m-0">Paid</p>
                <p className="text-xs sm:text-base font-extrabold text-emerald-700 mt-0.5 mb-0 truncate">₹{totalAmountClient.toFixed(2)}</p>
              </div>
              <div className="ui-stat-card py-2.5 px-1.5">
                <p className="text-[9px] font-semibold uppercase text-amber-600 m-0">Remaining</p>
                <p className="text-xs sm:text-base font-extrabold text-amber-700 mt-0.5 mb-0 truncate">₹{remainingAmount.toFixed(2)}</p>
              </div>
            </div>

            {/* Description */}
            <div className="ui-card p-3">
              <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Description (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Additional notes or details..."
              />
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 sm:flex sm:justify-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-xs sm:text-sm font-bold shadow-sm disabled:opacity-60 transition"
              >
                {submitting ? (
                  <>
                    <Spinner animation="border" size="sm" /> Saving...
                  </>
                ) : (
                  <>
                    <FaSave className="w-3.5 h-3.5" /> Save Transaction
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={submitting}
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 px-5 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-60 transition"
              >
                <FaUndo className="w-3 h-3" /> Reset
              </button>
            </div>
          </Form>
        )}
      </div>

      {/* Quick Add New Client Modal */}
      {showNewClientModal && (
        <div
          className="fixed inset-0 z-[1100] bg-slate-950/60 backdrop-blur-xs flex justify-center items-center p-3"
          onClick={() => !creatingClient && setShowNewClientModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col page-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 bg-slate-900 text-white px-4 py-3 shrink-0">
              <span className="text-sm sm:text-base font-bold inline-flex items-center gap-2">
                <FaPlus className="text-amber-400 w-3.5 h-3.5" /> Add New Client
              </span>
              <button
                type="button"
                onClick={() => !creatingClient && setShowNewClientModal(false)}
                className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white transition"
                aria-label="Close"
              >
                <FaTimes className="w-3.5 h-3.5" />
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="p-3.5 overflow-y-auto space-y-2.5">
              {newClientError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {newClientError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Client Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter client name"
                  value={newClient.clientName}
                  onChange={(e) => setNewClient((p) => ({ ...p, clientName: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Mobile <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    pattern="[0-9]{10}"
                    required
                    placeholder="10-digit mobile"
                    value={newClient.clientMobile}
                    onChange={(e) => setNewClient((p) => ({ ...p, clientMobile: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="client@example.com"
                    value={newClient.email}
                    onChange={(e) => setNewClient((p) => ({ ...p, email: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Query License</label>
                  <input
                    type="text"
                    placeholder="Optional"
                    value={newClient.query_license}
                    onChange={(e) => setNewClient((p) => ({ ...p, query_license: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Mining License</label>
                  <input
                    type="text"
                    placeholder="Optional"
                    value={newClient.mining_license}
                    onChange={(e) => setNewClient((p) => ({ ...p, mining_license: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    State <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={newClient.state}
                    onChange={(e) => setNewClient((p) => ({ ...p, state: e.target.value, district: '' }))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                  >
                    <option value="">-- State --</option>
                    {allStates.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    District <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={newClient.district}
                    onChange={(e) => setNewClient((p) => ({ ...p, district: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                  >
                    <option value="">-- District --</option>
                    {modalDistricts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Village (Optional)</label>
                <input
                  type="text"
                  placeholder="Enter village name"
                  value={newClient.near_village}
                  onChange={(e) => setNewClient((p) => ({ ...p, near_village: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={creatingClient}
                  onClick={() => setShowNewClientModal(false)}
                  className="rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 text-xs sm:text-sm font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingClient}
                  className="rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 py-2 text-xs sm:text-sm font-bold disabled:opacity-60 transition"
                >
                  {creatingClient ? 'Adding...' : 'Add & Select'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddClientTransaction;
