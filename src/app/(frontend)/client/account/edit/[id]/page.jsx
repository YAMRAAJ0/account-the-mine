'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Container, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { FaSave, FaExclamationTriangle, FaArrowLeft } from 'react-icons/fa';
import AppLoader from '../../../../components/AppLoader';
import axios from 'axios';

const EditClientAccount = () => {
  const router = useRouter();
  const params = useParams();
  const clientId = params.id; 

  const [formData, setFormData] = useState({
    clientName: '',
    clientMobile: '',
    email: '',
    query_license: '',
    mining_license: '',
    near_village: '',
    tehsil: '',
    district: '',
    state: '',
    country: '',
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userRole, setUserRole] = useState(null);

  // 1. Check user role for authorization
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const { role } = JSON.parse(userData);
      setUserRole(role);
      if (role !== 'admin' && role !== 'manager' && role !== 'staff') {
        setError('You do not have permission to access this page. Redirecting...');
        setTimeout(() => {
            localStorage.clear();
            router.push('/api/logout');
        }, 1500);
      }
    } else {
        setError('Authentication required. Redirecting to login...');
        setTimeout(() => router.push('/api/logout'), 1500);
    }
  }, [router]);

  // 2. Fetch existing client data
  useEffect(() => {
    if (clientId && (userRole === 'admin' || userRole === 'manager' || userRole === 'staff')) {
      const fetchClientData = async () => {
        setLoading(true);
        try {
          const response = await axios.get(`/api/client-accounts/${clientId}`);
          setFormData({
            clientName: response.data.clientName || '',
            clientMobile: response.data.clientMobile || '',
            email: response.data.email || '',
            query_license: response.data.query_license || '',
            mining_license: response.data.mining_license || '',
            near_village: response.data.near_village || '',
            tehsil: response.data.tehsil || '',
            district: response.data.district || '',
            state: response.data.state || '',
            country: response.data.country || '',
          });
        } catch (err) {
          setError('Failed to fetch client data. ' + (err.response?.data?.message || err.message));
        } finally {
          setLoading(false);
        }
      };
      fetchClientData();
    }
  }, [clientId, userRole]);
  
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await axios.patch(`/api/client-accounts/${clientId}`, formData);
      setSuccess('Client account updated successfully!');
      setTimeout(() => {
        router.push('/accounts');
      }, 1500);
    } catch (err) {
      setError('Failed to update client. ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <AppLoader label="Loading client data..." />;
  }
  
  if (userRole && userRole !== 'admin' && userRole !== 'manager' && userRole !== 'staff') {
    return (
      <Container className="mt-5 text-center">
        <Alert variant="danger">
          <FaExclamationTriangle className="me-2" /> {error}
        </Alert>
      </Container>
    );
  }

  return (
    <div className="ui-page page-enter">
      <div className="max-w-3xl mx-auto ui-card p-3.5 sm:p-6">
        <div className="text-center mb-3.5">
          <h4 className="font-extrabold text-base sm:text-lg text-slate-900 m-0">Edit Client Account</h4>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 mb-0">Update license and location details</p>
        </div>

        {error && <Alert variant="danger" className="text-xs sm:text-sm py-2">{error}</Alert>}
        {success && <Alert variant="success" className="text-xs sm:text-sm py-2">{success}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Row className="g-2.5">
            <Col xs={12} md={6}>
              <Form.Group controlId="clientName">
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Client Name</Form.Label>
                <Form.Control
                  type="text"
                  name="clientName"
                  value={formData.clientName}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={6}>
              <Form.Group controlId="clientMobile">
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Mobile Number</Form.Label>
                <Form.Control
                  type="text"
                  name="clientMobile"
                  value={formData.clientMobile}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group controlId="email">
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Email Address <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  placeholder="client@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>

            <Col xs={6} md={6}>
              <Form.Group controlId="query_license">
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Query License</Form.Label>
                <Form.Control
                  type="text"
                  name="query_license"
                  value={formData.query_license}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col xs={6} md={6}>
              <Form.Group controlId="mining_license">
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Mining License</Form.Label>
                <Form.Control
                  type="text"
                  name="mining_license"
                  value={formData.mining_license}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>

            <Col xs={6} md={6}>
              <Form.Group controlId="near_village">
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Nearby Village</Form.Label>
                <Form.Control
                  type="text"
                  name="near_village"
                  value={formData.near_village}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col xs={6} md={6}>
              <Form.Group controlId="tehsil">
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Tehsil</Form.Label>
                <Form.Control
                  type="text"
                  name="tehsil"
                  value={formData.tehsil}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>

            <Col xs={6} md={4}>
              <Form.Group controlId="district">
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">District</Form.Label>
                <Form.Control
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col xs={6} md={4}>
              <Form.Group controlId="state">
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">State</Form.Label>
                <Form.Control
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={4}>
              <Form.Group controlId="country">
                <Form.Label className="text-xs fw-semibold text-slate-600 mb-1">Country</Form.Label>
                <Form.Control
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
          </Row>

          <div className="grid grid-cols-2 sm:flex sm:justify-center gap-2.5 mt-4">
            <Button
              variant="secondary"
              onClick={() => router.back()}
              disabled={submitting}
              className="rounded-xl py-2.5 px-3 fw-semibold d-inline-flex align-items-center justify-content-center gap-1.5 text-nowrap text-xs sm:text-sm"
            >
              <FaArrowLeft className="shrink-0" /> Go Back
            </Button>
            <Button
              variant="success"
              type="submit"
              disabled={submitting}
              className="rounded-xl py-2.5 px-3 fw-semibold d-inline-flex align-items-center justify-content-center gap-1.5 text-nowrap text-xs sm:text-sm"
            >
              {submitting ? (
                <>
                  <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <FaSave className="shrink-0" /> Save Changes
                </>
              )}
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default EditClientAccount;