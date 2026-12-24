'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Container, Row, Col, Form, Button, Alert } from 'react-bootstrap';
import { FaXmark } from "react-icons/fa6";

const AddClientAccount = ({ isGuest = false }) => {
  const router = useRouter();

  // Initialize states - guests get immediate access
  const [userRole, setUserRole] = useState(isGuest ? 'guest' : null);
  const [isLoaded, setIsLoaded] = useState(isGuest);

  // Holds the current form values (UNCHANGED)
  const [formData, setFormData] = useState({
    clientName: '',
    clientMobile: '',
    email: '',
    query_license: '',
    mining_license: '',
    country: 'India',
    state: '',
    district: '',
    tehsil: '',
    near_village: ''
  });

  // Validation and UI control states (UNCHANGED)
  const [validated, setValidated] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertVariant, setAlertVariant] = useState('success');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [tehsils, setTehsils] = useState([]);
  const [villages, setVillages] = useState([]);
  const [clientNameWarning, setClientNameWarning] = useState('');
  const [isOtherDistrict, setIsOtherDistrict] = useState(false);

  // Handle all input changes here 
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Convert client name to title case (first letter of each word capitalized)
    if (name === 'clientName') {
      const words = value.split(' ');
      const titleCase = words.map(word => 
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      ).join(' ');
      setFormData(prev => ({ ...prev, [name]: titleCase }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    if (['district', 'tehsil', 'near_village'].includes(name) && isOtherDistrict) {
      const valid = value.replace(/[^a-z ]/g, '');
      setFormData({ ...formData, [name]: valid });
      return;
    }
    if (name === 'state') {
      setDistricts([]);
      setTehsils([]);
      setVillages([]);
      setFormData((prev) => ({ ...prev, state: value, district: '', tehsil: '', near_village: '' }));
      setIsOtherDistrict(false);
      if (value) {
        fetch(`/api/locations?state=${encodeURIComponent(value)}`)
          .then((r) => r.json())
          .then((d) => setDistricts([...(d.districts || []), 'Other']))
          .catch(() => setDistricts(['Other']));
      }
      return;
    }
    if (name === 'district') {
      if (value === 'Other') {
        setIsOtherDistrict(true);
        setFormData((prev) => ({ ...prev, district: '', tehsil: '', near_village: '' }));
        setTehsils([]); setVillages([]);
      } else {
        setTehsils([]);
        setVillages([]);
        setFormData((prev) => ({ ...prev, district: value, tehsil: '', near_village: '' }));
        setIsOtherDistrict(false);
        if (value && formData.state) {
          fetch(`/api/locations?state=${encodeURIComponent(formData.state)}&district=${encodeURIComponent(value)}`)
            .then((r) => r.json())
            .then((d) => setTehsils(d.tehsils || []))
            .catch(() => setTehsils([]));
        }
      }
      return;
    }
    if (name === 'tehsil') {
      setVillages([]);
      setFormData((prev) => ({ ...prev, tehsil: value, near_village: '' }));
      if (value && formData.state && formData.district) {
        fetch(`/api/locations?state=${encodeURIComponent(formData.state)}&district=${encodeURIComponent(formData.district)}&tehsil=${encodeURIComponent(value)}`)
          .then((r) => r.json())
          .then((d) => setVillages(d.villages || []))
          .catch(() => setVillages([]));
      }
      return;
    }
  };

  const resetForm = () => {
    setFormData({
      clientName: '',
      clientMobile: '',
      email: '',
      query_license: '',
      mining_license: '',
      country: 'India',
      state: '',
      district: '',
      tehsil: '',
      near_village: '',
    });
    setDistricts([]);
    setTehsils([]);
    setVillages([]);
    setIsOtherDistrict(false);
    setValidated(false);
  };

  const getFormattedDate = () => new Date().toISOString();

  // Handle form submission with logging
  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidated(true);
    if (!e.currentTarget.checkValidity()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/client-accounts');
      const data = await res.json();
      console.log('Fetched data from GET /api/client-accounts:', data); // <-- LOG GET DATA

      const duplicate = data?.docs?.some(
        client => client.clientName?.toLowerCase() === formData.clientName.toLowerCase() &&
          client.query_license?.toLowerCase() === formData.query_license.toLowerCase() &&
          client.near_village?.toLowerCase() === formData.near_village.toLowerCase()
      );

      if (duplicate) {
        setAlertVariant('danger');
        setAlertMessage('This client account already exists.');
        setShowAlert(true);
        setIsSubmitting(false);
        setTimeout(() => {
          resetForm();
          setShowAlert(false);
        }, 3000);
        return;
      }

      const newClient = {
        ...formData,
        clientCreatedAt: getFormattedDate(),
        clientUpdatedAt: getFormattedDate()
      };
      console.log('Data being sent in POST /api/client-accounts:', newClient); // <-- LOG POST DATA

      const create = await fetch('/api/client-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newClient)
      });

      if (create.ok) {
        setAlertVariant('success');
        setAlertMessage('Client account created successfully!');
        setShowAlert(true);
        setTimeout(() => {
          resetForm();
          // Redirect all users to the main dashboard
          router.push('/');
        }, 1000);
      } else {
        throw new Error('Failed to save client account.');
      }
    } catch (err) {
      setAlertVariant('danger');
      setAlertMessage(err.message || 'Network error.');
      setShowAlert(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Initialize states when component mounts
  useEffect(() => {
    fetch('/api/locations')
      .then((r) => r.json())
      .then((d) => setStates(d.states || []))
      .catch(() => setStates([]))
      .finally(() => setIsLoaded(true));
  }, []);

  // Handle loading state
  if (!isLoaded) {
    return <p className="text-center mt-5">Loading...</p>;
  }



  // The rest of the component renders for authorized users (admin, manager, or guest)
  return (
    <div className="ui-page page-enter">
      <div className="max-w-3xl mx-auto ui-card p-3.5 sm:p-6">
        <div className="text-center mb-3.5">
          <h4 className="font-extrabold text-base sm:text-lg text-slate-900 m-0">Add Client Account</h4>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 mb-0">Fill in client license and location details</p>
        </div>

        {showAlert && (
          <Alert variant={alertVariant} dismissible onClose={() => setShowAlert(false)} className="text-xs sm:text-sm py-2">
            {alertMessage}
          </Alert>
        )}

        <Form noValidate validated={validated} onSubmit={handleSubmit}>
          <Row className="g-2.5">
            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Client Name <span className="text-danger">*</span></Form.Label>
                <Form.Control type="text" name="clientName" required value={formData.clientName} onChange={handleChange} placeholder="Enter client name" />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Mobile Number <span className="text-danger">*</span></Form.Label>
                <Form.Control type="tel" name="clientMobile" required pattern="[0-9]{10}" value={formData.clientMobile} onChange={handleChange} placeholder="Enter 10-digit number" />
                <Form.Control.Feedback type="invalid">Enter a valid 10-digit number.</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group>
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Email Address <span className="text-danger">*</span></Form.Label>
                <Form.Control type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="client@example.com" />
                <Form.Control.Feedback type="invalid">Enter a valid email address.</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col xs={6} md={6}>
              <Form.Group>
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Query License</Form.Label>
                <Form.Control type="text" name="query_license" value={formData.query_license} onChange={handleChange} placeholder="Query license" />
              </Form.Group>
            </Col>

            <Col xs={6} md={6}>
              <Form.Group>
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Mining License</Form.Label>
                <Form.Control type="text" name="mining_license" value={formData.mining_license} onChange={handleChange} placeholder="Mining license" />
              </Form.Group>
            </Col>

            <Col xs={6} md={6}>
              <Form.Group>
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">State <span className="text-danger">*</span></Form.Label>
                <Form.Select name="state" value={formData.state} onChange={handleChange} required>
                  <option value="">-- State --</option>
                  {states.map(s => <option key={s} value={s}>{s}</option>)}
                </Form.Select>
                <Form.Control.Feedback type="invalid">State is required.</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col xs={6} md={6}>
              <Form.Group>
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">District <span className="text-danger">*</span></Form.Label>
                {isOtherDistrict ? (
                  <div className="d-flex align-items-center gap-1.5">
                    <Form.Control type="text" name="district" placeholder="District" pattern="^[a-z ]+$" required value={formData.district} onChange={handleChange} />
                    <Button variant="outline-danger" size="sm" onClick={() => { setIsOtherDistrict(false); setFormData({ ...formData, district: '', tehsil: '', near_village: '' }); }}>
                      <FaXmark size={14} />
                    </Button>
                  </div>
                ) : (
                  <Form.Select name="district" value={formData.district} onChange={handleChange} required>
                    <option value="">-- District --</option>
                    {districts.map(d => <option key={d} value={d}>{d}</option>)}
                  </Form.Select>
                )}
                <Form.Control.Feedback type="invalid">District is required.</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col xs={6} md={6}>
              <Form.Group>
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Tehsil <span className="text-danger">*</span></Form.Label>
                {isOtherDistrict ? (
                  <Form.Control type="text" name="tehsil" placeholder="Tehsil" pattern="^[a-z ]+$" required value={formData.tehsil} onChange={handleChange} />
                ) : (
                  <Form.Select name="tehsil" value={formData.tehsil} onChange={handleChange} required>
                    <option value="">-- Tehsil --</option>
                    {tehsils.map(t => <option key={t} value={t}>{t}</option>)}
                  </Form.Select>
                )}
                <Form.Control.Feedback type="invalid">Tehsil is required.</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col xs={6} md={6}>
              <Form.Group>
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Nearby Village <span className="text-danger">*</span></Form.Label>
                {isOtherDistrict ? (
                  <Form.Control type="text" name="near_village" placeholder="Village" pattern="^[a-z ]+$" required value={formData.near_village} onChange={handleChange} />
                ) : (
                  <Form.Select name="near_village" value={formData.near_village} onChange={handleChange} required>
                    <option value="">-- Village --</option>
                    {villages.map(v => <option key={v} value={v}>{v}</option>)}
                  </Form.Select>
                )}
                <Form.Control.Feedback type="invalid">Nearby Village is required.</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <div className="grid grid-cols-2 sm:flex sm:justify-center gap-2.5 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-white whitespace-nowrap transition shadow-sm ${isSubmitting ? 'bg-slate-400' : 'bg-slate-900 hover:bg-slate-800'}`}
            >
              {isSubmitting ? 'Saving...' : 'Create Client'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-200 whitespace-nowrap transition"
            >
              Reset
            </button>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default AddClientAccount;