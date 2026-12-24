'use client';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Select from 'react-select';
import { Container, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { TbTransactionRupee, TbPlus, TbTrashFilled } from 'react-icons/tb';
import { FaSave, FaExclamationTriangle, FaUserTie, FaUndo, FaClock, FaPlus, FaTimes } from 'react-icons/fa';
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

const emptyNewVendor = {
  vendorName: '',
  vendorMobile: '',
  email: '',
  state: '',
  district: '',
  near_village: '',
  country: 'India',
};

const AddVendorTransaction = () => {
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [loadingVendors, setLoadingVendors] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [description, setDescription] = useState('');

  const [workingStages, setWorkingStages] = useState([
    { workingStage: '', workingDescription: '', workstatus: 'incomplete' },
  ]);
  const [workingStagesVendor, setWorkingStagesVendor] = useState([
    { workingStagevendor: '', workingDescriptionvendor: '', stageDate: '' },
  ]);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Quick-add New Vendor modal state
  const [showNewVendorModal, setShowNewVendorModal] = useState(false);
  const [newVendor, setNewVendor] = useState(emptyNewVendor);
  const [creatingVendor, setCreatingVendor] = useState(false);
  const [newVendorError, setNewVendorError] = useState('');

  const [allStates, setAllStates] = useState([]);
  const [modalDistricts, setModalDistricts] = useState([]);

  useEffect(() => {
    if (!showNewVendorModal || allStates.length > 0) return;
    fetch('/api/locations')
      .then((r) => r.json())
      .then((d) => setAllStates(d.states || []))
      .catch(() => setAllStates([]));
  }, [showNewVendorModal, allStates.length]);

  useEffect(() => {
    if (!newVendor.state) {
      setModalDistricts([]);
      return;
    }
    fetch(`/api/locations?state=${encodeURIComponent(newVendor.state)}`)
      .then((r) => r.json())
      .then((d) => setModalDistricts([...(d.districts || []), 'Other']))
      .catch(() => setModalDistricts(['Other']));
  }, [newVendor.state]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const userData = localStorage.getItem('user');
    let role = 'guest';
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        if (parsed?.role) role = parsed.role;
      } catch (e) {
        console.error('Error parsing user:', e);
      }
    }
    setUserRole(role);
    if (!['admin', 'manager', 'staff'].includes(role)) {
      setTimeout(() => {
        localStorage.clear();
        window.location.href = '/api/logout';
      }, 1500);
    }
  }, [router]);

  const fetchVendors = useCallback(async () => {
    setLoadingVendors(true);
    try {
      const res = await fetch('/api/vendor?limit=200');
      if (!res.ok) throw new Error('Failed to load vendor list.');
      const data = await res.json();
      setVendors(Array.isArray(data?.docs) ? data.docs : []);
    } catch (err) {
      console.error(err);
      setError('Failed to load vendor list. Please try again.');
      setVendors([]);
    } finally {
      setLoadingVendors(false);
    }
  }, []);

  useEffect(() => {
    if (['admin', 'manager', 'staff'].includes(userRole)) {
      fetchVendors();
    }
  }, [userRole, fetchVendors]);

  const vendorOptions = useMemo(
    () =>
      vendors.map((v) => ({
        value: String(v.id),
        label: [v.vendorName, v.near_village, v.district, v.state].filter(Boolean).join(' · '),
      })),
    [vendors],
  );

  const selectedVendor = useMemo(
    () => vendors.find((v) => String(v.id) === String(selectedVendorId)) || null,
    [vendors, selectedVendorId],
  );

  const selectedOption = useMemo(
    () => vendorOptions.find((opt) => opt.value === String(selectedVendorId)) || null,
    [vendorOptions, selectedVendorId],
  );

  const updateStage = (index, field, value) => {
    setWorkingStages((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
    );
  };

  const updateStageVendor = (index, field, value) => {
    setWorkingStagesVendor((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
    );
  };

  const addStage = () => {
    setWorkingStages((prev) => [
      { workingStage: '', workingDescription: '', workstatus: 'incomplete' },
      ...prev,
    ]);
  };

  const addStageVendor = () => {
    setWorkingStagesVendor((prev) => [
      { workingStagevendor: '', workingDescriptionvendor: '', stageDate: '' },
      ...prev,
    ]);
  };

  const removeStage = (index) => {
    if (workingStages.length > 1) {
      setWorkingStages((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const removeStageVendor = (index) => {
    if (workingStagesVendor.length > 1) {
      setWorkingStagesVendor((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const totalAmount = useMemo(
    () => workingStages.reduce((sum, s) => sum + (parseFloat(s.workingDescription) || 0), 0),
    [workingStages],
  );

  const totalAmountVendor = useMemo(
    () =>
      workingStagesVendor.reduce(
        (sum, s) => sum + (parseFloat(s.workingDescriptionvendor) || 0),
        0,
      ),
    [workingStagesVendor],
  );

  const remainingAmount = totalAmount - totalAmountVendor;

  const handleReset = () => {
    setSelectedVendorId('');
    setDescription('');
    setWorkingStages([{ workingStage: '', workingDescription: '', workstatus: 'incomplete' }]);
    setWorkingStagesVendor([
      { workingStagevendor: '', workingDescriptionvendor: '', stageDate: '' },
    ]);
    setError('');
    setSuccess('');
  };

  const handleCreateVendor = async (e) => {
    e.preventDefault();
    setNewVendorError('');
    const name = newVendor.vendorName.trim();
    const mobile = newVendor.vendorMobile.trim();
    const email = newVendor.email.trim().toLowerCase();

    if (!name || !mobile || !email || !newVendor.state || !newVendor.district) {
      setNewVendorError('Please fill Vendor Name, Mobile, Email, State, and District.');
      return;
    }

    setCreatingVendor(true);
    try {
      const now = new Date().toISOString();
      const res = await fetch('/api/vendor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newVendor,
          vendorName: name,
          vendorMobile: mobile,
          email,
          vendorCreatedAt: now,
          vendorUpdatedAt: now,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Failed to create vendor.');
      }
      const created = data.doc || data;
      setVendors((prev) => [created, ...prev]);
      setSelectedVendorId(String(created.id));
      setNewVendor(emptyNewVendor);
      setShowNewVendorModal(false);
      setSuccess(`Vendor "${created.vendorName}" added and selected.`);
    } catch (err) {
      setNewVendorError(err.message || 'Could not create vendor.');
    } finally {
      setCreatingVendor(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedVendor) {
      setError('Please select an existing vendor or click "+ New Vendor" to add one.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    const now = new Date().toISOString();
    const payload = {
      vendorName: selectedVendor.id,
      query_license: selectedVendor.id,
      near_village: selectedVendor.id,
      totalAmount,
      totalAmountvendor: totalAmountVendor,
      remainingAmount,
      workingStage: workingStages.map((s) => ({
        workingStage: s.workingStage,
        workingDescription: s.workingDescription,
        workstatus: s.workstatus,
      })),
      workingStagevendor: workingStagesVendor.map((s) => ({
        workingStagevendor: s.workingStagevendor,
        workingDescriptionvendor: s.workingDescriptionvendor,
        stageDate: s.stageDate,
      })),
      description,
      vendorCreatedAt: now,
      vendorUpdatedAt: now,
      paymentstatus: 'pending',
    };

    try {
      const res = await fetch('/api/vendor-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSuccess('Vendor transaction saved successfully!');
        setTimeout(() => {
          router.push('/transactions');
        }, 900);
      } else {
        const result = await res.json().catch(() => ({}));
        setError(result.message || result.error || 'Failed to save transaction.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred. Please try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (userRole === null) {
    return <AppLoader label="Checking authorization..." />;
  }

  if (!['admin', 'manager', 'staff'].includes(userRole)) {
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
        {/* Header */}
        <div className="text-center mb-3.5">
          <h4 className="text-base sm:text-xl font-extrabold text-slate-900 m-0 inline-flex items-center gap-2">
            <TbTransactionRupee className="text-amber-500 w-5 h-5" /> Add Vendor Transaction
          </h4>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 mb-0">
            Select a vendor to auto-fill details, or add a new vendor inline
          </p>
        </div>

        {loadingVendors && <AppLoader label="Loading vendors..." />}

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

        {!loadingVendors && (
          <Form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Vendor Details Card */}
            <div className="ui-card overflow-visible">
              <div className="flex items-center justify-between gap-2 bg-slate-900 px-3 py-2.5 text-white rounded-t-2xl">
                <span className="text-sm font-bold inline-flex items-center gap-2 truncate">
                  <FaUserTie className="text-amber-400 shrink-0" /> Vendor Details
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNewVendorError('');
                    setShowNewVendorModal(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 transition"
                >
                  <FaPlus className="w-2.5 h-2.5" /> New Vendor
                </button>
              </div>

              <div className="p-3 space-y-3">
                <div>
                  <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">
                    Select Vendor <span className="text-danger">*</span>
                  </Form.Label>
                  <Select
                    instanceId="vendor-select"
                    options={vendorOptions}
                    value={selectedOption}
                    onChange={(opt) => {
                      setSelectedVendorId(opt ? String(opt.value) : '');
                      setError('');
                    }}
                    placeholder="Search vendor by name, village, or district..."
                    isClearable
                    isSearchable
                    styles={selectStyles}
                    noOptionsMessage={() => (
                      <div className="text-xs text-slate-500 py-1">
                        No matching vendor found.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setNewVendorError('');
                            setShowNewVendorModal(true);
                          }}
                          className="font-bold text-amber-600 underline"
                        >
                          + Add New Vendor
                        </button>
                      </div>
                    )}
                  />
                </div>

                {/* Auto-filled Vendor Details Grid */}
                {selectedVendor ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    {[
                      ['Name', selectedVendor.vendorName || '—'],
                      ['Mobile', selectedVendor.vendorMobile || '—'],
                      ['Email', selectedVendor.email || '—'],
                      ['Village', selectedVendor.near_village || '—'],
                      ['District', selectedVendor.district || '—'],
                      ['State', selectedVendor.state || '—'],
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
                    Pick a vendor above to view details, or tap{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setNewVendorError('');
                        setShowNewVendorModal(true);
                      }}
                      className="font-bold text-slate-800 underline"
                    >
                      + New Vendor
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
                {workingStages.map((stage, index) => (
                  <div key={`our-stage-${index}`} className="border border-slate-200 border-l-4 border-l-indigo-500 rounded-xl p-2.5 bg-slate-50">
                    <Row className="g-2 align-items-end">
                      <Col xs={12} md={5}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Work Description</Form.Label>
                        <Form.Control
                          placeholder="e.g., Land Survey, Documentation"
                          value={stage.workingStage}
                          onChange={(e) => updateStage(index, 'workingStage', e.target.value)}
                        />
                      </Col>
                      <Col xs={7} md={3}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Amount (₹)</Form.Label>
                        <Form.Control
                          type="number"
                          placeholder="0"
                          value={stage.workingDescription}
                          onChange={(e) => updateStage(index, 'workingDescription', e.target.value)}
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
                          onClick={() => removeStage(index)}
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

            {/* Payment Stages */}
            <div className="ui-card overflow-hidden">
              <div className="flex items-center justify-between gap-2 bg-slate-900 px-3 py-2.5 text-white">
                <span className="text-sm font-bold inline-flex items-center gap-2 truncate">
                  <FontAwesomeIcon icon={faMoneyCheckDollar} className="text-emerald-400" /> Payment Stages
                </span>
                <button
                  type="button"
                  onClick={addStageVendor}
                  className="inline-flex items-center gap-1 rounded-full bg-white hover:bg-slate-100 text-slate-900 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 transition"
                >
                  <TbPlus size={14} /> Add Stage
                </button>
              </div>
              <div className="p-2.5 sm:p-3 space-y-2.5">
                {workingStagesVendor.map((stage, index) => (
                  <div key={`vendor-stage-${index}`} className="border border-slate-200 border-l-4 border-l-emerald-500 rounded-xl p-2.5 bg-slate-50">
                    <Row className="g-2 align-items-end">
                      <Col xs={12} md={4}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Description</Form.Label>
                        <Form.Control
                          placeholder="Material Supply, Labor..."
                          value={stage.workingStagevendor}
                          onChange={(e) => updateStageVendor(index, 'workingStagevendor', e.target.value)}
                        />
                      </Col>
                      <Col xs={6} md={3}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">Paid Amount (₹)</Form.Label>
                        <Form.Control
                          type="number"
                          placeholder="0"
                          value={stage.workingDescriptionvendor}
                          onChange={(e) => updateStageVendor(index, 'workingDescriptionvendor', e.target.value)}
                        />
                      </Col>
                      <Col xs={6} md={3}>
                        <Form.Label className="text-[11px] fw-semibold text-slate-500 mb-1">
                          Date <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Control
                          type="date"
                          value={stage.stageDate}
                          onChange={(e) => updateStageVendor(index, 'stageDate', e.target.value)}
                          required
                        />
                      </Col>
                      <Col xs={12} md={2}>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeStageVendor(index)}
                          disabled={workingStagesVendor.length === 1}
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
                <p className="text-xs sm:text-base font-extrabold text-emerald-700 mt-0.5 mb-0 truncate">₹{totalAmountVendor.toFixed(2)}</p>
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

      {/* Quick Add New Vendor Modal */}
      {showNewVendorModal && (
        <div
          className="fixed inset-0 z-[1100] bg-slate-950/60 backdrop-blur-xs flex justify-center items-center p-3"
          onClick={() => !creatingVendor && setShowNewVendorModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col page-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 bg-slate-900 text-white px-4 py-3 shrink-0">
              <span className="text-sm sm:text-base font-bold inline-flex items-center gap-2">
                <FaPlus className="text-amber-400 w-3.5 h-3.5" /> Add New Vendor
              </span>
              <button
                type="button"
                onClick={() => !creatingVendor && setShowNewVendorModal(false)}
                className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white transition"
                aria-label="Close"
              >
                <FaTimes className="w-3.5 h-3.5" />
              </button>
            </div>

            <form onSubmit={handleCreateVendor} className="p-3.5 overflow-y-auto space-y-2.5">
              {newVendorError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {newVendorError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Vendor Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter vendor name"
                  value={newVendor.vendorName}
                  onChange={(e) => setNewVendor((p) => ({ ...p, vendorName: e.target.value }))}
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
                    value={newVendor.vendorMobile}
                    onChange={(e) => setNewVendor((p) => ({ ...p, vendorMobile: e.target.value }))}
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
                    placeholder="vendor@example.com"
                    value={newVendor.email}
                    onChange={(e) => setNewVendor((p) => ({ ...p, email: e.target.value }))}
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
                    value={newVendor.state}
                    onChange={(e) => setNewVendor((p) => ({ ...p, state: e.target.value, district: '' }))}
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
                    value={newVendor.district}
                    onChange={(e) => setNewVendor((p) => ({ ...p, district: e.target.value }))}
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
                  value={newVendor.near_village}
                  onChange={(e) => setNewVendor((p) => ({ ...p, near_village: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={creatingVendor}
                  onClick={() => setShowNewVendorModal(false)}
                  className="rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 text-xs sm:text-sm font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingVendor}
                  className="rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 py-2 text-xs sm:text-sm font-bold disabled:opacity-60 transition"
                >
                  {creatingVendor ? 'Adding...' : 'Add & Select'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddVendorTransaction;
