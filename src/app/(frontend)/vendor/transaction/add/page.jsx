'use client'; 
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import locationData from '../../../India-state-city-subDistrict-village.json';
import { FaCalendarAlt } from 'react-icons/fa';
import { Container, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { TbTransactionRupee, TbPlus, TbTrashFilled } from 'react-icons/tb';
import { FaSave, FaExclamationTriangle, FaUserTie, FaUndo, FaClock, FaTimes } from 'react-icons/fa';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faScrewdriverWrench, faMoneyCheckDollar } from '@fortawesome/free-solid-svg-icons';
import AppLoader from '../../../components/AppLoader';


const AddVendorTransaction = () => {
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [loadingVendors, setLoadingVendors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [villages, setVillages] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [tehsils, setTehsils] = useState([]);
  const [isOtherDistrict, setIsOtherDistrict] = useState(false);

  useEffect(() => {
    const allStates = locationData.map(state => state.state);
    setStates(allStates);
  }, []);


    const handleChange = (e) => {
      const { name, value } = e.target;
      
      // if (['district', 'tehsil', 'near_village'].includes(name) && isOtherDistrict) {
      //   const valid = value.replace(/[^a-z ]/g, '');
      //   setForm(prev => ({ ...prev, [name]: valid }));
      //   return;
      // }
  
      if (name === 'state') {
        const selected = locationData.find(s => s.state === value);
        const distList = selected?.districts.map(d => d.district) || [];
        setDistricts([...distList, 'Other']);
        setTehsils([]);
        
        setForm(prev => ({ ...prev, state: value, district: '' }));
        setIsOtherDistrict(false);
        return;
      }
  
      if (name === 'district') {
        if (value === 'Other') {
          setIsOtherDistrict(true);
          setForm(prev => ({ ...prev, district: value }));
          setTehsils([]);
          setVillages([]);
        } else {
          const stateData = locationData.find(s => s.state === form.state);
          const districtData = stateData?.districts.find(d => d.district === value);
          const tehsilList = districtData?.subDistricts.map(t => t.subDistrict) || [];
          setTehsils(tehsilList);
          setVillages([]);
          setForm(prev => ({ ...prev, district: value }));
          setIsOtherDistrict(false);
        }
        return;
      }
  
      if (name === 'tehsil') {
        const stateData = locationData.find(s => s.state === form.state);
        const districtData = stateData?.districts.find(d => d.district === form.district);
        const tehsilData = districtData?.subDistricts.find(t => t.subDistrict === value);
        const villageList = tehsilData?.villages || [];
        setVillages(villageList);
        setForm(prev => ({ ...prev, tehsil: value, near_village: '' }));
        return;
      }
  
      setForm(prev => ({ ...prev, [name]: value }));
    };

  const [form, setForm] = useState({
    vendorName: '',
    query_license: '',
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
    workstatus: 'incomplete'
  }]);

  const [workingStagesVendor, setWorkingStagesVendor] = useState([{
    workingStagevendor: '',
    workingDescriptionvendor: '',
    stageDate: ''
  }]);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const getUniqueVendorNames = () => {
    const names = vendors.filter((vendor) => vendor.vendorName && vendor.vendorName.trim() !== '')
      .map((vendor) => vendor.vendorName);
    return [...new Set(names)];
  };

  const getUniqueQueryLicenses = () => {
    const licenses = vendors.filter((vendor) => vendor.query_license && vendor.query_license.trim() !== '')
      .map((vendor) => vendor.query_license);
    return [...new Set(licenses)];
  };



  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user');
      let role = 'guest'; // Default to guest role
      
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData);
          if (parsedUser && parsedUser.role) {
            role = parsedUser.role;
          }
        } catch (error) {
          console.error('Error parsing user data from localStorage:', error);
        }
      }

      setUserRole(role);

      // Only redirect if user is not a guest, admin, or manager
      if (role !== 'guest' && role !== 'admin' && role !== 'manager' && role !== 'staff') {
        setTimeout(() => {
          localStorage.clear();
          window.location.href = '/api/logout';
        }, 1500);
      }
    }
  }, [router]);

  useEffect(() => {
    const fetchVendors = async () => {
      if (userRole === 'admin' || userRole === 'manager' || userRole === 'staff') {
        setLoadingVendors(true);
        try {
          const res = await fetch('/api/vendor?limit=100');
          if (res.ok) {
            const data = await res.json();
            setVendors(data?.docs || []);
            console.log(data.docs);
          } else {
            console.error('Failed to fetch vendors:', res.status, res.statusText);
            setError('Failed to load vendor data. Please try again.');
            setVendors([]);
          }
        } catch (err) {
          console.error('Error fetching vendors:', err);
          setError('Network error while fetching vendors.');
          setVendors([]);
        } finally {
          setLoadingVendors(false);
        }
      }
    };

    if (userRole) {
      fetchVendors();
    }
  }, [userRole]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'vendorName') {
      const words = value.split(' ');
    const titleCase = words.map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
    setForm(prev => ({ ...prev, [name]: titleCase }));
  } else {
    setForm(prev => ({ ...prev, [name]: value }));
  }
};


  const updateStage = (index, field, value) => {
    const updated = [...workingStages];
    updated[index][field] = value;
    setWorkingStages(updated);
  };

  const updateStageVendor = (index, field, value) => {
    const updated = [...workingStagesVendor];
    updated[index][field] = value;
    setWorkingStagesVendor(updated);
  };

  const addStage = () => {
    setWorkingStages([
      { 
        workingStage: '', 
        workingDescription: '', 
        workstatus: 'incomplete'
      },
      ...workingStages,
    ]);
  };

  const addStageVendor = () => {
    setWorkingStagesVendor([
      { workingStagevendor: '', workingDescriptionvendor: '', stageDate: '' },
      ...workingStagesVendor,
    ]);
  };

  const removeStage = (index) => {
    if (workingStages.length > 1) {
      setWorkingStages(workingStages.filter((_, i) => i !== index));
    }
  };

  const removeStageVendor = (index) => {
    if (workingStagesVendor.length > 1) {
      setWorkingStagesVendor(workingStagesVendor.filter((_, i) => i !== index));
    }
  };

  const getTotalAmount = () => {
    const workTotal = workingStages.reduce((sum, s) => sum + (parseFloat(s.workingDescription) || 0), 0);
    return workTotal;
  };

  const getTotalAmountVendor = () => {
    const workTotalVendor = workingStagesVendor.reduce((sum, s) => sum + (parseFloat(s.workingDescriptionvendor) || 0), 0);
    return workTotalVendor;
  };

  const getRemainingAmount = () => {
    return getTotalAmount() - getTotalAmountVendor();
  };

  const handleReset = () => {
    setForm({
      vendorName: '',
      query_license: '',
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
      workstatus: 'incomplete'
    }]);
    setWorkingStagesVendor([{ workingStagevendor: '', workingDescriptionvendor: '', stageDate: '' }]);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.vendorName || !form.state || !form.district ) {
      setError("Please fill in all required fields: Vendor Name, Query License, and Near Village.");
      return;
    }

    const matchedVendor = vendors.find((vendor) =>
      (vendor.vendorName === form.vendorName || vendor.id === form.vendorName) 
      // (vendor.query_license === form.query_license || vendor.id === form.query_license) &&
      // (vendor.near_village === form.near_village || vendor.id === form.near_village)
    );

    if (!matchedVendor) {
      const vendorMatch = vendors.some((vendor) => vendor.vendorName === form.vendorName || vendor.id === form.vendorName);
      // const licenseMatch = vendors.some((vendor) => vendor.query_license === form.query_license || vendor.id === form.query_license);
      // const villageMatch = vendors.some((vendor) => vendor.near_village === form.near_village || vendor.id === form.near_village);
      const stateMatch = vendors.some((vendor) => vendor.state === form.state || vendor.id === form.state);
      const districtMatch = vendors.some((vendor) => vendor.district === form.district || vendor.id === form.district);
      //const tehsilMatch = vendors.some((vendor) => vendor.tehsil === form.tehsil || vendor.id === form.tehsil);

      if ( !vendorMatch && !stateMatch && !districtMatch ) {
        setError("Vendor Name is incorrect for the selected Query License and Near Village.");
      } else if (vendorMatch && !stateMatch && !districtMatch ) {
        setError("Near Village is incorrect for the selected Vendor Name and Query License.");
      } else if (vendorMatch && !stateMatch && !districtMatch ) {
        setError("Query License is incorrect for the selected Vendor Name and Near Village.");
      } else if (vendorMatch && !stateMatch && !districtMatch ) {
        setError("Both Query License and Near Village are incorrect for the selected Vendor Name.");
      } else if (!vendorMatch && !stateMatch && !districtMatch ) {
        setError("Vendor Name and Near Village are incorrect for the selected Query License.");
      } else if (!vendorMatch && !stateMatch && !districtMatch ) {
        setError("Vendor Name and Query License are incorrect for the selected Near Village.");
      } else {
        setError("The provided Vendor Name, Query License, and Near Village do not match any known vendor.");
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);

    const payload = {
      vendorName: matchedVendor.id,
      query_license: matchedVendor.id,
      state: matchedVendor.id,
      district: matchedVendor.id,
      tehsil: matchedVendor.id,
      near_village: matchedVendor.id,
      totalAmount: getTotalAmount(),
      totalAmountvendor: getTotalAmountVendor(),
      remainingAmount: getRemainingAmount(),
      workingStage: workingStages.map((s) => ({
        workingStage: s.workingStage,
        workingDescription: s.workingDescription,
        workstatus: s.workstatus
      })),
      workingStagevendor: workingStagesVendor.map((s) => ({
        workingStagevendor: s.workingStagevendor,
        workingDescriptionvendor: s.workingDescriptionvendor,
        stageDate: s.stageDate,
      })),
      description: form.description,
      vendorCreatedAt: new Date().toISOString(), // Renamed for clarity
      vendorUpdatedAt: new Date().toISOString(), // Renamed for clarity
      paymentstatus: "pending", // Default value
    };

    try {
      // Assuming a new API endpoint for vendor transactions
      const res = await fetch("/api/vendor-transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSuccess("Vendor transaction saved successfully!");
        setTimeout(() => {
          handleReset();
          router.push("/vendor/transaction"); // Redirect to vendor transactions view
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

  if (userRole === null) {
    return <AppLoader label="Checking authorization..." />;
  }

  if (userRole !== 'admin' && userRole !== 'manager' && userRole !== 'staff') {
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
            <TbTransactionRupee className="text-amber-500 w-5 h-5" /> Add Vendor Transaction
          </h4>
        </div>

        {loadingVendors && <AppLoader label="Loading vendor list..." />}

        {!loadingVendors && vendors.length === 0 && (
          <Alert variant="info" className="text-center text-xs sm:text-sm fw-semibold py-2.5">
            <FaExclamationTriangle className="me-1" />
            No vendor accounts found. Please add a vendor first.
            <Button variant="info" className="ms-2 btn-sm" onClick={() => router.push('/vendor/account/add')}>
              Add Vendor
            </Button>
          </Alert>
        )}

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

        {!loadingVendors && vendors.length > 0 && (
          <Form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Vendor Information Section */}
            <div className="ui-card overflow-hidden">
              <div className="flex items-center gap-2 bg-amber-400 px-3 py-2.5 text-slate-900 text-sm font-bold">
                <FaUserTie className="shrink-0" /> Vendor Details
              </div>
              <div className="p-3">
                <Row className="g-2.5">
                  <Col xs={12}>
                    <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">
                      Vendor Name <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      list="vendor-options"
                      name="vendorName"
                      value={form.vendorName}
                      onChange={handleFormChange}
                      placeholder="Select or type vendor name"
                      required
                    />
                    {form.vendorName.length >= 2 && (
                      <datalist id="vendor-options">
                        {getUniqueVendorNames()
                          .filter(name => name.toLowerCase().includes(form.vendorName.toLowerCase()))
                          .slice(0, 10)
                          .map((vendorName, index) => (
                            <option key={`vendor-${index}`} value={vendorName} />
                          ))}
                      </datalist>
                    )}
                  </Col>

                  <Col xs={6}>
                    <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">
                      State <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Select name="state" value={form.state} onChange={handleChange} required>
                      <option value="">-- State --</option>
                      {states.map(s => <option key={s} value={s}>{s}</option>)}
                    </Form.Select>
                  </Col>

                  <Col xs={6}>
                    <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">
                      District <span className="text-danger">*</span>
                    </Form.Label>
                    {isOtherDistrict ? (
                      <div className="d-flex align-items-center gap-1.5">
                        <Form.Control type="text" name="district" placeholder="District" required value={form.district} onChange={handleChange} />
                        <Button variant="outline-danger" size="sm" onClick={() => { setIsOtherDistrict(false); setForm({ ...form, district: '', tehsil: '', near_village: '' }); }}>
                          <FaTimes size={12} />
                        </Button>
                      </div>
                    ) : (
                      <Form.Select name="district" value={form.district} onChange={handleChange} required>
                        <option value="">-- District --</option>
                        {districts.map(d => <option key={d} value={d}>{d}</option>)}
                      </Form.Select>
                    )}
                  </Col>

                  <Col xs={12}>
                    <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Other Village (Optional)</Form.Label>
                    <Form.Control type="text" name="near_village" value={form.near_village} onChange={handleChange} placeholder="Village name" />
                  </Col>
                </Row>
              </div>
            </div>

            {/* Vendor's Working Stages Section */}
            <div className="ui-card overflow-hidden">
              <div className="flex items-center justify-between gap-2 bg-primary px-3 py-2.5 text-white">
                <span className="text-sm font-bold inline-flex items-center gap-1.5 truncate">
                  <FontAwesomeIcon icon={faScrewdriverWrench} /> Working Stages
                </span>
                <Button
                  variant="light"
                  size="sm"
                  onClick={addStage}
                  className="fw-bold text-dark d-inline-flex align-items-center px-2.5 py-1 rounded-pill text-nowrap shrink-0"
                >
                  <TbPlus className="me-1" size={16} /> Add Stage
                </Button>
              </div>
              <div className="p-2.5 sm:p-3 space-y-2.5">
                {workingStages.map((stage, index) => (
                  <div key={`our-stage-${index}`} className="border border-slate-200 rounded-xl p-2.5 bg-slate-50">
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
                        <span className="flex w-full items-center justify-center gap-1 rounded-lg bg-amber-100 border border-amber-200 px-2 py-2 text-[10px] font-bold uppercase text-amber-800 whitespace-nowrap">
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

            {/* Payment Stages Section */}
            <div className="ui-card overflow-hidden">
              <div className="flex items-center justify-between gap-2 bg-success px-3 py-2.5 text-white">
                <span className="text-sm font-bold inline-flex items-center gap-1.5 truncate">
                  <FontAwesomeIcon icon={faMoneyCheckDollar} /> Payment Stages
                </span>
                <Button
                  variant="light"
                  size="sm"
                  onClick={addStageVendor}
                  className="fw-bold text-dark d-inline-flex align-items-center px-2.5 py-1 rounded-pill text-nowrap shrink-0"
                >
                  <TbPlus className="me-1" size={16} /> Add Stage
                </Button>
              </div>
              <div className="p-2.5 sm:p-3 space-y-2.5">
                {workingStagesVendor.map((stage, index) => (
                  <div key={`vendor-stage-${index}`} className="border border-slate-200 rounded-xl p-2.5 bg-slate-50">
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
              <div className="ui-stat-card py-2 px-1.5">
                <p className="text-[9px] font-semibold uppercase text-rose-500 m-0">Our Side</p>
                <p className="text-xs sm:text-base font-extrabold text-rose-700 mt-0.5 mb-0 truncate">₹{getTotalAmount().toFixed(2)}</p>
              </div>
              <div className="ui-stat-card py-2 px-1.5">
                <p className="text-[9px] font-semibold uppercase text-emerald-600 m-0">Paid</p>
                <p className="text-xs sm:text-base font-extrabold text-emerald-700 mt-0.5 mb-0 truncate">₹{getTotalAmountVendor().toFixed(2)}</p>
              </div>
              <div className="ui-stat-card py-2 px-1.5">
                <p className="text-[9px] font-semibold uppercase text-indigo-600 m-0">Remaining</p>
                <p className="text-xs sm:text-base font-extrabold text-indigo-700 mt-0.5 mb-0 truncate">₹{getRemainingAmount().toFixed(2)}</p>
              </div>
            </div>

            {/* Optional Description Field */}
            <div className="ui-card p-3">
              <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Description (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="description"
                value={form.description}
                onChange={handleFormChange}
                placeholder="Additional notes or details..."
              />
            </div>

            {/* Submit & Reset Buttons */}
            <div className="grid grid-cols-2 sm:flex sm:justify-center gap-2.5 pt-1">
              <Button
                type="submit"
                variant="success"
                className="rounded-xl px-4 py-2.5 fw-semibold d-inline-flex align-items-center justify-content-center gap-1.5 text-nowrap text-xs sm:text-sm"
                disabled={submitting || loadingVendors || vendors.length === 0}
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
                className="rounded-xl px-4 py-2.5 fw-semibold d-inline-flex align-items-center justify-content-center gap-1.5 text-nowrap text-xs sm:text-sm"
                onClick={handleReset}
                disabled={submitting}
              >
                <FaUndo /> Reset
              </Button>
            </div>
          </Form>
        )}
      </div>
    </div>
  );
};

export default AddVendorTransaction;